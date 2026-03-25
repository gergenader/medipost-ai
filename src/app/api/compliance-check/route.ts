import { NextRequest, NextResponse } from "next/server";
import { checkCompliance, getComplianceStatus } from "@/lib/cms-rules";

export async function POST(request: NextRequest) {
  try {
    const { content, scheduled_at } = await request.json();

    if (!content || typeof content !== "string") {
      return NextResponse.json(
        { error: "content field is required and must be a string" },
        { status: 400 }
      );
    }

    const result = checkCompliance(content, scheduled_at);
    const status = getComplianceStatus(result);

    return NextResponse.json({ ...result, status });
  } catch (error) {
    console.error("Compliance check error:", error);
    return NextResponse.json(
      { error: "Compliance check failed" },
      { status: 500 }
    );
  }
}
