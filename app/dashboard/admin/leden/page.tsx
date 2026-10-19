"use client";

import React, { FormEvent, useEffect, useMemo, useState } from "react";
import {
  addDoc,
  collection,
  doc,
  getDocs,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";

type MemberRole = "admin" | "lid";
type MemberStatus = "active" | "blocked" | "invited";
type StatusFilter = "all" | MemberStatus;

interface Member {
  id: string;
  name: string;
  email: string;
  organisatie: string;
  role: MemberRole;
  status: string;
}

const FILTERS: { label: string; value: StatusFilter }[] = [
  { label: "Alle", value: "all" },
  { label: "Actief", value: "active" },
  { label: "Geblokkeerd", value: "blocked" },
  { label: "Uitgenodigd", value: "invited" },
];

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Er is een onbekende fout opgetreden.";
}

function statusLabel(status: string) {
  if (status === "active") return "Actief";
  if (status === "blocked") return "Geblokkeerd";
  if (status === "invited") return "Uitgenodigd";
  return status || "Onbekend";
}

export default function AdminLedenPage() {
  const { user, profile, isAdmin, loading: authLoading } = useAuth();
  const [members, setMembers] = useState<Member[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<MemberRole>("lid");
  const [inviting, setInviting] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!isAdmin) {
      setLoadingMembers(false);
      return;
    }

    let active = true;

    async function loadMembers() {
      setLoadError(null);
      try {
        const snapshot = await getDocs(collection(db, "users"));
        if (!active) return;

        setMembers(
          snapshot.docs.map((item) => {
            const data = item.data();
            return {
              id: item.id,
              name: typeof data.name === "string" ? data.name : "",
              email: typeof data.email === "string" ? data.email : "",
              organisatie: typeof data.organisatie === "string" ? data.organisatie : "",
              role: data.role === "admin" ? "admin" : "lid",
              status: typeof data.status === "string" ? data.status : "unknown",
            };
          })
        );
      } catch (error) {
        console.error("Fout bij ophalen gebruikersbeheer:", error);
        if (active) setLoadError(`Kon de gebruikerslijst niet laden: ${errorMessage(error)}`);
      } finally {
        if (active) setLoadingMembers(false);
      }
    }

    void loadMembers();
    return () => {
      active = false;
    };
  }, [authLoading, isAdmin]);

  const filteredMembers = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("nl");
    return members.filter((member) => {
      if (filter !== "all" && member.status !== filter) return false;
      if (!query) return true;
      return [member.name, member.email, member.organisatie].some((value) =>
        value.toLocaleLowerCase("nl").includes(query)
      );
    });
  }, [filter, members, search]);

  async function handleInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) {
      setActionError("Je moet zijn ingelogd om een uitnodiging aan te maken.");
      return;
    }

    setInviting(true);
    setActionError(null);
    const email = inviteEmail.trim();
    try {
      const invited = await addDoc(collection(db, "users"), {
        email,
        role: inviteRole,
        status: "invited",
        createdAt: serverTimestamp(),
      });
      setMembers((current) => [
        {
          id: invited.id,
          name: "",
          email,
          organisatie: "",
          role: inviteRole,
          status: "invited",
        },
        ...current,
      ]);
      setInviteEmail("");
      setInviteRole("lid");
      setInviteOpen(false);

      try {
        await addDoc(collection(db, "audit_logs"), {
          action: "user_invited",
          actorId: user.uid,
          actorName: profile?.name || user.displayName || user.email || "Onbekende beheerder",
          targetDocumentId: "",
          targetUserId: invited.id,
          details: { email, role: inviteRole, status: "invited" },
          timestamp: serverTimestamp(),
        });
      } catch (error) {
        console.error("Fout bij opslaan audit-log voor uitnodiging:", error);
        setActionError(
          `De uitnodiging is aangemaakt, maar het audit-log kon niet worden opgeslagen: ${errorMessage(error)}`
        );
      }
    } catch (error) {
      console.error("Fout bij uitnodigen gebruiker:", error);
      setActionError(`Kon de uitnodiging niet aanmaken: ${errorMessage(error)}`);
    } finally {
      setInviting(false);
    }
  }

  async function changeStatus(member: Member, status: "active" | "blocked") {
    if (!user) {
      setActionError("Je moet zijn ingelogd om de status te wijzigen.");
      return;
    }

    setUpdatingId(member.id);
    setActionError(null);
    try {
      await updateDoc(doc(db, "users", member.id), { status });
      setMembers((current) =>
        current.map((item) => (item.id === member.id ? { ...item, status } : item))
      );

      try {
        await addDoc(collection(db, "audit_logs"), {
          action: status === "blocked" ? "user_blocked" : "user_activated",
          actorId: user.uid,
          actorName: profile?.name || user.displayName || user.email || "Onbekende beheerder",
          targetDocumentId: "",
          targetUserId: member.id,
          details: {
            email: member.email,
            name: member.name,
            previousStatus: member.status,
            status,
          },
          timestamp: serverTimestamp(),
        });
      } catch (error) {
        console.error("Fout bij opslaan audit-log voor statuswijziging:", error);
        setActionError(
          `De status is gewijzigd, maar het audit-log kon niet worden opgeslagen: ${errorMessage(error)}`
        );
      }
    } catch (error) {
      console.error("Fout bij wijzigen gebruikersstatus:", error);
      setActionError(`Kon de gebruikersstatus niet wijzigen: ${errorMessage(error)}`);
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

  const inputClass =
    "w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-zinc-600 focus:outline-none";

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Admin Ledenbeheer</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Beheer leden, toegangsstatus en uitnodigingen.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setActionError(null);
            setInviteOpen(true);
          }}
          className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-200"
        >
          Gebruiker uitnodigen
        </button>
      </header>

      {actionError && (
        <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
          {actionError}
        </div>
      )}

      <div className="space-y-4">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Zoeken op naam, e-mail of organisatie..."
          aria-label="Zoeken op naam, e-mail of organisatie"
          className={inputClass}
        />

        <div className="flex flex-wrap gap-2">
          {FILTERS.map((option) => {
            const selected = filter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setFilter(option.value)}
                aria-pressed={selected}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  selected
                    ? "border-white bg-white text-zinc-900"
                    : "border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:border-zinc-600 hover:text-white"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {loadingMembers ? (
        <p className="text-sm text-zinc-400">Gebruikers laden...</p>
      ) : loadError ? (
        <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
          {loadError}
        </div>
      ) : filteredMembers.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 text-sm text-zinc-400">
          Geen gebruikers gevonden.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-900/40">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-zinc-800 text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-3 font-medium">Naam</th>
                <th className="px-4 py-3 font-medium">E-mail</th>
                <th className="px-4 py-3 font-medium">Organisatie</th>
                <th className="px-4 py-3 font-medium">Rol</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Actie</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80">
              {filteredMembers.map((member) => (
                <tr key={member.id} className="text-zinc-300">
                  <td className="px-4 py-3 font-medium text-white">{member.name || "—"}</td>
                  <td className="px-4 py-3">{member.email || "—"}</td>
                  <td className="px-4 py-3">{member.organisatie || "—"}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                        member.role === "admin"
                          ? "border-amber-500/20 bg-amber-500/10 text-amber-400"
                          : "border-zinc-700 bg-zinc-800 text-zinc-300"
                      }`}
                    >
                      {member.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">{statusLabel(member.status)}</td>
                  <td className="px-4 py-3">
                    {member.status === "blocked" ? (
                      <button
                        type="button"
                        disabled={updatingId !== null}
                        onClick={() => void changeStatus(member, "active")}
                        className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {updatingId === member.id ? "Bijwerken..." : "Activeren"}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={updatingId !== null}
                        onClick={() => void changeStatus(member, "blocked")}
                        className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-300 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {updatingId === member.id ? "Bijwerken..." : "Blokkeren"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {inviteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !inviting) setInviteOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="invite-title"
            className="w-full max-w-md space-y-5 rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl"
          >
            <div>
              <h2 id="invite-title" className="text-lg font-semibold text-white">
                Gebruiker uitnodigen
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                Maak een uitnodiging aan voor een nieuw lid of beheerder.
              </p>
            </div>

            <form onSubmit={handleInvite} className="space-y-4">
              <div>
                <label htmlFor="invite-email" className="mb-1 block text-xs font-medium text-zinc-300">
                  E-mail
                </label>
                <input
                  id="invite-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={inviteEmail}
                  onChange={(event) => setInviteEmail(event.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="invite-role" className="mb-1 block text-xs font-medium text-zinc-300">
                  Rol
                </label>
                <select
                  id="invite-role"
                  value={inviteRole}
                  onChange={(event) =>
                    setInviteRole(event.target.value === "admin" ? "admin" : "lid")
                  }
                  className={inputClass}
                >
                  <option value="lid">Lid</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 border-t border-zinc-800 pt-4">
                <button
                  type="button"
                  disabled={inviting}
                  onClick={() => setInviteOpen(false)}
                  className="rounded-lg border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-300 transition hover:bg-zinc-900 disabled:opacity-50"
                >
                  Annuleren
                </button>
                <button
                  type="submit"
                  disabled={inviting}
                  className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {inviting ? "Uitnodigen..." : "Uitnodigen"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
