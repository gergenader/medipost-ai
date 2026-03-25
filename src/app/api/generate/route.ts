import { NextRequest, NextResponse } from "next/server";
import { generatePost } from "@/lib/claude";
import { checkCompliance, getComplianceStatus } from "@/lib/cms-rules";
import type { ContentGenerationRequest, Post, BrokerProfile } from "@/types";
import { getSupabase } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  try {
    const body: ContentGenerationRequest = await request.json();
    const { broker_id, post_type, platform, count, tone_override, custom_instructions } = body;

    // Fetch broker profile
    const { data: broker, error: brokerError } = await getSupabase()
      .from("broker_profiles")
      .select("*")
      .eq("id", broker_id)
      .single();

    if (brokerError || !broker) {
      return NextResponse.json(
        { error: "Broker profile not found" },
        { status: 404 }
      );
    }

    const results: Post[] = [];
    let compliantCount = 0;
    let blockedCount = 0;
    let reviewCount = 0;

    for (let i = 0; i < count; i++) {
      const content = await generatePost(
        broker as BrokerProfile,
        post_type,
        platform,
        { toneOverride: tone_override, customInstructions: custom_instructions }
      );

      const compliance = checkCompliance(content);
      const status = getComplianceStatus(compliance);

      if (status === "compliant") compliantCount++;
      else if (status === "blocked") blockedCount++;
      else reviewCount++;

      // Save to database
      const { data: post, error: postError } = await getSupabase()
        .from("posts")
        .insert({
          broker_id,
          content,
          post_type,
          platform,
          compliance_status: status,
          compliance_notes: [
            ...compliance.violations.map((v) => v.description),
            ...compliance.warnings,
          ],
          disclaimer_included: compliance.disclaimer_present,
        })
        .select()
        .single();

      if (post) results.push(post as Post);
    }

    return NextResponse.json({
      posts: results,
      total_generated: results.length,
      compliant_count: compliantCount,
      blocked_count: blockedCount,
      review_needed_count: reviewCount,
    });
  } catch (error) {
    console.error("Content generation error:", error);
    return NextResponse.json(
      { error: "Content generation failed" },
      { status: 500 }
    );
  }
}
