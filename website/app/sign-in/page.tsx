"use client";

import React, { useState } from "react";
import { useAuthActions } from "@convex-dev/auth/react";
import { useRouter } from "next/navigation";
import { useConvexAuth } from "convex/react";
import {
  Sparkles,
  Lock,
  Mail,
  User,
  ArrowRight,
  ShieldCheck,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

function ProductionSignInForm() {
  const authActions = useAuthActions();
  const signIn = authActions?.signIn;
  const router = useRouter();

  const [step, setStep] = useState<"signIn" | "signUp">("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    if (!signIn) {
      setError("Convex Auth is not initialized.");
      setLoading(false);
      return;
    }

    try {
      if (step === "signIn") {
        await signIn("password", {
          email,
          password,
          flow: "signIn",
        });
      } else {
        await signIn("password", {
          email,
          password,
          name,
          flow: "signUp",
        });
      }
      setSuccess("Authenticated successfully! Redirecting...");
      setTimeout(() => {
        router.push("/today");
      }, 500);
    } catch (err: any) {
      console.error("Auth error:", err);
      setError(
        err.message || "Failed to authenticate. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Tab Selector */}
      <div className="grid grid-cols-2 p-1 bg-muted/60 rounded-xl gap-1 text-xs font-semibold">
        <button
          type="button"
          onClick={() => {
            setStep("signIn");
            setError(null);
          }}
          className={`py-2 rounded-lg transition-all ${
            step === "signIn"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setStep("signUp");
            setError(null);
          }}
          className={`py-2 rounded-lg transition-all ${
            step === "signUp"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Create Account
        </button>
      </div>

      {/* Status Notifications */}
      {error && (
        <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30 flex items-start gap-2.5 text-xs text-destructive">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-2.5 text-xs text-emerald-400">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{success}</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {step === "signUp" && (
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="pl-9 bg-background/50"
              />
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">
            Email Address
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="email"
              placeholder="user@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="pl-9 bg-background/50"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">
            Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="pl-9 pr-9 bg-background/50"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full h-11 font-medium gap-2 shadow-lg shadow-primary/20 mt-2"
        >
          {loading ? (
            <Sparkles className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <span>{step === "signIn" ? "Sign In" : "Create Account"}</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </Button>
      </form>
    </>
  );
}

export default function SignInPage() {
  const isProduction =
    process.env.NODE_ENV === "production" ||
    process.env.VERCEL === "1" ||
    process.env.NEXT_PUBLIC_VERCEL_ENV === "production" ||
    process.env.NEXT_PUBLIC_LIFEOS_MODE === "production" ||
    process.env.LIFEOS_MODE === "production" ||
    true; // Default to full Sign In & Create Account UI

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-background via-background/95 to-muted/20 px-4 relative overflow-hidden">
      {/* Background ambient decorative glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md space-y-6 relative z-10">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-primary/20 via-primary/15 to-accent/20 flex items-center justify-center border border-primary/30 shadow-lg shadow-primary/10">
            <Sparkles className="w-6 h-6 text-primary animate-pulse" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-foreground via-foreground/90 to-muted-foreground bg-clip-text text-transparent">
            Life OS
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Personal Operating System Command Center
          </p>

          {/* Mode Indicator */}
          <div className="pt-1">
            {isProduction ? (
              <Badge
                variant="outline"
                className="gap-1.5 px-3 py-1 text-xs border-emerald-500/30 text-emerald-400 bg-emerald-500/10 font-mono"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Production Mode
              </Badge>
            ) : (
              <Badge
                variant="outline"
                className="gap-1.5 px-3 py-1 text-xs border-amber-500/30 text-amber-400 bg-amber-500/10 font-mono"
              >
                <Lock className="w-3.5 h-3.5" />
                Dev Mode (Auth Bypassed)
              </Badge>
            )}
          </div>
        </div>

        {/* Auth Container Card */}
        <div className="bg-card/70 backdrop-blur-xl border border-border/80 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
          {!isProduction ? (
            <div className="space-y-4 text-center">
              <div className="p-4 rounded-xl bg-muted/50 border border-border/60 text-left space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <ShieldCheck className="w-4 h-4 text-primary" />
                  <span>Dev Mode Enabled</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  The application is currently running in development mode (<code className="font-mono text-primary">LIFEOS_MODE=dev</code>). All database operations are automatically scoped to the seeded developer account without requiring login.
                </p>
              </div>

              <Link href="/today">
                <Button className="w-full h-11 font-medium gap-2 shadow-lg shadow-primary/20">
                  <span>Continue to Command Center</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          ) : (
            <ProductionSignInForm />
          )}
        </div>

        {/* Footer info */}
        <p className="text-center text-xs text-muted-foreground/60">
          Life OS &copy; {new Date().getFullYear()} — Secure Isolated Workspace
        </p>
      </div>
    </div>
  );
}
