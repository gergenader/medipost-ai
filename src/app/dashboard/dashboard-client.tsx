"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PostCard } from "@/components/post-card";
import {
  FileText,
  Shield,
  Calendar,
  Plus,
  BarChart3,
  LogOut,
  User,
  Loader2,
} from "lucide-react";
import type {
  BrokerProfile,
  Post,
  PostType,
  Platform,
  TonePreference,
} from "@/types";

export function DashboardClient() {
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();
  const [broker, setBroker] = useState<BrokerProfile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  // Generate dialog state
  const [genOpen, setGenOpen] = useState(false);
  const [genPostType, setGenPostType] = useState<PostType>("awareness");
  const [genPlatform, setGenPlatform] = useState<Platform>("facebook");
  const [genCount, setGenCount] = useState(5);
  const [genTone, setGenTone] = useState<TonePreference | "">("");
  const [genInstructions, setGenInstructions] = useState("");
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      // Fetch broker profile
      const { data: profile } = await supabase
        .from("broker_profiles")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (!profile) {
        router.push("/onboarding");
        return;
      }

      setBroker(profile as BrokerProfile);

      // Fetch posts
      const { data: postData } = await supabase
        .from("posts")
        .select("*")
        .eq("broker_id", profile.id)
        .order("created_at", { ascending: false });

      if (postData) setPosts(postData as Post[]);
      setLoading(false);
    }

    loadData();
  }, []);

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  async function handleGenerate() {
    if (!broker) return;
    setGenerating(true);
    setGenError(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          broker_id: broker.id,
          post_type: genPostType,
          platform: genPlatform,
          count: genCount,
          tone_override: genTone || undefined,
          custom_instructions: genInstructions || undefined,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Generation failed");
      }

      const data = await res.json();
      setPosts((prev) => [...data.posts, ...prev]);
      setGenOpen(false);
      setGenInstructions("");
    } catch (err) {
      setGenError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setGenerating(false);
    }
  }

  // Stats
  const totalPosts = posts.length;
  const compliantCount = posts.filter(
    (p) => p.compliance_status === "compliant"
  ).length;
  const scheduledCount = posts.filter((p) => p.scheduled_at).length;
  const publishedCount = posts.filter((p) => p.published_at).length;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Dashboard Header */}
      <header className="border-b bg-white px-6 py-4">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-blue-600" />
            <span className="text-lg font-bold">MediPost AI</span>
            {broker && (
              <span className="ml-2 text-sm text-muted-foreground">
                {broker.name}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push("/onboarding")}
            >
              <User className="mr-2 h-4 w-4" />
              Profile
            </Button>

            {/* Generate Posts Dialog */}
            <Dialog open={genOpen} onOpenChange={setGenOpen}>
              <DialogTrigger
                render={<Button size="sm" />}
              >
                <Plus className="mr-2 h-4 w-4" />
                Generate Posts
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Generate Posts</DialogTitle>
                  <DialogDescription>
                    Configure your batch and Claude will generate CMS-compliant
                    variations.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  {genError && (
                    <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                      {genError}
                    </div>
                  )}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Post Type</Label>
                      <Select
                        value={genPostType}
                        onValueChange={(v) => setGenPostType(v as PostType)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="awareness">Awareness</SelectItem>
                          <SelectItem value="open_enrollment">
                            Open Enrollment (AEP)
                          </SelectItem>
                          <SelectItem value="sep_reminder">
                            SEP Reminder
                          </SelectItem>
                          <SelectItem value="plan_comparison">
                            Plan Comparison
                          </SelectItem>
                          <SelectItem value="event_promotion">
                            Event Promotion
                          </SelectItem>
                          <SelectItem value="educational">
                            Educational
                          </SelectItem>
                          <SelectItem value="testimonial">
                            Testimonial
                          </SelectItem>
                          <SelectItem value="seasonal">Seasonal</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Platform</Label>
                      <Select
                        value={genPlatform}
                        onValueChange={(v) => setGenPlatform(v as Platform)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="facebook">Facebook</SelectItem>
                          <SelectItem value="nextdoor">Nextdoor</SelectItem>
                          <SelectItem value="linkedin">LinkedIn</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Number of Posts</Label>
                      <Input
                        type="number"
                        min={1}
                        max={50}
                        value={genCount}
                        onChange={(e) =>
                          setGenCount(parseInt(e.target.value) || 1)
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Tone Override (optional)</Label>
                      <Select
                        value={genTone}
                        onValueChange={(v) =>
                          setGenTone(v as TonePreference | "")
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Use default" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="professional">
                            Professional
                          </SelectItem>
                          <SelectItem value="warm">Warm & Friendly</SelectItem>
                          <SelectItem value="community">
                            Community-Focused
                          </SelectItem>
                          <SelectItem value="educational">
                            Educational
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Custom Instructions (optional)</Label>
                    <Textarea
                      value={genInstructions}
                      onChange={(e) => setGenInstructions(e.target.value)}
                      placeholder="e.g., Focus on diabetes management benefits, mention local community events..."
                      rows={3}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setGenOpen(false)}
                    disabled={generating}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleGenerate} disabled={generating}>
                    {generating ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      `Generate ${genCount} Posts`
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto flex-1 px-6 py-8">
        {/* Stats */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="shadow-sm">
            <CardHeader className="pb-2">
              <CardDescription>Total Posts</CardDescription>
              <CardTitle className="text-3xl">{totalPosts}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                {totalPosts === 0
                  ? "Generate your first batch to get started"
                  : "In your content library"}
              </p>
            </CardContent>
          </Card>
          <Card className="shadow-sm">
            <CardHeader className="pb-2">
              <CardDescription>Compliant</CardDescription>
              <CardTitle className="text-3xl text-green-600">
                {compliantCount}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Ready to publish</p>
            </CardContent>
          </Card>
          <Card className="shadow-sm">
            <CardHeader className="pb-2">
              <CardDescription>Scheduled</CardDescription>
              <CardTitle className="text-3xl text-blue-600">
                {scheduledCount}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                Queued for publishing
              </p>
            </CardContent>
          </Card>
          <Card className="shadow-sm">
            <CardHeader className="pb-2">
              <CardDescription>Published</CardDescription>
              <CardTitle className="text-3xl">{publishedCount}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                Across all platforms
              </p>
            </CardContent>
          </Card>
        </div>

        <Separator className="mb-8" />

        {/* Content Tabs */}
        <Tabs defaultValue="library">
          <TabsList>
            <TabsTrigger value="library">
              <FileText className="mr-2 h-4 w-4" />
              Content Library
            </TabsTrigger>
            <TabsTrigger value="scheduled">
              <Calendar className="mr-2 h-4 w-4" />
              Scheduled
            </TabsTrigger>
            <TabsTrigger value="analytics">
              <BarChart3 className="mr-2 h-4 w-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="library" className="mt-6">
            {posts.length === 0 ? (
              <Card className="shadow-sm">
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <FileText className="mb-4 h-12 w-12 text-muted-foreground" />
                  <h3 className="mb-2 text-lg font-semibold">No posts yet</h3>
                  <p className="mb-6 max-w-sm text-center text-sm text-muted-foreground">
                    Generate your first batch of CMS-compliant posts using the
                    button above.
                  </p>
                  <Button onClick={() => setGenOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Generate First Batch
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {posts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="scheduled" className="mt-6">
            {posts.filter((p) => p.scheduled_at).length === 0 ? (
              <Card className="shadow-sm">
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <Calendar className="mb-4 h-12 w-12 text-muted-foreground" />
                  <h3 className="mb-2 text-lg font-semibold">
                    Nothing scheduled
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Schedule compliant posts from your content library.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {posts
                  .filter((p) => p.scheduled_at)
                  .map((post) => (
                    <PostCard key={post.id} post={post} />
                  ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="analytics" className="mt-6">
            <Card className="shadow-sm">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <BarChart3 className="mb-4 h-12 w-12 text-muted-foreground" />
                <h3 className="mb-2 text-lg font-semibold">
                  Analytics coming soon
                </h3>
                <p className="text-sm text-muted-foreground">
                  Track engagement across platforms once you start publishing.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
