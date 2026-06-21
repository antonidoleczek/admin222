import { NextRequest, NextResponse } from "next/server";
import { isValidAdminPassword, readSiteData, writeSiteData } from "@/lib/site-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await readSiteData();
  return NextResponse.json({ data });
}

export async function PUT(request: NextRequest) {
  const password = request.headers.get("x-admin-password") ?? "";

  if (!isValidAdminPassword(password)) {
    return NextResponse.json({ error: "Brak uprawnien" }, { status: 401 });
  }

  const body = (await request.json()) as { data?: unknown };

  if (!body.data) {
    return NextResponse.json({ error: "Brak danych do zapisu" }, { status: 400 });
  }

  const data = await writeSiteData(body.data as Awaited<ReturnType<typeof readSiteData>>);
  return NextResponse.json({ data });
}
