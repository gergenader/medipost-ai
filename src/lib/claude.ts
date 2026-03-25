import Anthropic from "@anthropic-ai/sdk";
import type {
  BrokerProfile,
  PostType,
  Platform,
  TonePreference,
  Post,
} from "@/types";

function getAnthropicClient() {
  return new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });
}

const POST_TYPE_LABELS: Record<PostType, string> = {
  awareness: "Medicare Advantage Awareness",
  open_enrollment: "Open Enrollment Period (AEP)",
  sep_reminder: "Special Enrollment Period Reminder",
  plan_comparison: "Plan Comparison Teaser",
  event_promotion: "Event Promotion",
  educational: "Medicare 101 / Educational",
  testimonial: "Testimonial-Style",
  seasonal: "Holiday / Seasonal",
};

const PLATFORM_LIMITS: Record<Platform, number> = {
  facebook: 63206,
  nextdoor: 10000,
  linkedin: 3000,
};

function buildSystemPrompt(broker: BrokerProfile): string {
  return `You are a CMS-compliant Medicare Advantage content writer for a licensed insurance broker.

BROKER PROFILE:
- Name: ${broker.name}
- Service Areas: ${broker.service_areas.join(", ")}
- Plan Carriers: ${broker.plan_carriers.join(", ")}
- Tone: ${broker.tone_preference}

MANDATORY RULES (CMS Medicare Communications and Marketing Guidelines):
1. Every post MUST include this disclaimer: "${broker.disclaimer_text || `${broker.name} is not connected with or endorsed by the U.S. government or the federal Medicare program.`}"
2. NEVER use these words/phrases standalone: "free", "guaranteed", "best plan", "unlimited", "no cost"
3. NEVER make specific plan benefit claims without naming the exact plan and carrier
4. NEVER use false scarcity or urgency manipulation language
5. If referencing enrollment, specify which period (AEP, OEP, or SEP) — do not imply open enrollment outside valid windows
6. Keep content factual, helpful, and community-oriented

OUTPUT FORMAT:
Return ONLY the post text. Include the disclaimer at the end. No markdown, no extra commentary.`;
}

function buildUserPrompt(
  postType: PostType,
  platform: Platform,
  toneOverride?: TonePreference,
  customInstructions?: string
): string {
  const charLimit = PLATFORM_LIMITS[platform];
  let prompt = `Write a ${POST_TYPE_LABELS[postType]} social media post for ${platform}.
- Maximum length: ${charLimit} characters
- Include a clear call-to-action`;

  if (toneOverride) {
    prompt += `\n- Tone override: ${toneOverride}`;
  }
  if (customInstructions) {
    prompt += `\n- Additional instructions: ${customInstructions}`;
  }

  return prompt;
}

export async function generatePost(
  broker: BrokerProfile,
  postType: PostType,
  platform: Platform,
  options?: {
    toneOverride?: TonePreference;
    customInstructions?: string;
  }
): Promise<string> {
  const response = await getAnthropicClient().messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1024,
    system: buildSystemPrompt(broker),
    messages: [
      {
        role: "user",
        content: buildUserPrompt(
          postType,
          platform,
          options?.toneOverride,
          options?.customInstructions
        ),
      },
    ],
  });

  const textBlock = response.content.find((block) => block.type === "text");
  return textBlock?.text ?? "";
}

export async function generateBatch(
  broker: BrokerProfile,
  postType: PostType,
  platform: Platform,
  count: number,
  options?: {
    toneOverride?: TonePreference;
    customInstructions?: string;
  }
): Promise<string[]> {
  const results: string[] = [];
  for (let i = 0; i < count; i++) {
    const post = await generatePost(broker, postType, platform, options);
    results.push(post);
  }
  return results;
}

export { buildSystemPrompt, buildUserPrompt, PLATFORM_LIMITS, POST_TYPE_LABELS };
