import type { Metadata } from "next";
import Link from "next/link";
import { auth, signOut } from "@/auth";
import "./globals.css";

export const metadata: Metadata = { title: "Zelo", description: "Manutenções em dia" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-stone-50 text-stone-900 antialiased">
        <header className="border-b border-stone-200 bg-white">
          <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
            <Link href="/" className="text-lg font-semibold">
              Zelo
            </Link>
            {session && (
              <nav className="flex items-center gap-4 text-sm">
                <Link href="/categorias" className="text-stone-600 hover:text-stone-900">
                  Categorias
                </Link>
                <Link href="/nova" className="rounded-md bg-emerald-600 px-3 py-1.5 font-medium text-white">
                  + Nova
                </Link>
                <form
                  action={async () => {
                    "use server";
                    await signOut({ redirectTo: "/login" });
                  }}
                >
                  <button className="text-stone-500 hover:text-stone-900">Sair</button>
                </form>
              </nav>
            )}
          </div>
        </header>
        <main className="mx-auto max-w-2xl px-4 py-6">{children}</main>
        <footer className="mx-auto max-w-2xl px-4 pb-8 text-center text-xs text-stone-400">
          <Link href="/privacidade" className="hover:text-stone-600">
            Privacidade
          </Link>
        </footer>
      </body>
    </html>
  );
}
