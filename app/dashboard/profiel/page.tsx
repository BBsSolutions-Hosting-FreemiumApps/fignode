"use client";

import React, { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";

export default function ProfilePage() {
  const { user } = useAuth();

  const [name, setName] = useState("");
  const [functie, setFunctie] = useState("");
  const [organisatie, setOrganisatie] = useState("");
  const [telefoon, setTelefoon] = useState("");
  const [expertise, setExpertise] = useState("");
  const [specialismen, setSpecialismen] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");

  const [loadingData, setLoadingData] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Laad bestaande profielgegevens op
  useEffect(() => {
    async function loadProfile() {
      if (!user) return;
      try {
        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setName(data.name || "");
          setFunctie(data.functie || "");
          setOrganisatie(data.organisatie || "");
          setTelefoon(data.telefoon || "");
          setExpertise(data.expertise || "");
          setSpecialismen(data.specialismen || []);
        }
      } catch (err: any) {
        console.error("Fout bij ophalen profiel:", err);
      } finally {
        setLoadingData(false);
      }
    }

    loadProfile();
  }, [user]);

  // Specialisme toevoegen via Enter of komma
  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === "Enter" || e.key === ",") && tagInput.trim()) {
      e.preventDefault();
      const newTag = tagInput.trim().replace(/^,+|,+$/g, "");
      if (newTag && !specialismen.includes(newTag)) {
        setSpecialismen([...specialismen, newTag]);
      }
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setSpecialismen(specialismen.filter((tag) => tag !== tagToRemove));
  };

  // Profiel opslaan naar Firestore
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setSaving(true);
    setError(null);
    setSavedSuccess(false);

    try {
      const docRef = doc(db, "users", user.uid);
      await setDoc(
        docRef,
        {
          name,
          functie,
          organisatie,
          telefoon,
          expertise,
          specialismen,
          updatedAt: new Date(),
        },
        { merge: true }
      );
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3500);
    } catch (err: any) {
      setError("Opslaan mislukt: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loadingData) {
    return <div className="text-sm text-zinc-400">Profiel laden...</div>;
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Mijn Profiel</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Beheer je openbare vakprofiel, contactinformatie en specialismen voor de ledenlijst.
        </p>
      </div>

      {savedSuccess && (
        <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm font-medium text-emerald-400">
          Profielgegevens succesvol bijgewerkt!
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Basisinformatie */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 space-y-4">
          <h2 className="text-base font-semibold text-white">Persoonlijke- & Organisatiegegevens</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Volledige naam</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Bijv. Jan de Vries"
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-zinc-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Functietitel</label>
              <input
                type="text"
                value={functie}
                onChange={(e) => setFunctie(e.target.value)}
                placeholder="Bijv. Senior Compliance Officer"
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-zinc-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Organisatie / Bedrijf</label>
              <input
                type="text"
                value={organisatie}
                onChange={(e) => setOrganisatie(e.target.value)}
                placeholder="Bijv. Bedrijfsnaam B.V."
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-zinc-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Telefoonnummer (optioneel)</label>
              <input
                type="tel"
                value={telefoon}
                onChange={(e) => setTelefoon(e.target.value)}
                placeholder="+31 6 12345678"
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-zinc-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Vakinhoudelijke tekst & Specialismen */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 space-y-4">
          <h2 className="text-base font-semibold text-white">Vakinhoud & Expertise</h2>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1">
              Expertise & achtergrond (bio)
            </label>
            <textarea
              rows={4}
              value={expertise}
              onChange={(e) => setExpertise(e.target.value)}
              placeholder="Beschrijf beknopt je specialisaties, ervaring en aandachtsgebieden..."
              className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-zinc-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1">
              Specialismen (druk op Enter of komma na elk trefwoord)
            </label>
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleAddTag}
              placeholder="Bijv. AVG, Audit, Risicoanalyse..."
              className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-zinc-500 focus:outline-none"
            />

            <div className="mt-3 flex flex-wrap gap-2">
              {specialismen.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-800/80 px-3 py-1 text-xs text-zinc-200"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="text-zinc-400 hover:text-white"
                  >
                    ×
                  </button>
                </span>
              ))}
              {specialismen.length === 0 && (
                <span className="text-xs text-zinc-500">Nog geen specialismen toegevoegd.</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-200 disabled:opacity-50"
          >
            {saving ? "Opslaan..." : "Wijzigingen opslaan"}
          </button>
        </div>
      </form>
    </div>
  );
}