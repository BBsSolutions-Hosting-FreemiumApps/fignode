import { DashboardNav } from "@/components/dashboard/dashboard-nav"
import { CreatePostCard } from "@/components/dashboard/create-post-card"
import { RecentPostsTable } from "@/components/dashboard/recent-posts-table"

export default function DashboardPage() {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <DashboardNav />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 py-8 sm:px-6 sm:py-12">
        <CreatePostCard />
        <RecentPostsTable />
      </main>
    </div>
  )
}
