import { cn } from "@/lib/utils"

export function ProductMark({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center gap-[3px] rounded-xl bg-primary",
        className,
      )}
      aria-hidden="true"
    >
      <span className="h-[55%] w-1 rounded-full bg-primary-foreground" />
      <span className="h-full w-1 rounded-full bg-primary-foreground" />
      <span className="h-[55%] w-1 rounded-full bg-primary-foreground" />
    </div>
  )
}
