"use client";
export default function Failure({ reset }: { reset: () => void }) {
  return (
    <section>
      <h1>Something went wrong</h1>
      <p>We couldn't display this page.</p>
      <button onClick={reset}>Try again</button>
    </section>
  );
}
