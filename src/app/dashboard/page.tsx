"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  FileText,
  Shield,
  Calendar,
  Plus,
  BarChart3,
} from "lucide-react";

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Dashboard Header */}
      <header className="border-b bg-white px-6 py-4">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-blue-600" />
            <span className="text-lg font-bold">MediPost AI</span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm">
              <Calendar className="mr-2 h-4 w-4" />
              Content Calendar
            </Button>
            <Button size="sm">
              <Plus className="mr-2 h-4 w-4" />
              Generate Posts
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
              <CardTitle className="text-3xl">0</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                Generate your first batch to get started
              </p>
            </CardContent>
          </Card>
          <Card className="shadow-sm">
            <CardHeader className="pb-2">
              <CardDescription>Compliant</CardDescription>
              <CardTitle className="text-3xl text-green-600">0</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Ready to publish</p>
            </CardContent>
          </Card>
          <Card className="shadow-sm">
            <CardHeader className="pb-2">
              <CardDescription>Scheduled</CardDescription>
              <CardTitle className="text-3xl text-blue-600">0</CardTitle>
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
              <CardTitle className="text-3xl">0</CardTitle>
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
            <Card className="shadow-sm">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <FileText className="mb-4 h-12 w-12 text-muted-foreground" />
                <h3 className="mb-2 text-lg font-semibold">
                  No posts yet
                </h3>
                <p className="mb-6 max-w-sm text-center text-sm text-muted-foreground">
                  Set up your broker profile and generate your first batch of
                  CMS-compliant posts.
                </p>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Generate First Batch
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="scheduled" className="mt-6">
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
