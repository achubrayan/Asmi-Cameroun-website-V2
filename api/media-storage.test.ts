import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createServer, type Server } from "node:http";

let server: Server;
let endpoint = "";
const objects = new Map<string, { bytes: Buffer; contentType: string }>();

beforeAll(async () => {
  server = createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    const key = decodeURIComponent(url.pathname.replace(/^\/asmi-test-bucket\//, ""));
    if (req.method === "PUT") {
      const chunks: Buffer[] = [];
      for await (const chunk of req) chunks.push(Buffer.from(chunk));
      objects.set(key, { bytes: Buffer.concat(chunks), contentType: req.headers["content-type"] ?? "application/octet-stream" });
      res.statusCode = 200;
      res.end();
      return;
    }
    const object = objects.get(key);
    if (!object) {
      res.statusCode = 404;
      res.end();
      return;
    }
    if (req.method === "HEAD") {
      res.statusCode = 200;
      res.setHeader("content-type", object.contentType);
      res.setHeader("content-length", object.bytes.length);
      res.end();
      return;
    }
    if (req.method === "GET") {
      const range = req.headers.range?.match(/bytes=(\d+)-(\d+)/);
      const bytes = range ? object.bytes.subarray(Number(range[1]), Number(range[2]) + 1) : object.bytes;
      res.statusCode = range ? 206 : 200;
      res.setHeader("content-type", object.contentType);
      if (range) res.setHeader("content-range", `bytes ${range[1]}-${Number(range[1]) + bytes.length - 1}/${object.bytes.length}`);
      res.end(bytes);
      return;
    }
    if (req.method === "DELETE") {
      objects.delete(key);
      res.statusCode = 204;
      res.end();
      return;
    }
    res.statusCode = 405;
    res.end();
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("S3 test server did not start.");
  endpoint = `http://127.0.0.1:${address.port}`;
  process.env.MEDIA_STORAGE = "s3";
  process.env.S3_ENDPOINT = endpoint;
  process.env.S3_BUCKET = "asmi-test-bucket";
  process.env.S3_REGION = "auto";
  process.env.S3_ACCESS_KEY_ID = "test-only-access-key";
  process.env.S3_SECRET_ACCESS_KEY = "test-only-secret-key";
});

afterAll(async () => {
  delete process.env.S3_ACCESS_KEY_ID;
  delete process.env.S3_SECRET_ACCESS_KEY;
  if (server) await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

describe("S3-compatible protected media adapter", () => {
  it("signs a direct upload, verifies stored metadata/signature bytes, reads and deletes the object", async () => {
    const { mediaStorage } = await import("./media-storage");
    const bytes = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4]);
    const key = mediaStorage.newObjectKey("Institutional photo.png");
    const prepared = await mediaStorage.createUploadUrl({ key, contentType: "image/png", sizeBytes: bytes.length });
    expect(prepared.uploadUrl).toContain("X-Amz-Signature=");
    expect(prepared.uploadUrl).not.toContain("test-only-secret-key");
    const uploaded = await fetch(prepared.uploadUrl, { method: "PUT", headers: prepared.headers, body: bytes });
    expect(uploaded.status).toBe(200);
    const inspected = await mediaStorage.inspectObject(key);
    expect(inspected.sizeBytes).toBe(bytes.length);
    expect(inspected.contentType).toBe("image/png");
    expect(Array.from(inspected.prefix.slice(0, 8))).toEqual(Array.from(bytes.slice(0, 8)));
    const read = await mediaStorage.getPresignedUrl({ key });
    const response = await fetch(read.url);
    expect(response.status).toBe(200);
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(bytes);
    expect(await mediaStorage.deleteFile({ fileKey: key })).toBe(true);
    expect(objects.size).toBe(0);
  });

  it("keeps protected object keys unique and strips unsafe filename characters", async () => {
    const { mediaStorage } = await import("./media-storage");
    const left = mediaStorage.newObjectKey("../Résumé final.pdf");
    const right = mediaStorage.newObjectKey("../Résumé final.pdf");
    expect(left).not.toBe(right);
    expect(left).toMatch(/^asmi\/[a-z0-9-]+-R-sum-final\.pdf$/i);
    expect(left).not.toContain("..");
  });
});
