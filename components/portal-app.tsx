"use client"

import { useState } from "react"
import { SignInForm } from "@/components/sign-in-form"
import { DashboardNav } from "@/components/dashboard/dashboard-nav"
import { CreatePostCard } from "@/components/dashboard/create-post-card"
import { RecentPostsTable } from "@/components/dashboard/recent-posts-table"

type View = "sign-in" | "dashboard"

export function PortalApp() {
  const [view, setView] = useState<View>("sign-in")
  const [isSigningIn, setIsSigningIn] = useState(false)

  function handleSignIn() {
    setIsSigningIn(true)
    window.setTimeout(() => {
      setIsSigningIn(false)
      setView("dashboard")
    }, 1200)
  }

  function handleLogOut() {
    setView("sign-in")
  }

  if (view === "dashboard") {
    return (
      <div className="flex min-h-svh flex-col bg-background">
        <DashboardNav onLogOut={handleLogOut} />
        <main className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 py-8 sm:px-6 sm:py-12">
          <CreatePostCard />
          <RecentPostsTable />
        </main>
      </div>
    )
  }

  return (
    <main className="flex min-h-svh items-center justify-center bg-background p-6">
      <SignInForm onSignIn={handleSignIn} isSigningIn={isSigningIn} />
    </main>
  )
}
