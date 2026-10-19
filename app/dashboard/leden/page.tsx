"use client";

import React, { useEffect, useMemo, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";

interface Member {
  id: string;
  name: string;
  email: string;
  role: "admin" | "lid";
  functie: string;
  organisatie: string;
  telefoon: string;
  expertise: string;
  specialismen: string[];
}

export default function LedenPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);

  useEffect(() => {
    async function loadMembers() {
      try {
        const snap = await getDocs(collection(db, "users"));
        setMembers(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              name: data.name || "",
              email: data.email || "",
              role: data.role === "admin" ? "admin" : "lid",
              functie: data.functie || "",
              organisatie: data.organisatie || "",
              telefoon: data.telefoon || "",
              expertise: data.expertise || "",
              specialismen: Array.isArray(data.specialismen) ? data.specialismen : [],
            } as Member;
          })
        );
      } catch (err) {
        console.error("Fout bij ophalen leden:", err);
        setError("Kon de ledenlijst niet laden.");
      } finally {
        setLoading(false);
      }
    }
    loadMembers();
  }, []);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    members.forEach((m) => m.specialismen.forEach((t) => set.add(t)));
    return Array.from(set).sort((a, b) => a.localeCompare(b, "nl"));
  }, [members]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      if (activeTag && !m.specialismen.includes(activeTag)) return false;
      if (!q) return true;
      return [m.name, m.functie, m.organisatie, m.expertise, ...m.specialismen].some((v) =>
        v.toLowerCase().includes(q)
      );
    });
  }, [members, search, activeTag]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Ledenlijst</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Zoek leden op naam, functie, organisatie, expertise of specialisme.
        </p>
      </div>

      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Zoeken..."
        className="w-full rounded-lg border border-zinc-800 bg-zinc-900/50 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-zinc-600 focus:outline-none"
      />

      {allTags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {allTags.map((tag) => {
            const active = activeTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setActiveTag(active ? null : tag)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "border-white bg-white text-zinc-900"
                    : "border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:border-zinc-600 hover:text-white"
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      )}

      {loading ? (
        <div className="text-sm text-zinc-400">Leden laden...</div>
      ) : error ? (
        <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-sm text-zinc-400">Geen leden gevonden.</div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((m) => (
            <div
              key={m.id}
              className="flex flex-col gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="truncate text-base font-semibold text-white">
                    {m.name || "Naamloos"}
                  </h2>
                  {(m.functie || m.organisatie) && (
                    <p className="text-sm text-zinc-400">
                      {[m.functie, m.organisatie].filter(Boolean).join(" · ")}
                    </p>
                  )}
                </div>
                <span
                  className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                    m.role === "admin"
                      ? "border-amber-500/20 bg-amber-500/10 text-amber-400"
                      : "border-zinc-700 bg-zinc-800 text-zinc-400"
                  }`}
                >
                  {m.role}
                </span>
              </div>

              {m.expertise && (
                <p className="line-clamp-3 text-sm text-zinc-400">{m.expertise}</p>
              )}

              {m.specialismen.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {m.specialismen.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-zinc-800 bg-zinc-800/60 px-2.5 py-0.5 text-xs text-zinc-400"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-auto space-y-1 border-t border-zinc-800 pt-3 text-sm">
                {m.email && (
                  <a
                    href={`mailto:${m.email}`}
                    className="block truncate text-zinc-400 hover:text-white"
                  >
                    {m.email}
                  </a>
                )}
                {m.telefoon && (
                  <a href={`tel:${m.telefoon}`} className="block text-zinc-400 hover:text-white">
                    {m.telefoon}
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
