"use client";

import React, { FormEvent, useEffect, useState } from "react";
import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";

interface Post {
  id: string;
  userId: string;
  authorName: string;
  message: string;
  createdAt: Timestamp | null;
}

const MAX_LENGTH = 2000;

function formatDate(timestamp: Timestamp | null) {
  if (!timestamp) return "Zojuist";
  return timestamp.toDate().toLocaleString("nl-NL", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Er is een onbekende fout opgetreden.";
}

export default function CommunityPage() {
  const { user, profile, loading: authLoading } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading || !user) return;

    const unsubscribe = onSnapshot(
      query(collection(db, "posts"), orderBy("createdAt", "desc")),
      (snapshot) => {
        setPosts(
          snapshot.docs.map((item) => {
            const data = item.data();
            return {
              id: item.id,
              userId: typeof data.userId === "string" ? data.userId : "",
              authorName: typeof data.authorName === "string" ? data.authorName : "Onbekend",
              message: typeof data.message === "string" ? data.message : "",
              createdAt: data.createdAt instanceof Timestamp ? data.createdAt : null,
            };
          })
        );
        setLoadError(null);
        setLoadingPosts(false);
      },
      (error) => {
        console.error("Fout bij ophalen berichten:", error);
        setLoadError(`Kon de berichten niet laden: ${errorMessage(error)}`);
        setLoadingPosts(false);
      }
    );

    return () => unsubscribe();
  }, [authLoading, user]);

  async function handlePublish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = message.trim();
    if (!user || !trimmed) return;

    setPublishing(true);
    setPublishError(null);
    try {
      await addDoc(collection(db, "posts"), {
        userId: user.uid,
        authorName: profile?.name || user.displayName || user.email || "Onbekend lid",
        message: trimmed,
        createdAt: serverTimestamp(),
      });
      setMessage("");
    } catch (error) {
      console.error("Fout bij publiceren bericht:", error);
      setPublishError(`Kon het bericht niet publiceren: ${errorMessage(error)}`);
    } finally {
      setPublishing(false);
    }
  }

  if (authLoading) {
    return <p className="text-sm text-zinc-400">Laden...</p>;
  }

  return (
    <div className="max-w-3xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-white">Prikbord & Berichten</h1>
        <p className="mt-1 text-sm text-zinc-400">Deel nieuws en berichten met andere leden.</p>
      </header>

      <form
        onSubmit={handlePublish}
        className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900/40 p-5"
      >
        <label htmlFor="post-message" className="text-xs font-medium text-zinc-400">
          Nieuw bericht
        </label>
        <textarea
          id="post-message"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          maxLength={MAX_LENGTH}
          rows={4}
          placeholder="Schrijf een bericht..."
          className="w-full resize-y rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-zinc-600 focus:outline-none"
        />
        {publishError && (
          <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
            {publishError}
          </div>
        )}
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-zinc-500">
            {message.length}/{MAX_LENGTH}
          </span>
          <button
            type="submit"
            disabled={publishing || !message.trim()}
            className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {publishing ? "Publiceren..." : "Publiceren"}
          </button>
        </div>
      </form>

      {loadError ? (
        <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
          {loadError}
        </div>
      ) : loadingPosts ? (
        <p className="text-sm text-zinc-400">Berichten laden...</p>
      ) : posts.length === 0 ? (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/20 p-6 text-center text-sm text-zinc-400">
          Nog geen berichten. Plaats het eerste bericht!
        </div>
      ) : (
        <ul className="space-y-3">
          {posts.map((post) => (
            <li
              key={post.id}
              className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-sm font-semibold text-white">{post.authorName}</span>
                <time className="text-xs text-zinc-500">{formatDate(post.createdAt)}</time>
              </div>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm text-zinc-300">
                {post.message}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
