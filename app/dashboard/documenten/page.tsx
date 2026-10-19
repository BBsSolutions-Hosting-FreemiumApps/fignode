"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  addDoc,
  collection,
  getDocs,
  query,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { db, storage } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";

const DOCUMENT_TYPES = ["Diploma", "Keurmerk", "ID-bewijs", "Overig"] as const;

interface DocumentItem {
  id: string;
  title: string;
  type: string;
  expiryDate: string;
  fileUrl: string;
  status: string;
  createdAtMs: number;
}

function formatDate(value: string) {
  if (!value) return "Geen vervaldatum";
  const date = new Date(value);
  if (isNaN(date.getTime())) return value;
  return date.toLocaleDateString("nl-NL", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function StatusBadge({ status }: { status: string }) {
  if (status === "approved") {
    return (
      <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
        Goedgekeurd
      </span>
    );
  }
  if (status === "pending") {
    return (
      <span className="rounded-full border border-orange-500/20 bg-orange-500/10 px-2.5 py-0.5 text-xs font-medium text-orange-400">
        Ter keuring
      </span>
    );
  }
  return (
    <span className="rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-0.5 text-xs font-medium text-zinc-300">
      {status}
    </span>
  );
}

export default function DocumentenPage() {
  const { user } = useAuth();

  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [type, setType] = useState<string>(DOCUMENT_TYPES[0]);
  const [expiryDate, setExpiryDate] = useState("");

  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [listError, setListError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadDocuments = useCallback(async () => {
    if (!user) return;
    setListError(null);
    try {
      const snap = await getDocs(
        query(collection(db, "documents"), where("userId", "==", user.uid))
      );
      const items: DocumentItem[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: data.title || "Zonder titel",
          type: data.type || "Overig",
          expiryDate: data.expiryDate || "",
          fileUrl: data.fileUrl || "",
          status: data.status || "pending",
          createdAtMs: data.createdAt?.toMillis?.() ?? 0,
        };
      });
      items.sort((a, b) => b.createdAtMs - a.createdAtMs);
      setDocuments(items);
    } catch (err: any) {
      setListError("Documenten ophalen mislukt: " + err.message);
    } finally {
      setLoadingDocs(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadDocuments();
    } else {
      setLoadingDocs(false);
    }
  }, [user, loadDocuments]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!file) {
      setError("Kies eerst een bestand om te uploaden.");
      return;
    }

    setUploading(true);
    setError(null);
    setSuccess(false);

    try {
      const storageRef = ref(storage, `documents/${user.uid}/${file.name}`);
      await uploadBytes(storageRef, file);
      const fileUrl = await getDownloadURL(storageRef);

      await addDoc(collection(db, "documents"), {
        userId: user.uid,
        title: title.trim(),
        type,
        expiryDate,
        fileUrl,
        status: "pending",
        createdAt: serverTimestamp(),
      });

      setFile(null);
      setTitle("");
      setType(DOCUMENT_TYPES[0]);
      setExpiryDate("");
      if (fileInputRef.current) fileInputRef.current.value = "";

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3500);
      await loadDocuments();
    } catch (err: any) {
      setError("Uploaden mislukt: " + err.message);
    } finally {
      setUploading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-zinc-500 focus:outline-none disabled:opacity-50";

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Documenten & Keurmerken</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Upload je diploma&apos;s, keurmerken en andere bewijsstukken ter keuring.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 space-y-4"
      >
        <h2 className="text-base font-semibold text-white">Nieuw document uploaden</h2>

        {uploading && (
          <div className="rounded-lg border border-zinc-700 bg-zinc-800/60 p-3 text-sm text-zinc-300">
            Bezig met uploaden...
          </div>
        )}

        {success && (
          <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm font-medium text-emerald-400">
            Document succesvol geüpload en ter keuring aangeboden!
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-zinc-300">Bestand</label>
            <input
              ref={fileInputRef}
              type="file"
              required
              disabled={uploading}
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className={`${inputClass} file:mr-3 file:rounded-md file:border-0 file:bg-zinc-800 file:px-3 file:py-1 file:text-xs file:text-white`}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-300">Titel</label>
            <input
              type="text"
              required
              disabled={uploading}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Bijv. ISO 9001 certificaat"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-300">Document type</label>
            <select
              value={type}
              disabled={uploading}
              onChange={(e) => setType(e.target.value)}
              className={inputClass}
            >
              {DOCUMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-300">Vervaldatum</label>
            <input
              type="date"
              disabled={uploading}
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={uploading || !user}
            className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {uploading ? "Bezig met uploaden..." : "Uploaden"}
          </button>
        </div>
      </form>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-white">Mijn documenten</h2>

        {listError && (
          <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
            {listError}
          </div>
        )}

        {loadingDocs ? (
          <div className="text-sm text-zinc-400">Documenten laden...</div>
        ) : documents.length === 0 ? (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 text-sm text-zinc-400">
            Je hebt nog geen documenten geüpload.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <a
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="break-words text-sm font-semibold text-white hover:underline"
                    >
                      {doc.title}
                    </a>
                    <StatusBadge status={doc.status} />
                  </div>
                  <p className="text-xs text-zinc-400">
                    Type: <span className="text-zinc-200">{doc.type}</span>
                  </p>
                  <p className="text-xs text-zinc-400">
                    Vervaldatum:{" "}
                    <span className="text-zinc-200">{formatDate(doc.expiryDate)}</span>
                  </p>
                </div>
                <a
                  href={doc.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-fit rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800"
                >
                  Document openen
                </a>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
