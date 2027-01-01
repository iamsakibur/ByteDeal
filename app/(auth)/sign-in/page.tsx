import AuthForm from "@/components/auth/AuthForm";
import { safeRedirectPath } from "@/lib/utils";

export default async function Page({ searchParams }: { searchParams: Promise<{ redirect_url?: string }> }) {
  const { redirect_url } = await searchParams;
  return <AuthForm mode="sign-in" redirectUrl={safeRedirectPath(redirect_url)} />;
}
