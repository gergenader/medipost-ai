import { Badge } from "@/components/ui/badge";
import type { Platform } from "@/types";

const PLATFORM_CONFIG: Record<Platform, { label: string; className: string }> = {
  facebook: { label: "Facebook", className: "bg-blue-100 text-blue-800" },
  nextdoor: { label: "Nextdoor", className: "bg-green-100 text-green-800" },
  linkedin: { label: "LinkedIn", className: "bg-sky-100 text-sky-800" },
};

export function PlatformBadge({ platform }: { platform: Platform }) {
  const config = PLATFORM_CONFIG[platform];
  return (
    <Badge variant="outline" className={config.className}>
      {config.label}
    </Badge>
  );
}
