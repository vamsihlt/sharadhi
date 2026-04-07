import { NextResponse } from "next/server";

import { upsertVerifiedUser } from "@/db/sqlite";

type SignupDraft = {
  name: string;
  mobile: string;
  bikeNumber: string;
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      otp?: string;
      draft?: SignupDraft;
    };

    const otp = body.otp ?? "";
    const draft = body.draft;

    if (!draft) {
      return NextResponse.json({ error: "Missing draft." }, { status: 400 });
    }

    if (!/^\d{6}$/.test(otp)) {
      return NextResponse.json({ error: "Invalid OTP format." }, { status: 400 });
    }

    // Mocked OTP for now.
    if (otp !== "123456") {
      return NextResponse.json({ error: "Invalid OTP." }, { status: 401 });
    }

    const user = upsertVerifiedUser({
      name: draft.name.trim(),
      mobile: draft.mobile.trim(),
      bikeNumber: draft.bikeNumber.trim().toUpperCase(),
    });

    const res = NextResponse.json({ user }, { status: 200 });
    res.cookies.set({
      name: "sharadhi_session",
      value: user.id,
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });

    return res;
  } catch {
    return NextResponse.json(
      { error: "Unable to verify OTP. Please try again." },
      { status: 500 },
    );
  }
}
