import Link from "next/link";
export default function Missing() {
  return (
    <section>
      <p>404</p>
      <h1>Page not found</h1>
      <Link className="btn" href="/">
        Back home
      </Link>
    </section>
  );
}
