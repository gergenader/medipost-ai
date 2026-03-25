import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { ComplianceBadge } from "@/components/compliance-badge";
import { PlatformBadge } from "@/components/platform-badge";
import type { Post } from "@/types";

export function PostCard({ post }: { post: Post }) {
  return (
    <Card className="shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <PlatformBadge platform={post.platform} />
        <ComplianceBadge status={post.compliance_status} />
      </CardHeader>
      <CardContent>
        <p className="whitespace-pre-wrap text-sm leading-relaxed">
          {post.content}
        </p>
      </CardContent>
      <CardFooter className="text-xs text-muted-foreground">
        {post.scheduled_at
          ? `Scheduled: ${new Date(post.scheduled_at).toLocaleDateString()}`
          : post.published_at
            ? `Published: ${new Date(post.published_at).toLocaleDateString()}`
            : "Draft"}
      </CardFooter>
    </Card>
  );
}
