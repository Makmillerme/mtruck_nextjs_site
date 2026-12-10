"use client";

import AuthPageShell from "@/components/auth/auth-page-shell";
import { AUTH_CARD_CLASS, AUTH_OR_LABEL_CLASS } from "@/components/auth/auth-card-classes";
import GoogleMark from "@/components/auth/google-mark";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * Static auth shell sample — no Better-Auth calls.
 * Shows atmosphere + brand + elevated card; Google row optional via demo toggle feel (always shown here as enabled sample).
 */
export default function UiLabAuth() {
  return (
    <div className="space-y-8">
      <AuthPageShell preview>
        <div className="w-full max-w-md">
          <Card className={AUTH_CARD_CLASS}>
            <CardHeader className="pb-4">
              <h3 className="text-2xl font-bold tracking-tight">Увійти</h3>
              <CardDescription>Увійдіть до акаунта</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="lab-auth-email">Email</Label>
                <Input
                  id="lab-auth-email"
                  type="email"
                  placeholder="Email"
                  defaultValue="demo@mtruck.ua"
                  readOnly
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lab-auth-password">Пароль</Label>
                <Input
                  id="lab-auth-password"
                  type="password"
                  placeholder="Пароль"
                  defaultValue="••••••••"
                  readOnly
                />
              </div>
              <Button type="button" className="w-full">
                Увійти
              </Button>

              <div className="flex items-center gap-3">
                <span className="h-px flex-1 bg-border" aria-hidden />
                <span className={AUTH_OR_LABEL_CLASS}>або</span>
                <span className="h-px flex-1 bg-border" aria-hidden />
              </div>

              <Button type="button" variant="outline" className="w-full">
                <GoogleMark className="mr-2" />
                Продовжити з Google
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                Немає акаунта?{" "}
                <span className="font-medium text-primary">Зареєструватися</span>
              </p>
            </CardContent>
          </Card>
        </div>
      </AuthPageShell>

      <p className="text-sm text-muted-foreground">
        Канон: full-bleed <code className="text-xs">hero.webp</code> + scrim{" "}
        <code className="text-xs">bg-black/60</code>, elevated картка{" "}
        <code className="text-xs">bg-background/95</code> (без окремого лого — бренд у Navbar).
        Google лише коли <code className="text-xs">NEXT_PUBLIC_GOOGLE_AUTH=true</code>.
      </p>
    </div>
  );
}
