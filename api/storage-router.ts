import { and, desc, eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createRouter, publicQuery, staffQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { auditLogs, mediaAssets, type User } from "@db/schema";
import { mediaStorage } from "./media-storage";
import { assertSameOrigin } from "./security";

const MAX_MEDIA_BYTES = 8 * 1024 * 1024;
const permittedType = z.enum(["image/jpeg", "image/png", "image/webp", "application/pdf"]);
const metadataInput = {
  sourceLabel: z.string().trim().min(2).max(255),
  usagePermission: z.string().trim().min(2).max(255),
  consentStatus: z.string().trim().min(2).max(255),
  altEn: z.string().trim().min(3).max(255),
  altFr: z.string().trim().min(3).max(255),
  restrictions: z.string().trim().max(3000).optional(),
};

function canManageMedia(user: User) {
  if (!["super_admin", "communications_editor"].includes(user.staffRole)) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Media permission required." });
  }
}

async function audit(user: User, action: string, id: number | string, details?: object) {
  await getDb().insert(auditLogs).values({
    actorId: user.id, action, entityType: "media", entityId: String(id),
    detailsJson: details ? JSON.stringify(details) : null,
  });
}

export function matchesDeclaredType(contentType: string, bytes: Uint8Array) {
  const ascii = (start: number, length: number) => String.fromCharCode(...bytes.slice(start, start + length));
  if (contentType === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (contentType === "image/png") return ascii(0, 8) === "\x89PNG\r\n\x1a\n";
  if (contentType === "image/webp") return ascii(0, 4) === "RIFF" && ascii(8, 4) === "WEBP";
  if (contentType === "application/pdf") return ascii(0, 5) === "%PDF-";
  return false;
}

export const storageRouter = createRouter({
  capabilities: staffQuery.query(async ({ ctx }) => {
    canManageMedia(ctx.user);
    return { mode: mediaStorage.provider() === "s3" ? "direct" as const : "base64" as const, maxBytes: MAX_MEDIA_BYTES };
  }),

  createUpload: staffQuery.input(z.object({
    name: z.string().min(1).max(240),
    contentType: permittedType,
    sizeBytes: z.number().int().min(1).max(MAX_MEDIA_BYTES),
    ...metadataInput,
  })).mutation(async ({ ctx, input }) => {
    assertSameOrigin(ctx.req);
    canManageMedia(ctx.user);
    const key = mediaStorage.newObjectKey(input.name);
    const fileName = key.split("/").at(-1) ?? input.name;
    const [{ id }] = await getDb().insert(mediaAssets).values({
      storageKey: key, fileName, contentType: input.contentType, sizeBytes: input.sizeBytes,
      ownerId: ctx.user.id, sourceLabel: input.sourceLabel, usagePermission: input.usagePermission,
      consentStatus: input.consentStatus, altEn: input.altEn, altFr: input.altFr, restrictions: input.restrictions,
      publicationApproved: false, status: "draft",
    }).$returningId();
    try {
      const upload = await mediaStorage.createUploadUrl({ key, contentType: input.contentType, sizeBytes: input.sizeBytes });
      await audit(ctx.user, "initialise_direct_upload", id, { key, contentType: input.contentType, sizeBytes: input.sizeBytes });
      return { id, key, ...upload };
    } catch (error) {
      await getDb().delete(mediaAssets).where(eq(mediaAssets.id, id));
      throw error;
    }
  }),

  completeUpload: staffQuery.input(z.object({ id: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
    assertSameOrigin(ctx.req);
    canManageMedia(ctx.user);
    const rows = await getDb().select().from(mediaAssets).where(eq(mediaAssets.id, input.id)).limit(1);
    const record = rows[0];
    if (!record) throw new TRPCError({ code: "NOT_FOUND" });
    if (record.ownerId !== ctx.user.id && ctx.user.staffRole !== "super_admin") throw new TRPCError({ code: "FORBIDDEN" });
    const stored = await mediaStorage.inspectObject(record.storageKey);
    if (!stored.sizeBytes || stored.sizeBytes > MAX_MEDIA_BYTES || stored.sizeBytes !== record.sizeBytes) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "Stored file size differs from the authorised upload or exceeds 8 MB." });
    }
    if (stored.contentType.split(";")[0] !== record.contentType || !matchesDeclaredType(record.contentType, stored.prefix)) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "Stored file type or signature does not match the authorised upload." });
    }
    await audit(ctx.user, "complete_direct_upload", input.id, { key: record.storageKey, contentType: record.contentType, sizeBytes: stored.sizeBytes });
    return { id: input.id, key: record.storageKey, size: stored.sizeBytes };
  }),

  // Retained for the existing Kimi preview. The Netlify client uses direct S3
  // upload instead, avoiding function request-body/base64 limits.
  upload: staffQuery.input(z.object({
    name: z.string().min(1).max(240),
    contentBase64: z.string().max(12 * 1024 * 1024),
    contentType: permittedType,
    ...metadataInput,
  })).mutation(async ({ ctx, input }) => {
    assertSameOrigin(ctx.req); canManageMedia(ctx.user);
    const bytes = Uint8Array.from(Buffer.from(input.contentBase64, "base64"));
    if (!bytes.length || bytes.length > MAX_MEDIA_BYTES) throw new TRPCError({ code: "BAD_REQUEST", message: "Files must be between 1 byte and 8 MB." });
    if (!matchesDeclaredType(input.contentType, bytes)) throw new TRPCError({ code: "BAD_REQUEST", message: "The file signature does not match its declared type." });
    const saved = await mediaStorage.uploadFile({ fileContent: bytes, fileName: `asmi/${input.name}`, contentType: input.contentType });
    try {
      const [{ id }] = await getDb().insert(mediaAssets).values({
        storageKey: saved.key, fileName: saved.fileName, contentType: input.contentType, sizeBytes: saved.size,
        ownerId: ctx.user.id, sourceLabel: input.sourceLabel, usagePermission: input.usagePermission,
        consentStatus: input.consentStatus, altEn: input.altEn, altFr: input.altFr, restrictions: input.restrictions,
        publicationApproved: false, status: "draft",
      }).$returningId();
      await audit(ctx.user, "upload_draft", id, { key: saved.key, contentType: input.contentType, sizeBytes: saved.size });
      return { id, key: saved.key, size: saved.size };
    } catch (error) {
      await mediaStorage.deleteFile({ fileKey: saved.key }).catch(() => false);
      throw error;
    }
  }),

  list: staffQuery.query(async ({ ctx }) => {
    canManageMedia(ctx.user);
    return getDb().select().from(mediaAssets).orderBy(desc(mediaAssets.createdAt)).limit(250);
  }),

  url: staffQuery.input(z.object({ key: z.string().max(512) })).query(async ({ ctx, input }) => {
    canManageMedia(ctx.user);
    const rows = await getDb().select({ key: mediaAssets.storageKey }).from(mediaAssets).where(eq(mediaAssets.storageKey, input.key)).limit(1);
    if (!rows[0]) throw new TRPCError({ code: "NOT_FOUND" });
    return { url: (await mediaStorage.getPresignedUrl({ key: input.key })).url };
  }),

  publicUrl: publicQuery.input(z.object({ key: z.string().max(512) })).query(async ({ input }) => {
    const rows = await getDb().select({ key: mediaAssets.storageKey }).from(mediaAssets)
      .where(and(eq(mediaAssets.storageKey, input.key), eq(mediaAssets.publicationApproved, true), eq(mediaAssets.status, "published"))).limit(1);
    if (!rows[0]) throw new TRPCError({ code: "NOT_FOUND" });
    return { url: (await mediaStorage.getPresignedUrl({ key: input.key })).url };
  }),

  approve: staffQuery.input(z.object({ id: z.number().int().positive(), approved: z.boolean() })).mutation(async ({ ctx, input }) => {
    assertSameOrigin(ctx.req); canManageMedia(ctx.user);
    const rows = await getDb().select().from(mediaAssets).where(eq(mediaAssets.id, input.id)).limit(1);
    if (!rows[0]) throw new TRPCError({ code: "NOT_FOUND" });
    if (input.approved && rows[0].ownerId === ctx.user.id && ctx.user.staffRole !== "super_admin") {
      throw new TRPCError({ code: "FORBIDDEN", message: "Another authorised editor must approve your upload." });
    }
    await getDb().update(mediaAssets).set({ publicationApproved: input.approved, status: input.approved ? "published" : "draft" }).where(eq(mediaAssets.id, input.id));
    await audit(ctx.user, input.approved ? "approve_publication" : "withdraw_publication", input.id, { key: rows[0].storageKey });
    return { ok: true };
  }),

  remove: staffQuery.input(z.object({ key: z.string().max(512) })).mutation(async ({ ctx, input }) => {
    assertSameOrigin(ctx.req); canManageMedia(ctx.user);
    const rows = await getDb().select().from(mediaAssets).where(eq(mediaAssets.storageKey, input.key)).limit(1);
    if (!rows[0]) throw new TRPCError({ code: "NOT_FOUND" });
    if (rows[0].ownerId !== ctx.user.id && ctx.user.staffRole !== "super_admin") throw new TRPCError({ code: "FORBIDDEN" });
    const deleted = await mediaStorage.deleteFile({ fileKey: input.key });
    if (!deleted) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "The object could not be deleted; its restricted database record was retained." });
    await getDb().delete(mediaAssets).where(eq(mediaAssets.storageKey, input.key));
    await audit(ctx.user, "delete", rows[0].id, { key: input.key });
    return { ok: true };
  }),
});
