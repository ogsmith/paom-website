import "server-only";
import { db } from "./db";

export type ActivityType = "signin" | "join" | "renew" | "watch" | "live" | "resource" | "reminder" | "admin" | "payment";

export async function logActivity(userId: string, type: ActivityType, detail: string) {
  try {
    await db.activity.create({ data: { userId, type, detail: detail.slice(0, 300) } });
  } catch (e) {
    console.error("[activity]", e);
  }
}
