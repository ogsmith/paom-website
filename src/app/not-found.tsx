import Link from "next/link";
export default function NotFound() {
  return (
    <section><div className="wrap prose"><h1>Page not found</h1><p>That page doesn&apos;t exist or has moved.</p><p><Link className="btn" href="/">Go to the home page</Link></p></div></section>
  );
}
