"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { signOut } from "../lib/auth-client";

export default function SignOutButton({
  className,
}: {
  className?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSignOut() {
    setLoading(true);
    await signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/login");
          router.refresh();
        },
      },
    });
    setLoading(false);
  }

  return (
    <button
      type="button"
      className={className}
      onClick={handleSignOut}
      disabled={loading}
    >
      {loading ? "Keluar..." : "Keluar"}
    </button>
  );
}
