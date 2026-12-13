"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { signIn, signUp } from "../../lib/auth-client";

const inputClass =
  "w-full h-11 px-3.5 rounded-xl border border-[#e2e2e2] bg-white text-sm text-[#171717] outline-none focus:border-[#137a4f] focus:ring-2 focus:ring-[#137a4f]/25";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [githubLoading, setGithubLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password minimal 8 karakter.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Konfirmasi password tidak sama.");
      return;
    }

    setLoading(true);
    const { error } = await signUp.email({
      name: name.trim(),
      email: email.trim(),
      password,
      callbackURL: "/drive/my-drive",
    });

    if (error) {
      setError(
        error.status === 422
          ? "Email ini sudah terdaftar. Coba masuk saja."
          : "Pendaftaran gagal. Coba lagi sebentar lagi.",
      );
      setLoading(false);
      return;
    }

    router.push("/drive/my-drive");
    router.refresh();
  }

  async function handleGithub() {
    setError(null);
    setGithubLoading(true);
    await signIn.social({
      provider: "github",
      callbackURL: "/drive/my-drive",
      errorCallbackURL: "/register?error=github",
    });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#fafafa] font-sans antialiased text-[#171717] p-4">
      <div className="w-full max-w-md p-8 bg-white rounded-2xl shadow-xl shadow-black/[0.04] border border-[#ececec]">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-[#e6f2eb] flex items-center justify-center text-[#137a4f] font-semibold text-lg">
            G
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight">
              Buat akun GitDrive
            </h1>
            <p className="text-xs text-[#737373]">
              Setelah daftar, kamu akan menghubungkan GitHub untuk storage
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium mb-1.5">
              Nama
            </label>
            <input
              id="name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={inputClass}
              placeholder="Nama kamu"
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium mb-1.5">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={inputClass}
              placeholder="nama@email.com"
            />
          </div>
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium mb-1.5"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={inputClass}
              placeholder="Minimal 8 karakter"
            />
          </div>
          <div>
            <label
              htmlFor="confirm-password"
              className="block text-sm font-medium mb-1.5"
            >
              Ulangi password
            </label>
            <input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className={inputClass}
              placeholder="Ketik ulang password"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="text-sm text-[#b42318] bg-[#fef3f2] border border-[#fecdca] rounded-xl px-3.5 py-2.5"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || githubLoading}
            className="w-full h-11 px-4 rounded-xl bg-[#137a4f] text-white font-medium text-sm hover:bg-[#0e5c3c] transition-all shadow-md shadow-[#137a4f]/20 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Mendaftarkan..." : "Daftar"}
          </button>
        </form>

        <div className="flex items-center gap-3 my-5" aria-hidden="true">
          <span className="h-px flex-1 bg-[#ececec]" />
          <span className="text-xs text-[#737373]">atau</span>
          <span className="h-px flex-1 bg-[#ececec]" />
        </div>

        <button
          type="button"
          onClick={handleGithub}
          disabled={loading || githubLoading}
          className="w-full flex items-center justify-center gap-2.5 h-11 px-4 rounded-xl bg-[#171717] text-white font-medium text-sm hover:bg-black transition-all disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
            <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
          </svg>
          {githubLoading ? "Mengalihkan ke GitHub..." : "Daftar dengan GitHub"}
        </button>

        <p className="mt-6 text-center text-sm text-[#525252]">
          Sudah punya akun?{" "}
          <Link href="/login" className="font-medium text-[#137a4f] hover:underline">
            Masuk
          </Link>
        </p>
      </div>
    </div>
  );
}
