"use client";

import React, { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, profile, isAdmin, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/");
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-zinc-400">
        Laden...
      </div>
    );
  }

  const navItems = [
    { label: "Overzicht", href: "/dashboard" },
    { label: "Ledenlijst", href: "/dashboard/leden" },
    { label: "Mijn Profiel & Keurmerken", href: "/dashboard/profiel" },
    { label: "Documenten", href: "/dashboard/documenten" },
    { label: "Prikbord & Berichten", href: "/dashboard/community" },
  ];

  const adminNavItems = [
    { label: "Statistieken", href: "/dashboard/admin/statistieken" },
    { label: "Controlewachtrij", href: "/dashboard/admin/validatie" },
    { label: "Leden & Uitnodigingen", href: "/dashboard/admin/leden" },
    { label: "Audit-logboek", href: "/dashboard/admin/logs" },
  ];

  return (
    <div className="flex min-h-screen bg-zinc-950 text-zinc-100">
      {/* Zijbalk */}
      <aside className="w-64 border-r border-zinc-800 bg-zinc-900/40 p-5 flex flex-col justify-between">
        <div className="space-y-6">
          <div className="flex items-center gap-3 px-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-800 font-bold text-white">
              CP
            </div>
            <div>
              <div className="text-sm font-semibold tracking-wide">Client Portal</div>
              <div className="text-xs text-zinc-500">Besloten platform</div>
            </div>
          </div>

          {/* Standaard navigatie */}
          <nav className="space-y-1">
            <div className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Menu
            </div>
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center rounded-lg px-3 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-zinc-800 text-white"
                      : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Alleen zichtbaar voor Admins */}
          {isAdmin && (
            <nav className="space-y-1 pt-4 border-t border-zinc-800/60">
              <div className="flex items-center justify-between px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-amber-500/80">
                <span>Beheerpaneel</span>
                <span className="rounded bg-amber-500/20 px-1 py-0.2 text-[10px] text-amber-300">
                  Admin
                </span>
              </div>
              {adminNavItems.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center rounded-lg px-3 py-2 text-sm font-medium transition ${
                      active
                        ? "bg-amber-500/10 text-amber-300 border border-amber-500/20"
                        : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          )}
        </div>

        {/* Gebruikersprofiel onderaan */}
        <div className="border-t border-zinc-800 pt-4">
          <div className="flex items-center justify-between px-2">
            <div className="overflow-hidden">
              <div className="truncate text-sm font-medium text-white">
                {profile?.name || "Gebruiker"}
              </div>
              <div className="truncate text-xs text-zinc-400">{user.email}</div>
            </div>
            <span
              className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                isAdmin
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                  : "bg-zinc-800 text-zinc-300"
              }`}
            >
              {profile?.role || "Lid"}
            </span>
          </div>
          <button
            onClick={() => signOut(auth)}
            className="mt-3 w-full rounded-lg bg-zinc-900 border border-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
          >
            Uitloggen
          </button>
        </div>
      </aside>

      {/* Hoofdcontent */}
      <main className="flex-1 p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}