"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Share2, Globe, MessageSquare } from "lucide-react";

export function SocialAccountCard({
  platform = "X / Twitter",
  handle = "@ShetuDev",
}: {
  platform?: string;
  handle?: string;
}) {
  return (
    <Card className="p-3.5 rounded-lg flex items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold">
          <Share2 className="w-4 h-4" />
        </div>
        <div>
          <h4 className="text-xs font-bold text-foreground">{platform}</h4>
          <p className="text-[11px] font-mono text-primary">{handle}</p>
        </div>
      </div>
    </Card>
  );
}

export function ContentStatusStepper({
  status = "Scheduled",
}: {
  status?: "Idea" | "Drafting" | "Scheduled" | "Posted";
}) {
  const steps = ["Idea", "Drafting", "Scheduled", "Posted"];
  const currentIdx = steps.indexOf(status);

  return (
    <div className="flex items-center gap-1.5 p-2 rounded-lg bg-card border border-border">
      {steps.map((step, idx) => (
        <React.Fragment key={step}>
          {idx > 0 && <div className={cn("h-0.5 flex-1", idx <= currentIdx ? "bg-primary" : "bg-muted")} />}
          <div
            className={cn(
              "px-2 py-0.5 rounded-md text-[11px] font-semibold font-mono border transition-all",
              idx === currentIdx
                ? "bg-primary text-primary-foreground border-primary font-bold shadow-xs"
                : idx < currentIdx
                ? "bg-primary/20 text-primary border-primary/30"
                : "bg-muted/40 text-muted-foreground border-border"
            )}
          >
            {step}
          </div>
        </React.Fragment>
      ))}
    </div>
  );
}
