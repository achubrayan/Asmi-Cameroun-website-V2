import { eq } from "drizzle-orm";
import * as schema from "@db/schema";
import type { InsertUser } from "@db/schema";
import { getDb } from "./connection";
import { env } from "../lib/env";

export async function findUserByUnionId(unionId: string) {
  const rows = await getDb()
    .select()
    .from(schema.users)
    .where(eq(schema.users.unionId, unionId))
    .limit(1);
  return rows.at(0);
}

export async function upsertUser(data: InsertUser) {
  const values = { ...data };
  const updateSet: Partial<InsertUser> = {
    lastSignInAt: new Date(),
    ...data,
  };

  const isOwner = values.unionId && values.unionId === env.ownerUnionId;
  const isVerifiedOwnerEmail = values.email && env.ownerEmail && values.email.trim().toLowerCase() === env.ownerEmail;
  if (values.role === undefined && (isOwner || isVerifiedOwnerEmail)) {
    values.role = "admin";
    values.staffRole = "super_admin";
    updateSet.role = "admin";
    updateSet.staffRole = "super_admin";
  }

  await getDb()
    .insert(schema.users)
    .values(values)
    .onDuplicateKeyUpdate({ set: updateSet });
}
