import { afterAll, beforeAll, expect, it } from "vitest";
import { eq, inArray } from "drizzle-orm";
import { appRouter } from "./router";
import { getDb } from "./queries/connection";
import { storage } from "./lib/storage";
import { auditLogs, mediaAssets, users, type User } from "@db/schema";

const run = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
let owner: User;
let approver: User;
let key = "";
const pixelPng = "iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAAAZUlEQVR4nO3PQQ3AIADAQMAHopCAfxMTweOypKegnfue8WdLB7xqQGtAa0BrQGtAa0BrQGtAa0BrQGtAa0BrQGtAa0BrQGtAa0BrQGtAa0BrQGtAa0BrQGtAa0BrQGtAa0BrQPsARSsBT0h39cwAAAAASUVORK5CYII=";
const caller = (user?: User) => appRouter.createCaller({
  req: new Request("https://asmi.test/api/trpc", { headers: { origin: "https://asmi.test", host: "asmi.test" } }),
  resHeaders: new Headers(), user,
});

async function user(role: User["staffRole"], name: string) {
  const [{ id }] = await getDb().insert(users).values({ unionId: `${name}-${run}`, name, staffRole: role }).$returningId();
  return (await getDb().select().from(users).where(eq(users.id, id)).limit(1))[0];
}

beforeAll(async () => {
  owner = await user("communications_editor", "Storage owner test");
  approver = await user("communications_editor", "Storage approver test");
});

afterAll(async () => {
  const db = getDb();
  if (key) {
    await db.delete(mediaAssets).where(eq(mediaAssets.storageKey, key));
    await storage.deleteFile({ fileKey: key }).catch(() => false);
  }
  const ids = [owner, approver].filter(Boolean).map((item) => item.id);
  if (ids.length) {
    await db.delete(auditLogs).where(inArray(auditLogs.actorId, ids));
    await db.delete(users).where(inArray(users.id, ids));
  }
});

it("uploads, independently lists, approves, renders and deletes a real protected object", { timeout: 60000 }, async () => {
  const uploaded = await caller(owner).storage.upload({
    name: "automated-storage-check.png", contentBase64: pixelPng, contentType: "image/png",
    sourceLabel: "Automated deployment test — not institutional photography", usagePermission: "Test only; delete after verification",
    consentStatus: "No person depicted", altEn: "Plain-colour automated storage test", altFr: "Test de stockage automatisé de couleur unie",
    restrictions: "Never use as ASMI programme or staff imagery",
  });
  key = uploaded.key;
  expect(key).toMatch(/^asmi\/automated-storage-check-[a-z0-9]+\.png$/);
  const listed = await storage.listFiles({ prefix: "asmi/", maxKeys: 100 });
  expect(listed.objects.some((object) => object.key === key && object.size > 0)).toBe(true);
  await expect(caller().storage.publicUrl({ key })).rejects.toMatchObject({ code: "NOT_FOUND" });
  await expect(caller(owner).storage.approve({ id: uploaded.id, approved: true })).rejects.toMatchObject({ code: "FORBIDDEN" });
  await caller(approver).storage.approve({ id: uploaded.id, approved: true });
  const publicUrl = await caller().storage.publicUrl({ key });
  const response = await fetch(publicUrl.url);
  expect(response.ok).toBe(true);
  expect(response.headers.get("content-type")).toContain("image/png");
  expect((await response.arrayBuffer()).byteLength).toBeGreaterThan(50);
  const removed = await caller(owner).storage.remove({ key });
  expect(removed.ok).toBe(true);
  expect((await getDb().select().from(mediaAssets).where(eq(mediaAssets.storageKey, key))).length).toBe(0);
  await expect(storage.getPresignedUrl({ key })).rejects.toBeTruthy();
  key = "";
});
