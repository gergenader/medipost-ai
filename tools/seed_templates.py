#!/usr/bin/env python3
"""
seed_templates.py

Seed the database with starter prompt templates per post type.

Usage:
    python tools/seed_templates.py

Requires:
    - NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in environment
"""

import json
import os
import sys

TEMPLATES = [
    {
        "post_type": "awareness",
        "platform": None,
        "template": "Write a Medicare Advantage awareness post for {broker_name} serving {service_areas}. Highlight the value of having a local broker. Tone: {tone}. Include the required CMS disclaimer.",
        "variables": ["broker_name", "service_areas", "tone"],
    },
    {
        "post_type": "open_enrollment",
        "platform": None,
        "template": "Write an Annual Enrollment Period (AEP) post for {broker_name}. Remind readers that AEP runs Oct 15 - Dec 7. Encourage them to review their plan options with a licensed broker. Tone: {tone}. Include the required CMS disclaimer.",
        "variables": ["broker_name", "tone"],
    },
    {
        "post_type": "sep_reminder",
        "platform": None,
        "template": "Write a Special Enrollment Period reminder post for {broker_name}. Explain that qualifying life events may allow plan changes outside AEP. Do NOT list specific SEP qualifying events unless verified. Tone: {tone}. Include the required CMS disclaimer.",
        "variables": ["broker_name", "tone"],
    },
    {
        "post_type": "plan_comparison",
        "platform": None,
        "template": "Write a plan comparison teaser post for {broker_name}. Encourage readers to compare Medicare Advantage plans in {service_areas}. Do NOT name specific plan benefits without naming the carrier. Tone: {tone}. Include the required CMS disclaimer.",
        "variables": ["broker_name", "service_areas", "tone"],
    },
    {
        "post_type": "event_promotion",
        "platform": None,
        "template": "Write an event promotion post for {broker_name}. Promote a Medicare informational event. Include placeholder for date, time, and location. Tone: {tone}. Include the required CMS disclaimer.",
        "variables": ["broker_name", "tone"],
    },
    {
        "post_type": "educational",
        "platform": None,
        "template": "Write a Medicare 101 educational post for {broker_name}. Explain a basic Medicare concept in plain language. Tone: {tone}. Include the required CMS disclaimer.",
        "variables": ["broker_name", "tone"],
    },
    {
        "post_type": "testimonial",
        "platform": None,
        "template": "Write a testimonial-style post for {broker_name}. Use a fictional but realistic scenario of someone finding the right Medicare plan with help from their broker. Do NOT make specific benefit claims. Tone: {tone}. Include the required CMS disclaimer.",
        "variables": ["broker_name", "tone"],
    },
    {
        "post_type": "seasonal",
        "platform": None,
        "template": "Write a seasonal/holiday Medicare post for {broker_name}. Tie a timely seasonal message to a gentle Medicare reminder. Tone: {tone}. Include the required CMS disclaimer.",
        "variables": ["broker_name", "tone"],
    },
]


def main():
    print(f"Loaded {len(TEMPLATES)} prompt templates:")
    for t in TEMPLATES:
        print(f"  - {t['post_type']}: {len(t['template'])} chars, vars: {t['variables']}")

    print()
    print("NOTE: This script is a scaffold. To seed templates into Supabase,")
    print("set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY,")
    print("then implement the Supabase insert logic below.")
    print()

    # Output templates as JSON for manual import
    output_path = ".tmp/seed_templates.json"
    os.makedirs(".tmp", exist_ok=True)
    with open(output_path, "w") as f:
        json.dump(TEMPLATES, f, indent=2)
    print(f"Templates written to {output_path}")


if __name__ == "__main__":
    main()
