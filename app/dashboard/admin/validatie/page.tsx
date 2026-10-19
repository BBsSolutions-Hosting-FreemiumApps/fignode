"use client";

import React, { useEffect, useState } from "react";
import {
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";

interface PendingDocument {
  id: string;
  userId: string;
  title: string;
  type: string;
  expiryDate: string;
  fileUrl: string;
}

function formatDate(value: string) {
  if (!value) return "Geen vervaldatum";

  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("nl-NL", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Er is een onbekende fout opgetreden.";
}

export default function ValidatiePage() {
  const { user, profile, isAdmin, loading: authLoading } = useAuth();
  const [documents, setDocuments] = useState<PendingDocument[]>([]);
  const [loadingDocuments, setLoadingDocuments] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!isAdmin) {
      setLoadingDocuments(false);
      return;
    }

    let active = true;

    async function loadPendingDocuments() {
      setLoadError(null);
      try {
        const snapshot = await getDocs(
          query(collection(db, "documents"), where("status", "==", "pending"))
        );
        if (!active) return;

        setDocuments(
          snapshot.docs.map((item) => {
            const data = item.data();
            return {
              id: item.id,
              userId: typeof data.userId === "string" ? data.userId : "",
              title: typeof data.title === "string" ? data.title : "Zonder titel",
              type: typeof data.type === "string" ? data.type : "Overig",
              expiryDate: typeof data.expiryDate === "string" ? data.expiryDate : "",
              fileUrl: typeof data.fileUrl === "string" ? data.fileUrl : "",
            };
          })
        );
      } catch (error) {
        console.error("Fout bij ophalen validatiewachtrij:", error);
        if (active) setLoadError(`Kon de validatiewachtrij niet laden: ${errorMessage(error)}`);
      } finally {
        if (active) setLoadingDocuments(false);
      }
    }

    void loadPendingDocuments();
    return () => {
      active = false;
    };
  }, [authLoading, isAdmin]);

  async function updateStatus(document: PendingDocument, status: "approved" | "rejected") {
    setActionError(null);
    if (!user) {
      setActionError("Je moet zijn ingelogd om documenten te beoordelen.");
      return;
    }
    if (!document.userId) {
      setActionError("Dit document heeft geen gekoppeld lid en kan daarom niet worden beoordeeld.");
      return;
    }

    setUpdatingId(document.id);
    try {
      const batch = writeBatch(db);
      const auditLog = doc(collection(db, "audit_logs"));
      batch.update(doc(db, "documents", document.id), { status });
      batch.set(auditLog, {
        action: `document_${status}`,
        actorId: user.uid,
        actorName: profile?.name || user.displayName || user.email || "Onbekende beheerder",
        targetDocumentId: document.id,
        targetUserId: document.userId,
        details: {
          documentTitle: document.title,
          documentType: document.type,
          status,
        },
        timestamp: serverTimestamp(),
      });
      await batch.commit();
      setDocuments((current) => current.filter((item) => item.id !== document.id));
    } catch (error) {
      console.error("Fout bij bijwerken documentstatus en audit-log:", error);
      setActionError(`Kon de documentstatus en het audit-log niet bijwerken: ${errorMessage(error)}`);
    } finally {
      setUpdatingId(null);
    }
  }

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
        <h1 className="text-2xl font-bold tracking-tight text-white">Documentvalidatie</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Beoordeel de documenten die ter keuring zijn ingediend.
        </p>
      </header>

      {actionError && (
        <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
          {actionError}
        </div>
      )}

      {loadingDocuments ? (
        <p className="text-sm text-zinc-400">Documenten laden...</p>
      ) : loadError ? (
        <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
          {loadError}
        </div>
      ) : documents.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 text-sm text-zinc-400">
          Er staan geen documenten ter keuring.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {documents.map((document) => (
            <article
              key={document.id}
              className="flex flex-col justify-between gap-5 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5"
            >
              <div className="space-y-3">
                <h2 className="break-words text-base font-semibold text-white">
                  {document.title}
                </h2>
                <p className="text-sm text-zinc-400">
                  Type: <span className="text-zinc-200">{document.type}</span>
                </p>
                <p className="text-sm text-zinc-400">
                  Vervaldatum:{" "}
                  <span className="text-zinc-200">{formatDate(document.expiryDate)}</span>
                </p>
                {document.fileUrl ? (
                  <a
                    href={document.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-sm font-medium text-sky-400 hover:text-sky-300 hover:underline"
                  >
                    Bekijk document
                  </a>
                ) : (
                  <p className="text-sm text-zinc-500">Geen documentbestand beschikbaar.</p>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={updatingId !== null}
                  onClick={() => void updateStatus(document, "approved")}
                  className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-300 transition hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {updatingId === document.id ? "Bijwerken..." : "Goedkeuren"}
                </button>
                <button
                  type="button"
                  disabled={updatingId !== null}
                  onClick={() => void updateStatus(document, "rejected")}
                  className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm font-medium text-red-300 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {updatingId === document.id ? "Bijwerken..." : "Afkeuren"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
