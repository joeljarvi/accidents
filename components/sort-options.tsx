import Link from "next/link";
import { SORTS, sortQuery, type Sort } from "@/lib/sanity";
import { cn } from "@/lib/utils";

export function SortOptions({ current }: { current: Sort }) {
  return (
    <nav aria-label="Sort" className="flex gap-3 font-mono">
      <span className="text-muted-foreground">sort by:</span>
      {(Object.keys(SORTS) as Sort[]).map((key) => (
        <Link
          key={key}
          href={`/${sortQuery(key)}`}
          replace
          scroll={false}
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
