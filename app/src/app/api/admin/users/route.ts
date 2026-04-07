import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { listVerifiedUsers } from "@/db/sqlite";

export async function GET() {
  try {
    const isAdmin = (await cookies()).get("sharadhi_admin")?.value === "1";
    if (!isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const users = listVerifiedUsers();
    return NextResponse.json({ users }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Unable to load users" },
      { status: 500 },
    );
  }
}
