"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardAction,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";
import {
  Sparkles,
  ArrowRight,
  Plus,
  Trash2,
  Search,
  CheckCircle2,
  ShieldAlert,
  Loader2,
  ExternalLink,
  Layers,
  Moon,
  Sun,
} from "lucide-react";

export default function ComponentsShowcase() {
  const [activeTab, setActiveTab] = useState<"shadcn" | "app">("shadcn");
  const [inputValue, setInputValue] = useState("Preset b3lnoKxEG Input");
  const [progressVal, setProgressVal] = useState(65);
  const [isDark, setIsDark] = useState(true);

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground p-6 sm:p-12 space-y-10 max-w-7xl mx-auto">
      {/* Header */}
      <div className="space-y-4 border-b border-border pb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="default" className="font-mono">
                preset: b3lnoKxEG
              </Badge>
              <Badge variant="outline">shadcn/ui</Badge>
              <Badge variant="secondary" className="gap-1 font-mono">
                {isDark ? <Moon className="w-3 h-3" /> : <Sun className="w-3 h-3" />}
                {isDark ? "Dark Theme" : "Light Theme"}
              </Badge>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
              shadcn/ui Base Components Showcase
            </h1>
            <p className="text-muted-foreground text-sm sm:text-base mt-1">
              Official downloaded shadcn components from preset{" "}
              <code className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">
                b3lnoKxEG
              </code>
              .
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={toggleTheme}
              className="gap-2"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              {isDark ? "Light Mode" : "Dark Mode"}
            </Button>

            <div className="flex items-center gap-2 bg-muted/40 p-1.5 rounded-full border border-border shrink-0">
              <Button
                variant={activeTab === "shadcn" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveTab("shadcn")}
              >
                Base shadcn UI
              </Button>
              <Button
                variant={activeTab === "app" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveTab("app")}
              >
                App Widgets
              </Button>
            </div>
          </div>
        </div>
      </div>

      {activeTab === "shadcn" ? (
        <div className="space-y-12">
          {/* SECTION 1: BUTTONS */}
          <section className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold tracking-tight flex items-center gap-2">
                <span className="p-1.5 bg-primary/10 rounded-lg text-primary">
                  <Sparkles className="w-5 h-5" />
                </span>
                Button (<code className="text-xs font-mono">button.tsx</code>)
              </h2>
              <p className="text-muted-foreground text-xs sm:text-sm">
                Base UI primitive button with custom variant styling & rounded-4xl radius.
              </p>
            </div>

            {/* Button Variants */}
            <Card>
              <CardHeader>
                <CardTitle>Button Variants</CardTitle>
                <CardDescription>
                  <code>default</code>, <code>secondary</code>, <code>destructive</code>, <code>outline</code>, <code>ghost</code>, <code>link</code>
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center gap-3">
                <Button variant="default">
                  Default Button <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
                <Button variant="secondary">Secondary Button</Button>
                <Button variant="destructive">
                  <Trash2 className="w-4 h-4 mr-1" /> Destructive
                </Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="link">
                  Link Button <ExternalLink className="w-3.5 h-3.5 ml-1" />
                </Button>
              </CardContent>
            </Card>

            {/* Button Sizes */}
            <Card>
              <CardHeader>
                <CardTitle>Button Sizes</CardTitle>
                <CardDescription>
                  <code>xs</code>, <code>sm</code>, <code>default</code>, <code>lg</code>, plus icon sizes (<code>icon-xs</code>, <code>icon-sm</code>, <code>icon</code>, <code>icon-lg</code>)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <Button size="xs">Size XS</Button>
                  <Button size="sm">Size SM</Button>
                  <Button size="default">Size Default</Button>
                  <Button size="lg">Size LG</Button>
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-border/50">
                  <span className="text-xs text-muted-foreground font-mono mr-2">Icon Buttons:</span>
                  <Button size="icon-xs" variant="outline"><Plus /></Button>
                  <Button size="icon-sm" variant="outline"><Plus /></Button>
                  <Button size="icon" variant="outline"><Plus /></Button>
                  <Button size="icon-lg" variant="outline"><Plus /></Button>
                </div>
              </CardContent>
            </Card>

            {/* Button States */}
            <Card>
              <CardHeader>
                <CardTitle>Button States & Validation</CardTitle>
                <CardDescription>
                  Disabled, Loading, and Invalid states.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center gap-3">
                <Button disabled>Disabled Button</Button>
                <Button variant="outline" disabled>Disabled Outline</Button>
                <Button variant="secondary">
                  <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> Loading
                </Button>
                <Button aria-invalid="true" variant="outline">
                  Invalid State (`aria-invalid`)
                </Button>
              </CardContent>
            </Card>
          </section>

          {/* SECTION 2: BADGES */}
          <section className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold tracking-tight flex items-center gap-2">
                <span className="p-1.5 bg-primary/10 rounded-lg text-primary font-mono text-xs">
                  B
                </span>
                Badge (<code className="text-xs font-mono">badge.tsx</code>)
              </h2>
              <p className="text-muted-foreground text-xs sm:text-sm">
                Pill badges for status, tags, and categorical indicators.
              </p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Badge Variants</CardTitle>
                <CardDescription>
                  <code>default</code>, <code>secondary</code>, <code>destructive</code>, <code>outline</code>, <code>ghost</code>, <code>link</code>
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center gap-3">
                <Badge variant="default">Default Badge</Badge>
                <Badge variant="secondary">Secondary</Badge>
                <Badge variant="destructive">
                  <ShieldAlert className="w-3 h-3 mr-1" /> Destructive
                </Badge>
                <Badge variant="outline">Outline</Badge>
                <Badge variant="ghost">Ghost Badge</Badge>
                <Badge variant="link">Link Badge</Badge>
              </CardContent>
            </Card>
          </section>

          {/* SECTION 3: CARDS */}
          <section className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold tracking-tight flex items-center gap-2">
                <span className="p-1.5 bg-primary/10 rounded-lg text-primary">
                  <Layers className="w-5 h-5" />
                </span>
                Card (<code className="text-xs font-mono">card.tsx</code>)
              </h2>
              <p className="text-muted-foreground text-xs sm:text-sm">
                Container card with Header, Title, Description, Action, Content, and Footer.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Default Size Card */}
              <Card>
                <CardHeader>
                  <CardTitle>Card Component (Default Size)</CardTitle>
                  <CardDescription>
                    Standard card with header, action badge, content area, and footer actions.
                  </CardDescription>
                  <CardAction>
                    <Badge variant="secondary">Active</Badge>
                  </CardAction>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-sm">
                    This is the body content inside <code>CardContent</code>. Preset b3lnoKxEG uses rounded-4xl corners and subtle ring borders.
                  </p>
                </CardContent>
                <CardFooter className="justify-between border-t border-border/40 pt-4">
                  <span className="text-xs text-muted-foreground">Footer Info</span>
                  <Button size="sm">Action</Button>
                </CardFooter>
              </Card>

              {/* Small Size Card */}
              <Card size="sm">
                <CardHeader>
                  <CardTitle>Card Component (Small Size)</CardTitle>
                  <CardDescription>
                    Compact card via <code>size="sm"</code> prop with tighter padding.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground">
                    Compact card layout suitable for sidebar widgets, quick stats, or dense grid items.
                  </p>
                </CardContent>
                <CardFooter className="justify-end gap-2">
                  <Button variant="outline" size="xs">Cancel</Button>
                  <Button size="xs">Save</Button>
                </CardFooter>
              </Card>
            </div>
          </section>

          {/* SECTION 4: INPUTS */}
          <section className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold tracking-tight flex items-center gap-2">
                <span className="p-1.5 bg-primary/10 rounded-lg text-primary">
                  <Search className="w-5 h-5" />
                </span>
                Input (<code className="text-xs font-mono">input.tsx</code>)
              </h2>
              <p className="text-muted-foreground text-xs sm:text-sm">
                Text input field with rounded-3xl borders, focus-visible rings, and accessibility states.
              </p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Input Variants & States</CardTitle>
                <CardDescription>
                  Standard text input, placeholder, disabled, and invalid validation states.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-muted-foreground">
                    Standard Text Input
                  </label>
                  <Input
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Enter text..."
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-muted-foreground">
                    Email Input with Placeholder
                  </label>
                  <Input type="email" placeholder="name@example.com" />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-muted-foreground">
                    Disabled Input
                  </label>
                  <Input disabled value="Disabled value" />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-muted-foreground">
                    Invalid Input (`aria-invalid="true"`)
                  </label>
                  <Input aria-invalid="true" defaultValue="Invalid email address" />
                </div>
              </CardContent>
            </Card>
          </section>

          {/* SECTION 5: PROGRESS */}
          <section className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold tracking-tight flex items-center gap-2">
                <span className="p-1.5 bg-primary/10 rounded-lg text-primary">
                  <CheckCircle2 className="w-5 h-5" />
                </span>
                Progress (<code className="text-xs font-mono">progress.tsx</code>)
              </h2>
              <p className="text-muted-foreground text-xs sm:text-sm">
                Base UI Progress component with track, indicator, label, and percentage value display.
              </p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Progress Bar</CardTitle>
                <CardDescription>
                  Interactive progress indicator showing value and percentage label.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <Progress value={progressVal}>
                  <ProgressLabel>Completion Progress</ProgressLabel>
                  <ProgressValue />
                </Progress>

                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground">Adjust Value:</span>
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={() => setProgressVal((v) => Math.max(0, v - 15))}
                  >
                    -15%
                  </Button>
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={() => setProgressVal((v) => Math.min(100, v + 15))}
                  >
                    +15%
                  </Button>
                  <Button
                    variant="secondary"
                    size="xs"
                    onClick={() => setProgressVal(100)}
                  >
                    Set 100%
                  </Button>
                </div>
              </CardContent>
            </Card>
          </section>
        </div>
      ) : (
        /* APP WIDGETS TAB */
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Application Modules & Custom Widgets</CardTitle>
              <CardDescription>
                Compound widgets built on top of base shadcn components.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                To view base downloaded shadcn components directly (Button, Badge, Card, Input, Progress), click the <strong>Base shadcn UI</strong> tab above.
              </p>
              <div className="p-4 rounded-2xl bg-muted/40 border border-border space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-sm">Example Task Card</h3>
                  <Badge variant="outline">In Progress</Badge>
                </div>
                <Input defaultValue="Finish CSE327 report tomorrow at 5pm" />
                <Progress value={75}>
                  <ProgressLabel>Task Sub-items</ProgressLabel>
                  <ProgressValue />
                </Progress>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
