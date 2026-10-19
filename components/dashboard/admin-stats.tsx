"use client";

import React, { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";

type StatKey =
  | "totalUsers"
  | "activeUsers"
  | "blockedUsers"
  | "invitedUsers"
  | "pendingDocuments"
  | "approvedDocuments"
  | "rejectedDocuments"
  | "auditLogs";

interface StatDefinition {
  key: StatKey;
  label: string;
  accent: string;
  collectionName: "users" | "documents" | "audit_logs";
  status?: string;
}

const GROUPS: { title: string; stats: StatDefinition[] }[] = [
  {
    title: "Leden",
    stats: [
      { key: "totalUsers", label: "Totaal gebruikers", accent: "text-white", collectionName: "users" },
      { key: "activeUsers", label: "Actieve gebruikers", accent: "text-emerald-400", collectionName: "users", status: "active" },
      { key: "blockedUsers", label: "Geblokkeerde gebruikers", accent: "text-red-400", collectionName: "users", status: "blocked" },
      { key: "invitedUsers", label: "Uitgenodigde gebruikers", accent: "text-sky-400", collectionName: "users", status: "invited" },
    ],
  },
  {
    title: "Documenten",
    stats: [
      { key: "pendingDocuments", label: "Ter validatie", accent: "text-amber-300", collectionName: "documents", status: "pending" },
      { key: "approvedDocuments", label: "Goedgekeurd", accent: "text-emerald-400", collectionName: "documents", status: "approved" },
      { key: "rejectedDocuments", label: "Afgekeurd", accent: "text-red-400", collectionName: "documents", status: "rejected" },
    ],
  },
  {
    title: "Audit",
    stats: [
      { key: "auditLogs", label: "Audit-logboekitems", accent: "text-white", collectionName: "audit_logs" },
    ],
  },
];

const ALL_STATS = GROUPS.flatMap((group) => group.stats);

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Er is een onbekende fout opgetreden.";
}

export function AdminStats() {
  const [counts, setCounts] = useState<Partial<Record<StatKey, number>>>({});
  const [errors, setErrors] = useState<Partial<Record<StatKey, string>>>({});

  useEffect(() => {
    const unsubscribers = ALL_STATS.map((stat) => {
      const base = collection(db, stat.collectionName);
      const source = stat.status ? query(base, where("status", "==", stat.status)) : query(base);

      return onSnapshot(
        source,
        (snapshot) => {
          setErrors((current) => {
            if (!(stat.key in current)) return current;
            const { [stat.key]: _removed, ...rest } = current;
            return rest;
          });
          setCounts((current) => ({ ...current, [stat.key]: snapshot.size }));
        },
        (error) => {
          console.error(`Fout bij ophalen statistiek ${stat.key}:`, error);
          setErrors((current) => ({ ...current, [stat.key]: errorMessage(error) }));
        }
      );
    });

    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  }, []);

  return (
    <section className="space-y-6">
      {GROUPS.map((group) => (
        <div key={group.title} className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-amber-500/80">
            {group.title}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {group.stats.map((stat) => {
              const value = counts[stat.key];
              const error = errors[stat.key];
              return (
                <div
                  key={stat.key}
                  className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5"
                >
                  <div className="text-xs font-medium text-zinc-400">{stat.label}</div>
                  {error ? (
                    <p className="mt-2 text-xs text-red-400">Laden mislukt: {error}</p>
                  ) : value === undefined ? (
                    <div className="mt-2 h-8 w-12 animate-pulse rounded bg-zinc-800" aria-label="Laden" />
                  ) : (
                    <div className={`mt-2 text-2xl font-bold ${stat.accent}`}>{value}</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
}
