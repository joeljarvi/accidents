import Link from "next/link";
import { SORTS, sortQuery, type Sort } from "@/lib/sort";
import { cn } from "@/lib/utils";

export function SortOptions({
  current,
  onSelect,
  className,
  showLabel = true,
}: {
  current: Sort;
  showLabel?: boolean;
  onSelect?: () => void;
  className?: string;
}) {
  return (
    <nav aria-label="Sort" className={cn("flex gap-3 font-mono", className)}>
      {showLabel && <span className="text-muted-foreground">sort by:</span>}
      {(Object.keys(SORTS) as Sort[]).map((key) => (
        <Link
          key={key}
          href={`/${sortQuery(key)}`}
          replace
          scroll={false}
          onClick={onSelect}
          aria-current={key === current ? "true" : undefined}
          className={cn(
            "underline-offset-2",
            key === current ? "underline" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {SORTS[key].label}
        </Link>
      ))}
    </nav>
  );
}
