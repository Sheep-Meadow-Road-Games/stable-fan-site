"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { signOut } from "./actions";

export function useOwnerHint(): boolean {
  const pathname = usePathname();
  const [owner, setOwner] = useState(false);
  useEffect(() => {
    setOwner(document.cookie.split("; ").includes("owner_hint=1"));
  }, [pathname]);
  return owner;
}

export default function OwnerLink() {
  if (!useOwnerHint()) return <Link href="/login">Owner sign-in</Link>;
  return (
    <button className="link" onClick={() => signOut().then(() => location.reload())}>
      Sign out
    </button>
  );
}
