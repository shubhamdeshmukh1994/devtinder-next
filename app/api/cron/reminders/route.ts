import { NextRequest, NextResponse } from "next/server";
import { connectDb } from "@/lib/server/db";
import { sendEmail } from "@/lib/server/email";
import { handleError } from "@/lib/server/http";
import { ConnectionRequest } from "@/lib/server/models";

// Daily reminder for yesterday's pending requests. Not scheduled by default.
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  try {
    await connectDb();

    const end = new Date();
    end.setUTCHours(0, 0, 0, 0);
    const start = new Date(end.getTime() - 24 * 60 * 60 * 1000);

    const rows: any[] = await ConnectionRequest.find({ status: "interested", createdAt: { $gte: start, $lt: end } })
      .populate("toUserId", "emailId")
      .lean();
    const emails = [...new Set(rows.map((r) => r.toUserId?.emailId).filter(Boolean))];

    for (const email of emails) {
      await sendEmail(email, "Pending connection requests", "You have requests waiting on DevTinder.");
    }
    return NextResponse.json({ reminded: emails.length });
  } catch (err) {
    return handleError(err);
  }
}
