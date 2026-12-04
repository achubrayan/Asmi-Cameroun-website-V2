import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export type MediaStorageProvider = "kimi" | "s3";
export type UploadedObject = { key: string; fileName: string; size: number; contentType: string };

export function mediaStorageProvider(): MediaStorageProvider {
  const provider = (process.env.MEDIA_STORAGE ?? "kimi").toLowerCase();
  if (provider !== "kimi" && provider !== "s3") throw new Error("MEDIA_STORAGE must be 'kimi' or 's3'.");
  return provider;
}

function s3Configuration() {
  const bucket = process.env.S3_BUCKET;
  const accessKeyId = process.env.S3_ACCESS_KEY_ID;
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;
  if (!bucket || !accessKeyId || !secretAccessKey) throw new Error("S3_BUCKET, S3_ACCESS_KEY_ID and S3_SECRET_ACCESS_KEY are required.");
  const endpoint = process.env.S3_ENDPOINT;
  if (endpoint) {
    const url = new URL(endpoint);
    const localTest = ["localhost", "127.0.0.1"].includes(url.hostname);
    if (url.protocol !== "https:" && !(url.protocol === "http:" && localTest)) throw new Error("S3_ENDPOINT must use HTTPS outside local adapter tests.");
  }
  return {
    bucket,
    client: new S3Client({
      region: process.env.S3_REGION ?? "auto",
      endpoint,
      forcePathStyle: process.env.S3_FORCE_PATH_STYLE !== "false",
      credentials: { accessKeyId, secretAccessKey },
      requestHandler: { requestTimeout: 15_000, connectionTimeout: 8_000 },
    }),
  };
}

function lastSegment(key: string) {
  return key.split("/").at(-1) ?? key;
}

function safeObjectKey(fileName: string) {
  const leaf = fileName.replaceAll("\\", "/").split("/").at(-1) ?? "";
  const cleaned = leaf.normalize("NFKC").replace(/\.{2,}/g, ".").replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^[-.]+|[-.]+$/g, "").slice(-160);
  if (!cleaned || cleaned === "." || cleaned === "..") throw new Error("A usable file name is required.");
  return `asmi/${crypto.randomUUID()}-${cleaned}`;
}

async function kimiStorage() {
  return (await import("./lib/storage")).storage;
}

export const mediaStorage = {
  provider: mediaStorageProvider,

  newObjectKey(fileName: string) {
    return safeObjectKey(fileName);
  },

  async uploadFile(input: { fileContent: Uint8Array; fileName: string; contentType: string }): Promise<UploadedObject> {
    if (mediaStorageProvider() === "kimi") {
      const result = await (await kimiStorage()).uploadFile(input);
      return { key: result.key, fileName: result.fileName, size: result.size, contentType: result.contentType };
    }
    const { bucket, client } = s3Configuration();
    const key = safeObjectKey(input.fileName.replace(/^asmi\//, ""));
    await client.send(new PutObjectCommand({
      Bucket: bucket, Key: key, Body: input.fileContent, ContentType: input.contentType, ContentLength: input.fileContent.byteLength,
    }));
    return { key, fileName: lastSegment(key), size: input.fileContent.byteLength, contentType: input.contentType };
  },

  async createUploadUrl(input: { key: string; contentType: string; sizeBytes: number }) {
    if (mediaStorageProvider() !== "s3") throw new Error("Direct uploads require MEDIA_STORAGE=s3.");
    const { bucket, client } = s3Configuration();
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: input.key,
      ContentType: input.contentType,
      ContentLength: input.sizeBytes,
      CacheControl: "private, no-store",
    });
    return {
      uploadUrl: await getSignedUrl(client, command, { expiresIn: 10 * 60 }),
      headers: { "Content-Type": input.contentType },
      expiresAt: new Date(Date.now() + 10 * 60_000).toISOString(),
    };
  },

  async inspectObject(key: string) {
    if (mediaStorageProvider() === "kimi") throw new Error("Direct-upload completion is only available for S3-compatible storage.");
    const { bucket, client } = s3Configuration();
    const head = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    const object = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key, Range: "bytes=0-31" }));
    if (!object.Body) throw new Error("The stored object is empty or unavailable.");
    const prefix = await object.Body.transformToByteArray();
    return {
      sizeBytes: Number(head.ContentLength ?? 0),
      contentType: head.ContentType ?? "application/octet-stream",
      prefix: Uint8Array.from(prefix),
    };
  },

  async getPresignedUrl(input: { key: string; download?: boolean }) {
    if (mediaStorageProvider() === "kimi") return (await kimiStorage()).getPresignedUrl(input);
    const { bucket, client } = s3Configuration();
    const command = new GetObjectCommand({
      Bucket: bucket,
      Key: input.key,
      ResponseContentDisposition: input.download ? `attachment; filename="${lastSegment(input.key).replace(/["\r\n]/g, "")}"` : undefined,
    });
    return {
      key: input.key,
      url: await getSignedUrl(client, command, { expiresIn: 10 * 60 }),
      expireTime: new Date(Date.now() + 10 * 60_000).toISOString(),
    };
  },

  async deleteFile(input: { fileKey: string }) {
    if (mediaStorageProvider() === "kimi") return (await kimiStorage()).deleteFile(input);
    const { bucket, client } = s3Configuration();
    await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: input.fileKey }));
    return true;
  },
};
