import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const MIN_TOKEN_LENGTH = 32;

export function tokenProblem(): string | null {
  const token = process.env.HRM_TOKEN;
  if (!token) return "HRM_TOKEN is not set";
  if (token.length < MIN_TOKEN_LENGTH) return `HRM_TOKEN must be at least ${MIN_TOKEN_LENGTH} characters`;
  return null;
}

function sameString(a: string, b: string): boolean {
  const hash = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(hash(a), hash(b));
}

export function tokenMatches(candidate: string): boolean {
  if (tokenProblem()) return false;
  return sameString(candidate, process.env.HRM_TOKEN!);
}

export const OWNER_COOKIE = "owner";
export const OWNER_HINT_COOKIE = "owner_hint";

export function ownerCookie(): string {
  return createHmac("sha256", process.env.HRM_TOKEN!).update("owner").digest("hex");
}

export async function isOwner(): Promise<boolean> {
  if (tokenProblem()) return false;
  const value = (await cookies()).get(OWNER_COOKIE)?.value;
  return !!value && sameString(value, ownerCookie());
}
