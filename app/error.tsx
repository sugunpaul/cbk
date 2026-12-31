"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="admin-login">
      <h1>This page didn’t load</h1>
      <p>Something went wrong on our side. Please try again.</p>
      <button type="button" onClick={reset}>Try again</button>
    </main>
  );
}
