import type { ComplianceCheck, ComplianceViolation, Post } from "@/types";

const FORBIDDEN_PHRASES = [
  { pattern: /\bfree\b(?!\s+(to|from|of))/gi, label: "free" },
  { pattern: /\bguaranteed?\b/gi, label: "guaranteed" },
  { pattern: /\bbest plan\b/gi, label: "best plan" },
  { pattern: /\bunlimited\b/gi, label: "unlimited" },
  { pattern: /\bno cost\b(?!\s+(sharing|to you for))/gi, label: "no cost" },
];

const URGENCY_PHRASES = [
  /\bact now\b/gi,
  /\blimited time\b/gi,
  /\bdon'?t miss out\b/gi,
  /\bhurry\b/gi,
  /\bonly \d+ spots?\b/gi,
  /\bbefore it'?s too late\b/gi,
  /\blast chance\b/gi,
];

const REQUIRED_DISCLAIMER_PATTERN =
  /is not connected with or endorsed by the U\.S\. government or the federal Medicare program/i;

interface EnrollmentPeriod {
  name: string;
  start: { month: number; day: number };
  end: { month: number; day: number };
}

const ENROLLMENT_PERIODS: EnrollmentPeriod[] = [
  { name: "AEP", start: { month: 10, day: 15 }, end: { month: 12, day: 7 } },
  { name: "OEP", start: { month: 1, day: 1 }, end: { month: 3, day: 31 } },
];

const ENROLLMENT_KEYWORDS = [
  /\benroll/gi,
  /\bsign up\b/gi,
  /\bopen enrollment\b/gi,
  /\bannual enrollment\b/gi,
  /\bAEP\b/g,
  /\bOEP\b/g,
];

function isWithinEnrollmentPeriod(date: Date): boolean {
  const month = date.getMonth() + 1;
  const day = date.getDate();

  return ENROLLMENT_PERIODS.some((period) => {
    const afterStart =
      month > period.start.month ||
      (month === period.start.month && day >= period.start.day);
    const beforeEnd =
      month < period.end.month ||
      (month === period.end.month && day <= period.end.day);
    return afterStart && beforeEnd;
  });
}

function mentionsEnrollment(content: string): boolean {
  return ENROLLMENT_KEYWORDS.some((kw) => kw.test(content));
}

export function checkCompliance(
  content: string,
  scheduledAt?: string | null
): ComplianceCheck {
  const violations: ComplianceViolation[] = [];
  const warnings: string[] = [];

  // Check for forbidden phrases
  for (const { pattern, label } of FORBIDDEN_PHRASES) {
    const match = content.match(pattern);
    if (match) {
      violations.push({
        rule: "forbidden_phrase",
        description: `Contains forbidden phrase: "${label}"`,
        severity: "error",
        matched_text: match[0],
      });
    }
  }

  // Check for urgency manipulation
  for (const pattern of URGENCY_PHRASES) {
    const match = content.match(pattern);
    if (match) {
      violations.push({
        rule: "urgency_manipulation",
        description: `Contains urgency/scarcity language: "${match[0]}"`,
        severity: "error",
        matched_text: match[0],
      });
    }
  }

  // Check disclaimer is present
  const disclaimerPresent = REQUIRED_DISCLAIMER_PATTERN.test(content);
  if (!disclaimerPresent) {
    violations.push({
      rule: "missing_disclaimer",
      description:
        "Post is missing the required CMS disclaimer about not being connected with or endorsed by the U.S. government",
      severity: "error",
      matched_text: null,
    });
  }

  // Check enrollment period compliance
  if (mentionsEnrollment(content)) {
    const checkDate = scheduledAt ? new Date(scheduledAt) : new Date();
    if (!isWithinEnrollmentPeriod(checkDate)) {
      violations.push({
        rule: "enrollment_period",
        description:
          "Post references enrollment but is scheduled outside AEP (Oct 15–Dec 7) and OEP (Jan 1–Mar 31). A valid SEP reason must be documented if this is intentional.",
        severity: "error",
        matched_text: null,
      });
    }
  }

  // Warning: check for benefit claims without plan name
  const benefitClaims =
    /\b(covers?|includes?|provides?|offers?)\s+(dental|vision|hearing|prescription|drug|fitness|OTC|transportation)/gi;
  const benefitMatch = content.match(benefitClaims);
  if (benefitMatch) {
    const hasPlanName =
      /\b(plan|carrier|by\s+\w+Health|Humana|Aetna|UnitedHealthcare|Cigna|Anthem|BlueCross|BCBS)\b/i.test(
        content
      );
    if (!hasPlanName) {
      warnings.push(
        "Post mentions specific benefits without naming a plan/carrier. CMS requires plan-specific claims to include the plan name."
      );
    }
  }

  return {
    passed: violations.filter((v) => v.severity === "error").length === 0,
    violations,
    warnings,
    disclaimer_present: disclaimerPresent,
  };
}

export function getComplianceStatus(
  check: ComplianceCheck
): "compliant" | "review_needed" | "blocked" {
  if (!check.passed) return "blocked";
  if (check.warnings.length > 0) return "review_needed";
  return "compliant";
}

export {
  FORBIDDEN_PHRASES,
  URGENCY_PHRASES,
  ENROLLMENT_PERIODS,
  isWithinEnrollmentPeriod,
};
