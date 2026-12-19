import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { bearerToken, secretsMatch } from "@/lib/auth";

export const dynamic = "force-dynamic";

const bodySchema = z.object({ tags: z.array(z.string().min(1).max(256)).min(1).max(200) });

export async function POST(request: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET;
  const token = bearerToken(request.headers.get("authorization"));
  if (!secret || !token || !secretsMatch(token, secret)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Body must be { tags: string[] }" }, { status: 422 });
  }

  const tags = [...new Set(parsed.data.tags)];
  // expire: 0 → the next request after a content change re-fetches instead of serving stale HTML.
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  if (tags.includes("sitemap")) revalidatePath("/sitemap.xml");

  return NextResponse.json({ revalidated: tags });
}
