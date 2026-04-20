"use client";

import { Button } from "@/Components/ui";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";

export default function LoginPage() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error");

  const errorMessageMap: Record<string, string> = {
    AccessDenied: "This email is not allowed for admin login.",
    OAuthSignin: "Could not start Google sign in. Check OAuth app settings.",
    OAuthCallback: "Google sign in callback failed. Check client secret and redirect URI.",
    Configuration: "Auth provider configuration is incomplete.",
  };

  const errorMessage = error
    ? errorMessageMap[error] ?? "Sign in failed. Please verify auth configuration."
    : null;

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-full max-w-sm rounded-xl border p-6 text-center space-y-4">
        <h1 className="text-xl font-bold">Admin Login</h1>

        {errorMessage ? (
          <p className="rounded-md border border-red-300 bg-red-50 p-2 text-sm text-red-700">
            {errorMessage}
          </p>
        ) : null}

        <Button
          onClick={() => signIn("github", { callbackUrl: "/admin" })}
          className="w-full rounded bg-black p-2 text-white"
        >
          Login with GitHub
        </Button>

        <Button
          onClick={() => signIn("google", { callbackUrl: "/admin" })}
          className="w-full rounded border border-black bg-white p-2 text-black"
        >
          Login with Google
        </Button>
      </div>
    </div>
  );
}
