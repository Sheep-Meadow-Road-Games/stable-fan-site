import { gunzipSync } from "node:zlib";
import { revalidatePath, revalidateTag } from "next/cache";
import { tokenMatches, tokenProblem } from "@/lib/auth";
import { parseStable } from "@/lib/hrm";
import { BLOB_TAG, blobConfigured, putImage, putStable } from "@/lib/store";

export const runtime = "nodejs";

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47]);

const text = (body: string, status: number) => new Response(body, { status });
const noBlob = () => text("Connect a Vercel Blob store to this project", 500);

export async function POST(req: Request) {
  const problem = tokenProblem();
  if (problem) return text(problem, 500);

  const auth = req.headers.get("authorization") ?? "";
  if (!auth.startsWith("Bearer ") || !tokenMatches(auth.slice("Bearer ".length))) return text("unauthorized", 401);

  const body = Buffer.from(await req.arrayBuffer());

  if ((req.headers.get("content-type") ?? "").startsWith("image/png")) {
    const horseKey = req.headers.get("x-hrm-horse-key");
    if (!horseKey) return text("missing X-HRM-Horse-Key", 400);
    if (!body.subarray(0, 4).equals(PNG_MAGIC)) return text("body is not a PNG", 400);
    if (!blobConfigured()) return noBlob();
    await putImage(horseKey, body);
  } else {
    let file: Buffer;
    try {
      file = gunzipSync(body);
    } catch {
      return text("body is not gzip", 400);
    }
    const data = parseStable(file);
    if (!data) return text("bad signature or not an HRM stable", 400);
    if (!blobConfigured()) return noBlob();
    await putStable(data.stable_key, file);
  }

  revalidateTag(BLOB_TAG, { expire: 0 });
  revalidatePath("/", "layout");
  return text("ok", 200);
}
