import Link from "next/link";

export default function NotFound() {
  return (
    <div>
      <h1>Not found</h1>
      <p className="muted">That stable or horse isn't in the latest send.</p>
      <Link href="/">Back to the stable</Link>
    </div>
  );
}
