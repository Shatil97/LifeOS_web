"use client";

import React, { useState } from "react";
import { useAuthActions } from "@convex-dev/auth/react";
import { useRouter } from "next/navigation";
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

  const handleAutofillDemo = () => {
    setEmail("demo@lifeos.app");
    setPassword("LifeOS2026!");
    if (step === "signUp") setName("Demo User");
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password;
    const cleanName = name.trim();

    if (!signIn) {
      setError("Authentication provider is initializing. Please try again in a moment.");
      setLoading(false);
      return;
    }

    try {
      // 15-second timeout protection to handle remote network requests cleanly
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(
          () =>
            reject(
              new Error(
                "Authentication connection timed out. Please check your internet connection or credentials and try again."
              )
            ),
          15000
        )
      );

      const performAuth = async () => {
        if (step === "signIn") {
          try {
            return await signIn("password", {
              email: cleanEmail,
              password: cleanPassword,
              flow: "signIn",
            });
          } catch (firstErr: any) {
            // If demo user is being signed in for the first time, fallback to signUp automatically
            if (
              cleanEmail === "demo@lifeos.app" &&
              String(firstErr?.message || "").includes("InvalidAccountId")
            ) {
              return await signIn("password", {
                email: cleanEmail,
                password: cleanPassword,
                name: "Demo User",
                flow: "signUp",
              });
            }
            throw firstErr;
          }
        } else {
          return await signIn("password", {
            email: cleanEmail,
            password: cleanPassword,
            name: cleanName || cleanEmail.split("@")[0],
            flow: "signUp",
          });
        }
      };

      await Promise.race([performAuth(), timeoutPromise]);

      setSuccess("Authenticated successfully! Redirecting...");
      setTimeout(() => {
        router.push("/today");
      }, 500);
    } catch (err: any) {
      const rawMessage = err?.message || String(err || "");

      let userFriendlyMessage = "Failed to authenticate. Please check your credentials.";

      if (rawMessage.includes("InvalidSecret")) {
        userFriendlyMessage = "Incorrect password. Please verify your credentials and try again.";
      } else if (rawMessage.includes("InvalidAccountId")) {
        userFriendlyMessage = "No account found with this email. Please check your email or create an account.";
      } else if (rawMessage.includes("TooManyFailedAttempts")) {
        userFriendlyMessage = "Too many failed attempts. Please wait a few minutes before trying again.";
      } else if (rawMessage.includes("already exists")) {
        userFriendlyMessage = "An account with this email already exists. Please sign in instead.";
      } else if (rawMessage.includes("Invalid password") || rawMessage.includes("requirements")) {
        userFriendlyMessage = "Password must be at least 8 characters long.";
      } else if (rawMessage.includes("timed out")) {
        userFriendlyMessage = "Authentication connection timed out. Please check your internet connection and try again.";
      } else if (rawMessage) {
        // Strip out Convex system prefixes and stack trace headers if present
        const cleaned = rawMessage
          .replace(/\[CONVEX[^\]]*\]/g, "")
          .replace(/Server Error/gi, "")
          .replace(/Uncaught Error:/gi, "")
          .replace(/Called by client/gi, "")
          .replace(/Request ID:[a-f0-9]+/gi, "")
          .trim();
        if (cleaned) {
          userFriendlyMessage = cleaned;
        }
      }

      console.warn("Authentication notice:", userFriendlyMessage);
      setError(userFriendlyMessage);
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
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-muted-foreground">
              Email Address
            </label>
            <button
              type="button"
              onClick={handleAutofillDemo}
              className="text-[11px] text-primary hover:underline font-medium"
            >
              Fill Demo Info
            </button>
          </div>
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

          <div className="pt-1">
            <Badge
              variant="outline"
              className="gap-1.5 px-3 py-1 text-xs border-primary/30 text-primary bg-primary/10 font-mono"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Secure Auth Center
            </Badge>
          </div>
        </div>

        {/* Auth Container Card */}
        <div className="bg-card/70 backdrop-blur-xl border border-border/80 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
          <ProductionSignInForm />
        </div>

        {/* Footer info */}
        <p className="text-center text-xs text-muted-foreground/60">
          Life OS &copy; {new Date().getFullYear()} — Secure Isolated Workspace
        </p>
      </div>
    </div>
  );
}
