#!/usr/bin/env python3
"""
check_compliance.py

Batch-check a set of posts against CMS MA marketing guidelines.

Usage:
    python tools/check_compliance.py --input posts.json
    python tools/check_compliance.py --input .tmp/batch_output.json --output .tmp/compliance_report.json
"""

import argparse
import json
import re
import sys
from typing import Any


FORBIDDEN_PATTERNS = [
    (r"\bfree\b(?!\s+(to|from|of))", "free"),
    (r"\bguaranteed?\b", "guaranteed"),
    (r"\bbest plan\b", "best plan"),
    (r"\bunlimited\b", "unlimited"),
    (r"\bno cost\b(?!\s+(sharing|to you for))", "no cost"),
]

URGENCY_PATTERNS = [
    r"\bact now\b",
    r"\blimited time\b",
    r"\bdon'?t miss out\b",
    r"\bhurry\b",
    r"\bonly \d+ spots?\b",
    r"\bbefore it'?s too late\b",
    r"\blast chance\b",
]

DISCLAIMER_PATTERN = r"is not connected with or endorsed by the U\.S\. government or the federal Medicare program"


def check_post(content: str) -> dict[str, Any]:
    violations = []
    warnings = []

    # Forbidden phrases
    for pattern, label in FORBIDDEN_PATTERNS:
        if re.search(pattern, content, re.IGNORECASE):
            violations.append({"rule": "forbidden_phrase", "phrase": label})

    # Urgency language
    for pattern in URGENCY_PATTERNS:
        match = re.search(pattern, content, re.IGNORECASE)
        if match:
            violations.append({"rule": "urgency_manipulation", "matched": match.group()})

    # Disclaimer check
    has_disclaimer = bool(re.search(DISCLAIMER_PATTERN, content, re.IGNORECASE))
    if not has_disclaimer:
        violations.append({"rule": "missing_disclaimer"})

    # Benefit claims without plan name
    benefit_match = re.search(
        r"\b(covers?|includes?|provides?|offers?)\s+(dental|vision|hearing|prescription|drug|fitness|OTC|transportation)",
        content, re.IGNORECASE,
    )
    if benefit_match:
        has_plan = bool(re.search(
            r"\b(plan|carrier|Humana|Aetna|UnitedHealthcare|Cigna|Anthem|BlueCross|BCBS)\b",
            content, re.IGNORECASE,
        ))
        if not has_plan:
            warnings.append("Benefit claim without plan name")

    status = "blocked" if violations else ("review_needed" if warnings else "compliant")
    return {
        "status": status,
        "violations": violations,
        "warnings": warnings,
        "disclaimer_present": has_disclaimer,
    }


def main():
    parser = argparse.ArgumentParser(description="Batch CMS compliance check for Medicare posts")
    parser.add_argument("--input", required=True, help="JSON file with posts (array of {content: string})")
    parser.add_argument("--output", default=None, help="Output report path (default: stdout)")
    args = parser.parse_args()

    with open(args.input) as f:
        posts = json.load(f)

    results = []
    for i, post in enumerate(posts):
        content = post.get("content", post) if isinstance(post, dict) else post
        result = check_post(content)
        result["index"] = i
        results.append(result)

    summary = {
        "total": len(results),
        "compliant": sum(1 for r in results if r["status"] == "compliant"),
        "review_needed": sum(1 for r in results if r["status"] == "review_needed"),
        "blocked": sum(1 for r in results if r["status"] == "blocked"),
        "results": results,
    }

    output = json.dumps(summary, indent=2)
    if args.output:
        with open(args.output, "w") as f:
            f.write(output)
        print(f"Report written to {args.output}")
    else:
        print(output)


if __name__ == "__main__":
    main()
