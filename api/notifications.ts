import { createHash } from "node:crypto";
import { and, asc, eq, lte } from "drizzle-orm";
import { sql } from "drizzle-orm";
import { notificationDeliveries } from "@db/schema";
import { getDb } from "./queries/connection";

const contactAddress = "contact@asmi-cameroun.org";
const publicOrigin = () => (process.env.PUBLIC_ORIGIN ?? "https://asmi-cameroun.org").replace(/\/$/, "");

function recipientFor(kind: string) {
  if (kind === "pledge") return process.env.NOTIFICATION_FINANCE_RECIPIENT || contactAddress;
  if (kind === "volunteer") return process.env.NOTIFICATION_VOLUNTEER_RECIPIENT || contactAddress;
  if (kind === "partnership") return process.env.NOTIFICATION_PARTNERSHIP_RECIPIENT || contactAddress;
  return process.env.NOTIFICATION_CONTACT_RECIPIENT || contactAddress;
}

async function queue(input: {
  dedupeKey: string;
  kind: string;
  id: number;
  type: "administrative_alert" | "subscriber_confirmation";
  recipient: string;
  subject: string;
  body: string;
}) {
  const db = getDb();
  await db.insert(notificationDeliveries).values({
    dedupeKey: input.dedupeKey,
    submissionKind: input.kind,
    submissionId: input.id,
    notificationType: input.type,
    recipient: input.recipient,
    subject: input.subject,
    textBody: input.body,
    nextAttemptAt: new Date(),
  }).onDuplicateKeyUpdate({ set: { dedupeKey: sql`${notificationDeliveries.dedupeKey}` } });
  return db.query.notificationDeliveries.findFirst({ where: eq(notificationDeliveries.dedupeKey, input.dedupeKey) });
}

async function sendWithConfiguredTransport(recipient: string, subject: string, text: string) {
  const transport = (process.env.EMAIL_TRANSPORT ?? "disabled").toLowerCase();
  const from = process.env.EMAIL_FROM ?? `ASMI-Cameroun <${contactAddress}>`;
  if (transport === "mock") return { transport: "mock", messageId: `mock-${crypto.randomUUID()}` };
  if (transport === "smtp") {
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) throw new Error("SMTP transport is selected but credentials or host are incomplete.");
    const { default: nodemailer } = await import("nodemailer");
    const client = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });
    const result = await client.sendMail({ from, to: recipient, replyTo: process.env.EMAIL_REPLY_TO || contactAddress, subject, text });
    if (!result.messageId || result.accepted?.length === 0 || result.rejected?.includes(recipient)) throw new Error("SMTP server did not accept the recipient.");
    return { transport: "smtp", messageId: result.messageId };
  }
  if (transport === "resend") {
    if (!process.env.RESEND_API_KEY) throw new Error("Resend transport is selected but RESEND_API_KEY is absent.");
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [recipient], reply_to: process.env.EMAIL_REPLY_TO || contactAddress, subject, text }),
      signal: AbortSignal.timeout(12_000),
    });
    const result = await response.json() as { id?: string; message?: string };
    if (!response.ok || !result.id) throw new Error(`Email provider rejected the message (${response.status}).`);
    return { transport: "resend", messageId: result.id };
  }
  throw new Error("No email transport is configured; the database record remains available for authorised review.");
}

export async function processNotification(id: number) {
  const db = getDb();
  const record = await db.query.notificationDeliveries.findFirst({ where: eq(notificationDeliveries.id, id) });
  if (!record || record.status === "sent") return record ? { accepted: record.status === "sent", transport: record.transport } : { accepted: false, transport: "missing" };
  const attempts = record.attempts + 1;
  try {
    const result = await sendWithConfiguredTransport(record.recipient, record.subject, record.textBody);
    await db.update(notificationDeliveries).set({ status: "sent", attempts, transport: result.transport, providerMessageId: result.messageId, sentAt: new Date(), lastError: null, nextAttemptAt: null }).where(eq(notificationDeliveries.id, id));
    return { accepted: true, transport: result.transport };
  } catch (error) {
    const retry = attempts < record.maxAttempts;
    const message = error instanceof Error ? error.message.slice(0, 1000) : "Unknown transport failure";
    await db.update(notificationDeliveries).set({
      status: retry ? "retry_scheduled" : "failed",
      attempts,
      lastError: message,
      nextAttemptAt: retry ? new Date(Date.now() + Math.min(15, attempts * attempts) * 60_000) : null,
    }).where(eq(notificationDeliveries.id, id));
    return { accepted: false, transport: record.transport, error: message };
  }
}

export async function notifySubmission(kind: string, id: number) {
  const reviewUrl = `${publicOrigin()}/admin?review=${encodeURIComponent(kind)}&id=${id}`;
  const record = await queue({
    dedupeKey: `admin:${kind}:${id}`,
    kind,
    id,
    type: "administrative_alert",
    recipient: recipientFor(kind),
    subject: `ASMI review required: ${kind} #${id}`,
    // Deliberately no submitter identity, message, proposal or case detail in email.
    body: `A ${kind} submission requires authorised review.\nReference: ${id}\nSecure review: ${reviewUrl}\nNo submission details are included in this notification.`,
  });
  if (!record) return { delivered: false, reason: "queue_error" as const };
  const result = await processNotification(record.id);
  return { delivered: result.accepted, reason: result.accepted ? "transport_accepted" as const : "queued_or_failed" as const };
}

export async function notifySubscriber(id: number, email: string, language: "en" | "fr", unsubscribeToken: string) {
  const unsubscribeUrl = `${publicOrigin()}/unsubscribe?token=${encodeURIComponent(unsubscribeToken)}`;
  const tokenFingerprint = createHash("sha256").update(unsubscribeToken).digest("hex").slice(0, 16);
  const record = await queue({
    dedupeKey: `subscriber:${id}:${tokenFingerprint}`,
    kind: "newsletter",
    id,
    type: "subscriber_confirmation",
    recipient: email,
    subject: language === "en" ? "ASMI-Cameroun subscription confirmation" : "Confirmation d’abonnement ASMI-Cameroun",
    body: language === "en"
      ? `Your subscription preference is recorded. This message does not imply that future email delivery is guaranteed.\nUnsubscribe at any time: ${unsubscribeUrl}`
      : `Votre préférence d’abonnement est enregistrée. Ce message ne garantit pas la distribution de futurs courriels.\nDésabonnement à tout moment : ${unsubscribeUrl}`,
  });
  if (!record) return { accepted: false };
  return processNotification(record.id);
}

export async function processDueNotifications(limit = 20) {
  const db = getDb();
  const rows = await db.select({ id: notificationDeliveries.id }).from(notificationDeliveries)
    .where(and(lte(notificationDeliveries.nextAttemptAt, new Date()), sql`${notificationDeliveries.status} <> 'sent'`))
    .orderBy(asc(notificationDeliveries.nextAttemptAt)).limit(limit);
  const results = [];
  for (const row of rows) results.push({ id: row.id, ...(await processNotification(row.id)) });
  return results;
}
