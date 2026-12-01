"use server";

import { revalidatePath, updateTag } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isOwner, OWNER_COOKIE, OWNER_HINT_COOKIE, ownerCookie, tokenMatches, tokenProblem } from "@/lib/auth";
import { BLOB_TAG, blobConfigured, writeDescription } from "@/lib/store";

const MAX_DESCRIPTION = 5000;

export async function signIn(_prev: string | null, form: FormData): Promise<string | null> {
  const problem = tokenProblem();
  if (problem) return problem;
  if (!tokenMatches(String(form.get("secret") ?? ""))) return "That secret doesn't match HRM_TOKEN";
  const jar = await cookies();
  const options = {
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  } as const;
  jar.set(OWNER_COOKIE, ownerCookie(), { ...options, httpOnly: true });
  jar.set(OWNER_HINT_COOKIE, "1", options);
  redirect("/");
}

export async function signOut(): Promise<void> {
  const jar = await cookies();
  jar.delete(OWNER_COOKIE);
  jar.delete(OWNER_HINT_COOKIE);
}

export async function saveDescription(key: string, text: string): Promise<string | null> {
  if (!(await isOwner())) return "Sign in again";
  const trimmed = text.trim();
  if (trimmed.length > MAX_DESCRIPTION) return "Descriptions can be at most 5,000 characters";
  if (!blobConfigured()) return "Connect a Vercel Blob store to this project";
  await writeDescription(key, trimmed);
  updateTag(BLOB_TAG);
  revalidatePath("/horses/" + encodeURIComponent(key));
  revalidatePath("/", "layout");
  return null;
}
