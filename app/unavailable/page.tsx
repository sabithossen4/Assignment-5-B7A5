import Link from "next/link";
export default function Offline() {
  return (
    <section>
      <h1>Service temporarily unavailable</h1>
      <p>We couldn't check your session. Please try again shortly.</p>
      <Link href="/" className="btn">
        Back home
      </Link>
    </section>
  );
}
