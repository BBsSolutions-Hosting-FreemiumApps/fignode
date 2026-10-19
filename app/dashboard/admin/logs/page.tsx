"use client";

import React, { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  orderBy,
  query,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";

interface AuditLog {
  id: string;
  action: string;
  actorName: string;
  targetDocumentId: string;
  targetUserId: string;
  details: unknown;
  timestamp: Timestamp | null;
}

function formatDate(timestamp: Timestamp | null) {
  if (!timestamp) return "Onbekend";
  return timestamp.toDate().toLocaleString("nl-NL", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatAction(action: string) {
  if (action === "document_approved") return "Document goedgekeurd";
  if (action === "document_rejected") return "Document afgekeurd";
  if (action === "user_invited") return "Gebruiker uitgenodigd";
  if (action === "user_blocked") return "Gebruiker geblokkeerd";
  if (action === "user_activated") return "Gebruiker geactiveerd";
  return action || "Onbekende actie";
}

function formatDetails(details: unknown) {
  if (typeof details === "string") return details;
  if (typeof details !== "object" || details === null) return "Geen aanvullende details";

  const values = details as Record<string, unknown>;
  const title = typeof values.documentTitle === "string" ? values.documentTitle : null;
  const type = typeof values.documentType === "string" ? values.documentType : null;
  const name = typeof values.name === "string" ? values.name : null;
  const email = typeof values.email === "string" ? values.email : null;
  return [title, type].filter(Boolean).join(" · ") ||
    [name, email].filter(Boolean).join(" · ") ||
    "Geen aanvullende details";
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Er is een onbekende fout opgetreden.";
}

export default function AdminLogsPage() {
  const { isAdmin, loading: authLoading } = useAuth();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!isAdmin) {
      setLoadingLogs(false);
      return;
    }

    let active = true;

    async function loadLogs() {
      setLoadError(null);
      try {
        const snapshot = await getDocs(
          query(collection(db, "audit_logs"), orderBy("timestamp", "desc"))
        );
        if (!active) return;

        setLogs(
          snapshot.docs.map((item) => {
            const data = item.data();
            return {
              id: item.id,
              action: typeof data.action === "string" ? data.action : "",
              actorName: typeof data.actorName === "string" ? data.actorName : "Onbekend",
              targetDocumentId:
                typeof data.targetDocumentId === "string" ? data.targetDocumentId : "",
              targetUserId: typeof data.targetUserId === "string" ? data.targetUserId : "",
              details: data.details,
              timestamp: data.timestamp instanceof Timestamp ? data.timestamp : null,
            };
          })
        );
      } catch (error) {
        console.error("Fout bij ophalen audit-logs:", error);
        if (active) setLoadError(`Kon het audit-log niet laden: ${errorMessage(error)}`);
      } finally {
        if (active) setLoadingLogs(false);
      }
    }

    void loadLogs();
    return () => {
      active = false;
    };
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
        <h1 className="text-2xl font-bold tracking-tight text-white">Audit-logboek</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Overzicht van goedgekeurde en afgekeurde documenten.
        </p>
      </header>

      {loadingLogs ? (
        <p className="text-sm text-zinc-400">Audit-logs laden...</p>
      ) : loadError ? (
        <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
          {loadError}
        </div>
      ) : logs.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 text-sm text-zinc-400">
          Er zijn nog geen audit-logs.
        </div>
      ) : (
        <div className="space-y-3">
          {logs.map((log) => (
            <article
              key={log.id}
              className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    {formatAction(log.action)}
                  </h2>
                  <p className="mt-1 text-xs text-zinc-400">
                    Door {log.actorName} · {formatDate(log.timestamp)}
                  </p>
                </div>
                <p className="text-sm text-zinc-300">{formatDetails(log.details)}</p>
              </div>
              <dl className="grid gap-2 border-t border-zinc-800 pt-3 text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-zinc-500">Document-ID</dt>
                  <dd className="mt-0.5 break-all text-zinc-300">
                    {log.targetDocumentId || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-zinc-500">Lid-ID</dt>
                  <dd className="mt-0.5 break-all text-zinc-300">
                    {log.targetUserId || "Onbekend"}
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
