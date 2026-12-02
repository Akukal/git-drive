import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#fafafa] font-sans antialiased text-[#171717]">
      <div className="w-full max-w-md p-8 bg-white rounded-2xl shadow-xl shadow-black/[0.04] border border-[#ececec]">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-[#e6f2eb] flex items-center justify-center text-[#137a4f] font-semibold text-lg">
            G
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-[#171717]">GitDrive Storage</h1>
            <p className="text-xs text-[#737373]">Connect your GitHub account to enable storage</p>
          </div>
        </div>

        <div className="space-y-4 mb-8">
          <div className="p-4 rounded-xl bg-[#f4f9f6] border border-[#dde9e1] space-y-2">
            <span className="text-xs font-semibold text-[#137a4f] uppercase tracking-wider">Required Permissions</span>
            <ul className="text-xs text-[#525252] space-y-1.5 list-disc pl-4">
              <li>Create and manage private repositories (`repo`)</li>
              <li>Provision <code className="font-mono text-[#0e5c3c]">gitdrive-storage-*</code> storage</li>
              <li>Read and write repository file trees</li>
            </ul>
          </div>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            className="w-full flex items-center justify-center gap-2.5 h-11 px-4 rounded-xl bg-[#137a4f] text-white font-medium text-sm hover:bg-[#0e5c3c] transition-all shadow-md shadow-[#137a4f]/20 hover:scale-[1.01]"
          >
            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
            </svg>
            Authorize with GitHub
          </button>

          <Link
            href="/"
            className="w-full flex items-center justify-center h-10 px-4 rounded-xl bg-transparent text-[#525252] font-medium text-sm hover:bg-[#f0f0f1] transition-colors"
          >
            Cancel and return home
          </Link>
        </div>

        <p className="mt-6 text-center text-xs text-[#737373]">
          By connecting, you authorize GitDrive to provision a private repository on your GitHub account.
        </p>
      </div>
    </div>
  );
}
