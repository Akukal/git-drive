"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DisconnectGithubButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDisconnect() {
    const confirmed = window.confirm(
      "Putuskan koneksi GitHub? Repository dan file kamu tidak dihapus, tapi GitDrive tidak bisa mengaksesnya sampai kamu menghubungkan lagi.",
    );
    if (!confirmed) return;

    setLoading(true);
    setError(null);
    const response = await fetch("/api/github/disconnect", {
      method: "POST",
    });
    if (!response.ok) {
      setError("Gagal memutuskan koneksi. Coba lagi.");
      setLoading(false);
      return;
    }
    router.refresh();
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleDisconnect}
        disabled={loading}
        className="w-full h-10 px-4 rounded-xl border border-[#fecdca] text-[#b42318] font-medium text-sm hover:bg-[#fef3f2] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {loading ? "Memutuskan..." : "Putuskan koneksi GitHub"}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-[#b42318]">
          {error}
        </p>
      )}
    </div>
  );
}
