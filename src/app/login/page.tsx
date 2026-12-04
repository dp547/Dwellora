"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, KeyRound, ShieldCheck } from "lucide-react";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNestment } from "@/context/nestment-context";
import { loginSchema } from "@/lib/validators";
import { isGoogleAuthEnabled } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";
import type { z } from "zod";

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { isDemo, loginWithEmailPassword, loginDemoUser } = useNestment();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const googleEnabled = isGoogleAuthEnabled();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(values: LoginFormValues) {
    setErrorMsg(null);
    const res = await loginWithEmailPassword(values.email, values.password);
    if (!res.ok) {
      setErrorMsg(res.error ?? "Unable to sign in");
      return;
    }
    router.push(res.redirectTo ?? "/dashboard");
  }

  async function handleGoogleLogin() {
    const supabase = createClient();
    if (!supabase) return;
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    });
  }

  function handleQuickDemo(userId: string, destination: string) {
    loginDemoUser(userId);
    router.push(destination);
  }

  return (
    <div className="min-h-screen bg-charcoal-950 flex flex-col">
      <PublicNavbar />
      <main className="flex-1 mx-auto max-w-md w-full px-4 py-12 flex flex-col justify-center space-y-6">
        <Card className="border-white/10 bg-charcoal-900">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl">Welcome back to NESTMENT</CardTitle>
            <CardDescription>
              Sign in to manage your co-buying groups, matches, and calculators.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {errorMsg && (
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="arjun.subramanian@demo.nestment.in"
                  {...register("email")}
                />
                {errors.email && (
                  <p className="text-xs text-red-400">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link
                    href="/forgot-password"
                    className="text-xs text-gold-400 hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  {...register("password")}
                />
                {errors.password && (
                  <p className="text-xs text-red-400">{errors.password.message}</p>
                )}
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Signing in..." : "Sign In"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            {googleEnabled && (
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={handleGoogleLogin}
              >
                Continue with Google
              </Button>
            )}

            {isDemo && (
              <div className="rounded-xl border border-gold-500/25 bg-charcoal-850 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-300">
                    <KeyRound className="h-3.5 w-3.5" />
                    One-Click Demo Sign-In
                  </span>
                  <Badge variant="outline">Demo Mode</Badge>
                </div>
                <div className="grid gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="justify-between"
                    onClick={() =>
                      handleQuickDemo(
                        "10000000-0000-4000-8000-000000000001",
                        "/dashboard"
                      )
                    }
                  >
                    <span>Arjun Subramanian (Co-Buyer · ₹15L/yr)</span>
                    <ArrowRight className="h-3.5 w-3.5 text-gold-400" />
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="justify-between"
                    onClick={() =>
                      handleQuickDemo(
                        "10000000-0000-4000-8000-000000000002",
                        "/dashboard"
                      )
                    }
                  >
                    <span>Priya Nair (Co-Buyer · ₹18L/yr)</span>
                    <ArrowRight className="h-3.5 w-3.5 text-gold-400" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="justify-between border-amber-500/30 text-amber-300"
                    onClick={() =>
                      handleQuickDemo(
                        "10000000-0000-4000-8000-000000000015",
                        "/admin"
                      )
                    }
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Nandini Rao (Platform Admin)
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            )}

            <p className="text-center text-xs text-zinc-400">
              New to NESTMENT?{" "}
              <Link href="/register" className="text-gold-400 font-semibold hover:underline">
                Create your account
              </Link>
            </p>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
