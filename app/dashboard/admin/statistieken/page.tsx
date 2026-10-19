"use client";

import React, { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";

type StatKey =
  | "totalUsers"
  | "activeUsers"
  | "blockedUsers"
  | "pendingDocuments"
  | "approvedDocuments"
  | "rejectedDocuments";

const STATS: { key: StatKey; label: string; accent: string }[] = [
  { key: "totalUsers", label: "Totaal gebruikers", accent: "text-white" },
  { key: "activeUsers", label: "Actieve gebruikers", accent: "text-emerald-400" },
  { key: "blockedUsers", label: "Geblokkeerde gebruikers", accent: "text-red-400" },
  { key: "pendingDocuments", label: "Documenten in afwachting", accent: "text-amber-300" },
  { key: "approvedDocuments", label: "Goedgekeurde documenten", accent: "text-emerald-400" },
  { key: "rejectedDocuments", label: "Afgekeurde documenten", accent: "text-red-400" },
];

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Er is een onbekende fout opgetreden.";
}

export default function AdminStatistiekenPage() {
  const { isAdmin, loading: authLoading } = useAuth();
  const [counts, setCounts] = useState<Partial<Record<StatKey, number>>>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading || !isAdmin) return;

    const sources = [
      { key: "totalUsers", source: query(collection(db, "users")) },
      { key: "activeUsers", source: query(collection(db, "users"), where("status", "==", "active")) },
      { key: "blockedUsers", source: query(collection(db, "users"), where("status", "==", "blocked")) },
      { key: "pendingDocuments", source: query(collection(db, "documents"), where("status", "==", "pending")) },
      { key: "approvedDocuments", source: query(collection(db, "documents"), where("status", "==", "approved")) },
      { key: "rejectedDocuments", source: query(collection(db, "documents"), where("status", "==", "rejected")) },
    ] satisfies { key: StatKey; source: ReturnType<typeof query> }[];

    const unsubscribers = sources.map(({ key, source }) =>
      onSnapshot(
        source,
        (snapshot) => {
          setError(null);
          setCounts((current) => ({ ...current, [key]: snapshot.size }));
        },
        (err) => {
          console.error("Fout bij ophalen statistieken:", err);
          setError(`Kon de statistieken niet laden: ${errorMessage(err)}`);
        }
      )
    );

    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  }, [authLoading, isAdmin]);

  if (authLoading) {
    return <p className="text-sm text-zinc-400">Toegang controleren...</p>;
  }

  if (!isAdmin) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-sm font-medium text-red-400">
        Toegang geweigerd
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-white">Statistieken</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Live overzicht van gebruikers en documentvalidaties.
        </p>
      </header>

      {error && (
        <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {STATS.map((stat) => {
          const value = counts[stat.key];
          return (
            <div
              key={stat.key}
              className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5"
            >
              <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                {stat.label}
              </div>
              <div className={`mt-2 text-3xl font-bold ${stat.accent}`}>
                {value === undefined ? <span className="text-zinc-600">...</span> : value}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
