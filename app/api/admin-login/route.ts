import { NextRequest, NextResponse } from "next/server";
import { isValidAdminPassword } from "@/lib/site-store";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const body = (await request.json()) as { password?: string };

  if (!isValidAdminPassword(body.password ?? "")) {
    return NextResponse.json({ error: "Nieprawidlowe haslo" }, { status: 401 });
  }

  return NextResponse.json({ ok: true });
}
