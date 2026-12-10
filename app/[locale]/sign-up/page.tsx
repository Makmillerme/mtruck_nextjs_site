import AuthPageShell from "@/components/auth/auth-page-shell";
import SignUpForm from "@/components/auth/SignUpForm";

interface SignUpPageProps {
  searchParams?: Promise<{ redirect_url?: string }>;
}

export default async function SignUpPage(props: SignUpPageProps) {
  const searchParams = await props.searchParams;
  const redirectUrl = searchParams?.redirect_url || "/products";

  return (
    <AuthPageShell>
      <SignUpForm redirectUrl={redirectUrl} />
    </AuthPageShell>
  );
}
