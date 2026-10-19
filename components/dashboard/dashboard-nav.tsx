import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { ProductMark } from "@/components/product-mark"

type DashboardNavProps = {
  onLogOut: () => void
}

export function DashboardNav({ onLogOut }: DashboardNavProps) {
  return (
    <header className="flex h-[72px] w-full shrink-0 items-center justify-between gap-4 border-b border-border bg-card px-4 sm:px-12">
      <div className="flex min-w-0 items-center gap-3">
        <ProductMark className="size-8 shrink-0" />
        <span className="truncate text-base font-semibold text-foreground">
          Client Portal
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-3 sm:gap-6">
        <div className="flex items-center gap-3">
          <Avatar className="size-9 shrink-0">
            <AvatarFallback className="bg-muted text-sm font-medium text-foreground">
              AM
            </AvatarFallback>
          </Avatar>
          <span className="hidden whitespace-nowrap text-sm font-medium text-foreground sm:inline">
            Alex Morgan
          </span>
        </div>
        <Separator orientation="vertical" className="h-6" />
        <button
          type="button"
          onClick={onLogOut}
          className="whitespace-nowrap text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          Log Out
        </button>
      </div>
    </header>
  )
}
