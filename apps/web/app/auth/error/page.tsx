'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

const MESSAGES: Record<string, string> = {
  OAuthSignin: 'Could not start the sign-in flow.',
  OAuthCallback: 'Could not complete the sign-in flow.',
  OAuthCreateAccount: 'Could not create your account.',
  EmailCreateAccount: 'Could not create your account.',
  Callback: 'Something went wrong during sign in.',
  AccessDenied: 'Access denied.',
  Verification: 'The verification link has expired or already been used.',
  Default: 'An unexpected error occurred.',
};

export default function AuthErrorPage() {
  const searchParams = useSearchParams();
  const errorCode = searchParams.get('error') ?? 'Default';
  const message = MESSAGES[errorCode] ?? MESSAGES['Default'];

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#0A0A0A] px-4">
      <div className="w-full max-w-sm space-y-4 text-center">
        <h1 className="text-xl font-semibold text-white">Sign-in error</h1>
        <p className="text-sm text-gray-400">{message}</p>
        <Link
          href="/auth/signin"
          className="inline-block rounded-lg bg-indigo-600 px-6 py-2 text-sm font-medium text-white hover:bg-indigo-500"
        >
          Try again
        </Link>
      </div>
    </main>
  );
}
