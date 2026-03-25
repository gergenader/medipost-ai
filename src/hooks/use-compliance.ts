"use client";

import { useState, useCallback } from "react";
import type { ComplianceCheck, ComplianceStatus } from "@/types";

interface UseComplianceResult {
  check: ComplianceCheck | null;
  status: ComplianceStatus | null;
  isChecking: boolean;
  error: string | null;
  runCheck: (content: string, scheduledAt?: string) => Promise<void>;
}

export function useCompliance(): UseComplianceResult {
  const [check, setCheck] = useState<ComplianceCheck | null>(null);
  const [status, setStatus] = useState<ComplianceStatus | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runCheck = useCallback(
    async (content: string, scheduledAt?: string) => {
      setIsChecking(true);
      setError(null);

      try {
        const response = await fetch("/api/compliance-check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content, scheduled_at: scheduledAt }),
        });

        if (!response.ok) {
          throw new Error("Compliance check failed");
        }

        const data = await response.json();
        setCheck(data);
        setStatus(data.status);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setIsChecking(false);
      }
    },
    []
  );

  return { check, status, isChecking, error, runCheck };
}
