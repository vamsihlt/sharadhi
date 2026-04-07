import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { getVerifiedUserById } from "@/db/sqlite";

export async function GET() {
  try {
    const session = (await cookies()).get("sharadhi_session")?.value;
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = getVerifiedUserById(session);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.json({ user }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Unable to load user." },
      { status: 500 },
    );
  }
}
