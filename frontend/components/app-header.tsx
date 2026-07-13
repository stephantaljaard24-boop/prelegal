"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signout, type User } from "@/lib/auth";

interface AppHeaderProps {
  user: User;
  title?: string;
  subtitle?: string;
  onDownload?: () => void;
  downloadDisabled?: boolean;
  onMarkFinished?: () => void;
  markFinishedDisabled?: boolean;
}

export function AppHeader({
  user,
  title,
  subtitle,
  onDownload,
  downloadDisabled,
  onMarkFinished,
  markFinishedDisabled,
}: AppHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();

  async function handleSignOut() {
    await signout();
    router.replace("/login");
  }

  return (
    <header className="border-b border-zinc-200 bg-white px-6 py-4 dark:border-zinc-800 dark:bg-zinc-950 print:hidden">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <span className="text-lg font-semibold text-[#032147] dark:text-zinc-100">Prelegal</span>
          <nav className="flex items-center gap-4 text-sm font-medium">
            <Link
              href="/"
              className={pathname === "/" ? "text-[#209dd7]" : "text-zinc-700 dark:text-zinc-300"}
            >
              New document
            </Link>
            <Link
              href="/documents"
              className={
                pathname === "/documents" ? "text-[#209dd7]" : "text-zinc-700 dark:text-zinc-300"
              }
            >
              My documents
            </Link>
          </nav>
        </div>

        {(title || subtitle) && (
          <div className="hidden flex-1 text-center sm:block">
            {title && (
              <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">{title}</h1>
            )}
            {subtitle && <p className="text-sm text-zinc-500 dark:text-zinc-400">{subtitle}</p>}
          </div>
        )}

        <div className="flex items-center gap-4">
          <span className="text-sm text-[#888888]">{user.email}</span>
          <button
            type="button"
            onClick={handleSignOut}
            className="rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Sign out
          </button>
          {onMarkFinished && (
            <button
              type="button"
              onClick={onMarkFinished}
              disabled={markFinishedDisabled}
              className="rounded-md border border-[#753991] px-3 py-2 text-sm font-medium text-[#753991] hover:bg-[#753991]/10 disabled:opacity-50"
            >
              Mark as finished
            </button>
          )}
          {onDownload && (
            <button
              type="button"
              onClick={onDownload}
              disabled={downloadDisabled}
              className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              Download PDF
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
