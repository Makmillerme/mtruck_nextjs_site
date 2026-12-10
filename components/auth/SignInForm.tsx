"use client";

import { Link, useRouter } from "@/i18n/navigation";
import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import {
  AUTH_CARD_CLASS,
  AUTH_OR_LABEL_CLASS,
} from "@/components/auth/auth-card-classes";
import GoogleMark from "@/components/auth/google-mark";
import { notify } from "@/lib/ui/notify";
import { authClient } from "@/lib/auth-client";
import { authHref } from "@/lib/auth/auth-redirect";
import { useTranslations } from "next-intl";

interface SignInFormProps {
  redirectUrl?: string;
}

export default function SignInForm({
  redirectUrl = "/products",
}: SignInFormProps) {
  const t = useTranslations("Auth");
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const googleEnabled = process.env.NEXT_PUBLIC_GOOGLE_AUTH === "true";

  const handleGoogleSignIn = async () => {
    await authClient.signIn.social({
      provider: "google",
      callbackURL: redirectUrl,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const { error } = await authClient.signIn.email({
        email,
        password,
        callbackURL: redirectUrl,
      });
      if (error) {
        notify.error(error.message || t("invalidCredentials"));
        return;
      }
      router.push(redirectUrl);
      router.refresh();
    } catch {
      notify.error(t("invalidCredentials"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <Card className={AUTH_CARD_CLASS}>
        <CardHeader className="pb-4">
          <h1 className="text-2xl font-bold tracking-tight">
            {t("welcomeBack")}
          </h1>
          <CardDescription>{t("signInSubtitle")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">{t("email")}</Label>
              <Input
                id="email"
                type="email"
                placeholder={t("email")}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">{t("password")}</Label>
              <Input
                id="password"
                type="password"
                placeholder={t("password")}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? t("signingIn") : t("signIn")}
            </Button>
          </form>

          {googleEnabled ? (
            <>
              <div className="flex items-center gap-3">
                <span className="h-px flex-1 bg-border" aria-hidden />
                <span className={AUTH_OR_LABEL_CLASS}>{t("or")}</span>
                <span className="h-px flex-1 bg-border" aria-hidden />
              </div>

              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={handleGoogleSignIn}
              >
                <GoogleMark className="mr-2" />
                {t("continueGoogle")}
              </Button>
            </>
          ) : null}

          <p className="text-center text-sm text-muted-foreground">
            {t("noAccount")}{" "}
            <Link
              href={authHref("/sign-up", redirectUrl)}
              className="font-medium text-primary hover:underline"
            >
              {t("signUp")}
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
