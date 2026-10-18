import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type Post = {
  id: string
  title: string
  publishedDate: string
  status: "Published"
}

const posts: Post[] = [
  {
    id: "1",
    title: "A fresh look for our next chapter",
    publishedDate: "Oct 16, 2026",
    status: "Published",
  },
  {
    id: "2",
    title: "Behind the scenes: how we work",
    publishedDate: "Oct 12, 2026",
    status: "Published",
  },
  {
    id: "3",
    title: "Welcome to our new journal",
    publishedDate: "Oct 08, 2026",
    status: "Published",
  },
]

export function RecentPostsTable() {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <h2 className="text-xl font-bold text-foreground">Recent Posts</h2>
        <Badge variant="secondary" className="rounded-full">
          {posts.length}
        </Badge>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Post Title</TableHead>
              <TableHead>Published Date</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {posts.map((post) => (
              <TableRow key={post.id}>
                <TableCell className="font-medium text-foreground">
                  {post.title}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {post.publishedDate}
                </TableCell>
                <TableCell className="text-right">
                  <Badge className="gap-1.5 rounded-full border-transparent bg-green-50 text-green-700 hover:bg-green-50">
                    <span className="size-1.5 rounded-full bg-green-600" />
                    {post.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  )
}
