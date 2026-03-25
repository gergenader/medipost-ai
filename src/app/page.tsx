import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  Shield,
  Share2,
  BarChart3,
  ArrowRight,
} from "lucide-react";

const features = [
  {
    icon: FileText,
    title: "AI Content Generation",
    description:
      "Generate 50-500+ CMS-compliant post variations per batch using Claude AI, customized to your broker profile.",
  },
  {
    icon: Shield,
    title: "CMS Compliance Built-In",
    description:
      "Every post is checked against Medicare Communications and Marketing Guidelines. Non-compliant content is blocked before it publishes.",
  },
  {
    icon: Share2,
    title: "Multi-Platform Publishing",
    description:
      "Auto-publish to Facebook, Nextdoor, and LinkedIn. Schedule posts or publish immediately from one dashboard.",
  },
  {
    icon: BarChart3,
    title: "Content Library",
    description:
      "Browse, filter, and manage all your generated posts. Favorites, calendar view, and CSV export included.",
  },
];

export default function HomePage() {
  return (
    <main className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="border-b bg-white">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <Shield className="h-7 w-7 text-blue-600" />
            <span className="text-xl font-bold tracking-tight">
              MediPost AI
            </span>
          </div>
          <nav className="flex items-center gap-4">
            <Button variant="ghost" size="sm">
              Log In
            </Button>
            <Button size="sm">Get Started</Button>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="flex flex-col items-center justify-center gap-6 px-6 py-24 text-center">
        <Badge variant="secondary" className="text-sm">
          Medicare Advantage Marketing, Simplified
        </Badge>
        <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
          CMS-Compliant Social Media Posts, Generated at Scale
        </h1>
        <p className="max-w-2xl text-lg text-muted-foreground">
          MediPost AI generates personalized, compliant Medicare Advantage
          content for brokers — then publishes it to Facebook, Nextdoor, and
          LinkedIn on your schedule.
        </p>
        <div className="flex gap-3">
          <Button size="lg">
            Start Free Trial
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
          <Button variant="outline" size="lg">
            See How It Works
          </Button>
        </div>
      </section>

      {/* Features */}
      <section className="bg-muted/50 px-6 py-20">
        <div className="container mx-auto">
          <h2 className="mb-12 text-center text-3xl font-bold tracking-tight">
            Everything You Need to Market Medicare Plans
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <Card key={feature.title} className="bg-white shadow-sm">
                <CardHeader>
                  <feature.icon className="mb-2 h-8 w-8 text-blue-600" />
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm leading-relaxed">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-20 text-center">
        <h2 className="mb-4 text-2xl font-bold">
          Ready to automate your Medicare marketing?
        </h2>
        <p className="mb-8 text-muted-foreground">
          Set up your broker profile in minutes. Generate your first batch
          today.
        </p>
        <Button size="lg">
          Get Started
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t bg-white px-6 py-8 text-center text-sm text-muted-foreground">
        <p>
          MediPost AI is not connected with or endorsed by the U.S. government
          or the federal Medicare program.
        </p>
      </footer>
    </main>
  );
}
