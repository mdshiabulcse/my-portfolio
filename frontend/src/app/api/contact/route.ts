import { NextResponse, type NextRequest } from "next/server";
import { ApiError, postContact } from "@/lib/api";
import { contactSchema, fieldErrors } from "@/lib/contact-schema";
import { isRateLimited } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

function clientIp(request: NextRequest): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
}

export async function POST(request: NextRequest) {
  if (isRateLimited(clientIp(request))) {
    return NextResponse.json({ code: "rate_limited" }, { status: 429, headers: { "Retry-After": "60" } });
  }

  const body: unknown = await request.json().catch(() => null);
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ code: "invalid", errors: fieldErrors(body) }, { status: 422 });
  }

  // Honeypot: bots fill the hidden field. Pretend success without bothering the backend.
  if (parsed.data.website) {
    return NextResponse.json({ message: "" }, { status: 201 });
  }

  try {
    const result = await postContact(parsed.data);
    return NextResponse.json({ message: result.message }, { status: 201 });
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 422) {
        return NextResponse.json({ code: "invalid", errors: error.errors ?? {} }, { status: 422 });
      }
      if (error.status === 429) {
        return NextResponse.json({ code: "rate_limited" }, { status: 429 });
      }
    }
    return NextResponse.json({ code: "unavailable" }, { status: 502 });
  }
}
