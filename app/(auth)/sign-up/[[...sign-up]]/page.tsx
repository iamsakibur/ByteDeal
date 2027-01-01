import AuthForm from "@/components/auth/auth-form";
import { safeRedirectPath } from "@/lib/auth/redirect";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ redirect_url?: string }>;
}) {
  const { redirect_url } = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <AuthForm mode="sign-up" redirectUrl={safeRedirectPath(redirect_url)} />
    </div>
  );
}
