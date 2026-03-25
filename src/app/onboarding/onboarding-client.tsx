"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Shield, User, Palette, FileText, ArrowRight } from "lucide-react";
import type { TonePreference } from "@/types";

const STEPS = ["Profile", "Brand", "Compliance"] as const;

const DEFAULT_DISCLAIMER =
  "is not connected with or endorsed by the U.S. government or the federal Medicare program.";

export function OnboardingClient() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Profile fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [npn, setNpn] = useState("");
  const [serviceAreas, setServiceAreas] = useState("");
  const [planCarriers, setPlanCarriers] = useState("");
  const [tonePreference, setTonePreference] =
    useState<TonePreference>("professional");

  // Brand fields
  const [brandPrimary, setBrandPrimary] = useState("#1e40af");
  const [brandSecondary, setBrandSecondary] = useState("#3b82f6");
  const [brandAccent, setBrandAccent] = useState("#60a5fa");

  // Compliance fields
  const [disclaimerText, setDisclaimerText] = useState("");

  async function handleSubmit() {
    setLoading(true);
    setError(null);

    const supabase = createSupabaseBrowserClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError("You must be logged in to complete onboarding");
      setLoading(false);
      return;
    }

    const disclaimer = disclaimerText || `${name} ${DEFAULT_DISCLAIMER}`;
    const areas = serviceAreas
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const carriers = planCarriers
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const { error: insertError } = await supabase
      .from("broker_profiles")
      .insert({
        user_id: user.id,
        name,
        email,
        phone: phone || null,
        npn: npn || null,
        service_areas: areas,
        plan_carriers: carriers,
        tone_preference: tonePreference,
        brand_primary: brandPrimary,
        brand_secondary: brandSecondary,
        brand_accent: brandAccent,
        disclaimer_text: disclaimer,
      });

    if (insertError) {
      setError(insertError.message);
      setLoading(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-12">
      <Card className="w-full max-w-2xl shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-blue-600" />
            <CardTitle className="text-2xl">Set up your profile</CardTitle>
          </div>
          <CardDescription>
            Complete your broker profile to start generating CMS-compliant
            content. All fields flow into your personalized posts.
          </CardDescription>
          {/* Step indicators */}
          <div className="flex gap-2 pt-4">
            {STEPS.map((label, i) => (
              <Badge
                key={label}
                variant={i === step ? "default" : "secondary"}
                className="cursor-pointer"
                onClick={() => {
                  if (i < step) setStep(i);
                }}
              >
                {i + 1}. {label}
              </Badge>
            ))}
          </div>
        </CardHeader>

        <CardContent>
          {error && (
            <div className="mb-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          {/* Step 1: Profile */}
          {step === 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <User className="h-4 w-4" />
                Broker Information
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jane Smith"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="onb-email">Email *</Label>
                  <Input
                    id="onb-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="jane@agency.com"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(555) 123-4567"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="npn">NPN (National Producer Number)</Label>
                  <Input
                    id="npn"
                    value={npn}
                    onChange={(e) => setNpn(e.target.value)}
                    placeholder="12345678"
                  />
                </div>
              </div>
              <Separator />
              <div className="space-y-2">
                <Label htmlFor="serviceAreas">
                  Service Areas (comma-separated)
                </Label>
                <Input
                  id="serviceAreas"
                  value={serviceAreas}
                  onChange={(e) => setServiceAreas(e.target.value)}
                  placeholder="Miami-Dade County, Broward County, Palm Beach County"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="planCarriers">
                  Plan Carriers (comma-separated)
                </Label>
                <Input
                  id="planCarriers"
                  value={planCarriers}
                  onChange={(e) => setPlanCarriers(e.target.value)}
                  placeholder="Humana, Aetna, UnitedHealthcare"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tone">Preferred Tone</Label>
                <Select
                  value={tonePreference}
                  onValueChange={(v) => setTonePreference(v as TonePreference)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="professional">Professional</SelectItem>
                    <SelectItem value="warm">Warm & Friendly</SelectItem>
                    <SelectItem value="community">Community-Focused</SelectItem>
                    <SelectItem value="educational">Educational</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Step 2: Brand */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Palette className="h-4 w-4" />
                Brand Colors
              </div>
              <p className="text-sm text-muted-foreground">
                These colors will be applied to any generated image templates and
                post previews.
              </p>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="brandPrimary">Primary</Label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      id="brandPrimary"
                      value={brandPrimary}
                      onChange={(e) => setBrandPrimary(e.target.value)}
                      className="h-10 w-10 cursor-pointer rounded border"
                    />
                    <Input
                      value={brandPrimary}
                      onChange={(e) => setBrandPrimary(e.target.value)}
                      className="font-mono text-sm"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="brandSecondary">Secondary</Label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      id="brandSecondary"
                      value={brandSecondary}
                      onChange={(e) => setBrandSecondary(e.target.value)}
                      className="h-10 w-10 cursor-pointer rounded border"
                    />
                    <Input
                      value={brandSecondary}
                      onChange={(e) => setBrandSecondary(e.target.value)}
                      className="font-mono text-sm"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="brandAccent">Accent</Label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      id="brandAccent"
                      value={brandAccent}
                      onChange={(e) => setBrandAccent(e.target.value)}
                      className="h-10 w-10 cursor-pointer rounded border"
                    />
                    <Input
                      value={brandAccent}
                      onChange={(e) => setBrandAccent(e.target.value)}
                      className="font-mono text-sm"
                    />
                  </div>
                </div>
              </div>
              {/* Preview */}
              <div className="mt-4 rounded-lg border p-4">
                <p className="mb-2 text-sm font-medium">Preview</p>
                <div className="flex gap-2">
                  <div
                    className="h-12 w-12 rounded"
                    style={{ backgroundColor: brandPrimary }}
                  />
                  <div
                    className="h-12 w-12 rounded"
                    style={{ backgroundColor: brandSecondary }}
                  />
                  <div
                    className="h-12 w-12 rounded"
                    style={{ backgroundColor: brandAccent }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Compliance */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <FileText className="h-4 w-4" />
                CMS Disclaimer
              </div>
              <p className="text-sm text-muted-foreground">
                CMS requires this disclaimer on all Medicare Advantage marketing
                content. It will be automatically appended to every generated
                post.
              </p>
              <div className="space-y-2">
                <Label htmlFor="disclaimer">Disclaimer Text</Label>
                <Textarea
                  id="disclaimer"
                  value={disclaimerText}
                  onChange={(e) => setDisclaimerText(e.target.value)}
                  placeholder={`${name || "[Your Name]"} ${DEFAULT_DISCLAIMER}`}
                  rows={3}
                />
                <p className="text-xs text-muted-foreground">
                  Leave blank to use the default: &ldquo;{name || "[Your Name]"}{" "}
                  {DEFAULT_DISCLAIMER}&rdquo;
                </p>
              </div>
              <Separator />
              {/* Summary */}
              <div className="rounded-lg bg-muted/50 p-4">
                <p className="mb-2 text-sm font-medium">Profile Summary</p>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                  <dt className="text-muted-foreground">Name</dt>
                  <dd>{name || "—"}</dd>
                  <dt className="text-muted-foreground">Email</dt>
                  <dd>{email || "—"}</dd>
                  <dt className="text-muted-foreground">Service Areas</dt>
                  <dd>{serviceAreas || "—"}</dd>
                  <dt className="text-muted-foreground">Carriers</dt>
                  <dd>{planCarriers || "—"}</dd>
                  <dt className="text-muted-foreground">Tone</dt>
                  <dd className="capitalize">{tonePreference}</dd>
                </dl>
              </div>
            </div>
          )}
        </CardContent>

        <CardFooter className="flex justify-between">
          {step > 0 ? (
            <Button variant="outline" onClick={() => setStep(step - 1)}>
              Back
            </Button>
          ) : (
            <div />
          )}
          {step < STEPS.length - 1 ? (
            <Button
              onClick={() => setStep(step + 1)}
              disabled={step === 0 && (!name || !email)}
            >
              Next
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={loading || !name || !email}
            >
              {loading ? "Saving..." : "Complete Setup"}
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
