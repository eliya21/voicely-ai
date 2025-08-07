/* eslint-disable react/no-unescaped-entities */
"use client";

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

function ErrorContent() {
  const searchParams = useSearchParams();
  const message = searchParams.get('message') || 'An unexpected error occurred.';

  // Custom informative messages for common errors
  let displayMessage = message;
  if (message.includes('session')) {
    displayMessage = 'Your session has expired or is invalid. Please log in again.';
  } else if (message.toLowerCase().includes('not found')) {
    displayMessage = 'The resource you are looking for could not be found.';
  } else if (message.toLowerCase().includes('forbidden')) {
    displayMessage = 'You do not have permission to access this resource.';
  } else if (message.toLowerCase().includes('credentials')) {
    displayMessage = 'Invalid credentials. Please check your email and password.';
  } else if (message.toLowerCase().includes('storage')) {
    displayMessage = 'A storage error occurred. Please try again later.';
  } else if (message.toLowerCase().includes('login-failed')) {
    displayMessage = 'Login failed. Please check your credentials and try again.';
  }

  return (
    <Card className="max-w-md w-full text-center">
      <CardHeader>
        <CardTitle className="text-red-600">Something went wrong</CardTitle>
        <CardDescription>We're sorry, but an error has occurred.</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="mb-6 text-gray-700">{displayMessage}</p>
        <Button asChild className="w-full mb-2">
          <Link href="/">Go to Home</Link>
        </Button>
        <Button asChild variant="outline" className="w-full">
          <Link href="/login">Login</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

export default function ErrorPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-red-50 px-4">
      <Suspense>
        <ErrorContent />
      </Suspense>
    </div>
  );
}