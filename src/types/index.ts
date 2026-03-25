// ============================================================================
// MediPost AI — Core Type Definitions
// Medicare Advantage Content Engine
// ============================================================================

// ---------------------------------------------------------------------------
// Enums (string literal unions)
// ---------------------------------------------------------------------------

export type PostType =
  | "awareness"
  | "open_enrollment"
  | "sep_reminder"
  | "plan_comparison"
  | "event_promotion"
  | "educational"
  | "testimonial"
  | "seasonal";

export type Platform =
  | "facebook"
  | "nextdoor"
  | "linkedin";

export type TonePreference =
  | "professional"
  | "warm"
  | "community"
  | "educational";

export type ComplianceStatus =
  | "compliant"
  | "review_needed"
  | "blocked";

export type ComplianceSeverity = "error" | "warning";

export type ScheduledPostStatus =
  | "pending"
  | "publishing"
  | "published"
  | "failed";

// ---------------------------------------------------------------------------
// Broker Profile
// ---------------------------------------------------------------------------

export type BrandColors = {
  primary: string;
  secondary: string;
  accent: string;
};

export type BrokerProfile = {
  id: string;
  name: string;
  email: string;
  npn: string;
  phone: string;
  headshot_url: string | null;
  service_areas: string[];
  plan_carriers: string[];
  brand_colors: BrandColors;
  logo_url: string | null;
  tone_preference: TonePreference;
  disclaimer_text: string;
  workspace_id: string;
  created_at: string;
  updated_at: string;
};

// ---------------------------------------------------------------------------
// Post
// ---------------------------------------------------------------------------

export type Post = {
  id: string;
  broker_id: string;
  content: string;
  post_type: PostType;
  platform: Platform;
  compliance_status: ComplianceStatus;
  compliance_notes: string[];
  disclaimer_included: boolean;
  scheduled_at: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

// ---------------------------------------------------------------------------
// Scheduled Post
// ---------------------------------------------------------------------------

export type ScheduledPost = {
  id: string;
  post_id: string;
  platform: Platform;
  scheduled_at: string;
  status: ScheduledPostStatus;
  retry_count: number;
  error_message: string | null;
  created_at: string;
};

// ---------------------------------------------------------------------------
// Platform Connection
// ---------------------------------------------------------------------------

export type PlatformConnection = {
  id: string;
  broker_id: string;
  platform: Platform;
  access_token: string;
  refresh_token: string | null;
  token_expires_at: string;
  page_id: string | null;
  connected_at: string;
  is_active: boolean;
};

// ---------------------------------------------------------------------------
// Compliance
// ---------------------------------------------------------------------------

export type ComplianceViolation = {
  rule: string;
  description: string;
  severity: ComplianceSeverity;
  matched_text: string | null;
};

export type ComplianceCheck = {
  passed: boolean;
  violations: ComplianceViolation[];
  warnings: string[];
  disclaimer_present: boolean;
};

// ---------------------------------------------------------------------------
// Content Generation
// ---------------------------------------------------------------------------

export type ContentGenerationRequest = {
  broker_id: string;
  post_type: PostType;
  platform: Platform;
  count: number;
  tone_override?: TonePreference;
  custom_instructions?: string;
};

export type ContentGenerationResult = {
  posts: Post[];
  total_generated: number;
  compliant_count: number;
  blocked_count: number;
  review_needed_count: number;
};
