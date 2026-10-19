"use client";

import React from "react";
import { useAuth } from "@/context/AuthContext";
import { AdminStats } from "@/components/dashboard/admin-stats";

export default function DashboardOverview() {
  const { profile, isAdmin } = useAuth();

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Overzicht
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Welkom op het platform, {profile?.name || "Lid"}.
        </p>
      </div>

      {/* Quick stats grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
          <div className="text-xs font-medium text-zinc-400">Mijn Keurmerken</div>
          <div className="mt-2 text-2xl font-bold text-white">0</div>
          <p className="mt-1 text-xs text-zinc-500">Nog geen certificaten ingediend</p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
          <div className="text-xs font-medium text-zinc-400">Prikbord Berichten</div>
          <div className="mt-2 text-2xl font-bold text-white">3</div>
          <p className="mt-1 text-xs text-emerald-400">1 nieuw bericht vandaag</p>
        </div>

        {isAdmin ? (
          <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-5">
            <div className="text-xs font-medium text-amber-300">Controlewachtrij (Admin)</div>
            <div className="mt-2 text-2xl font-bold text-amber-200">0</div>
            <p className="mt-1 text-xs text-amber-400/80">Geen documenten ter beoordeling</p>
          </div>
        ) : (
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
            <div className="text-xs font-medium text-zinc-400">Accountstatus</div>
            <div className="mt-2 text-2xl font-bold text-emerald-400 capitalize">
              {profile?.status || "Actief"}
            </div>
            <p className="mt-1 text-xs text-zinc-500">Volledig geverifieerd lid</p>
          </div>
        )}
      </div>

      {isAdmin && <AdminStats />}

      {/* Module placeholder blok */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/20 p-6">
        <h2 className="text-base font-semibold text-white">Recente platformactiviteit</h2>
        <div className="mt-4 border-t border-zinc-800/80 pt-4 text-sm text-zinc-400">
          Geen recente gebeurtenissen gevonden in het logboek.
        </div>
      </div>
    </div>
  );
}