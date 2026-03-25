import { Badge } from "@/components/ui/badge";
import { Shield, AlertTriangle, XCircle } from "lucide-react";
import type { ComplianceStatus } from "@/types";

const STATUS_CONFIG: Record<
  ComplianceStatus,
  { label: string; variant: "default" | "secondary" | "destructive"; icon: typeof Shield }
> = {
  compliant: { label: "Compliant", variant: "default", icon: Shield },
  review_needed: { label: "Review Needed", variant: "secondary", icon: AlertTriangle },
  blocked: { label: "Blocked", variant: "destructive", icon: XCircle },
};

export function ComplianceBadge({ status }: { status: ComplianceStatus }) {
  const config = STATUS_CONFIG[status];
  const Icon = config.icon;

  return (
    <Badge variant={config.variant} className="gap-1">
      <Icon className="h-3 w-3" />
      {config.label}
    </Badge>
  );
}
