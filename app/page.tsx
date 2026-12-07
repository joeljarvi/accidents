import { SortableGrid } from "@/components/sortable-grid";
import { HeaderControls } from "@/components/header-controls";
import { ZoomProvider } from "@/components/zoom";
import { getPhotos, img, parseSort, sortQuery } from "@/lib/sanity";

const WIDTHS = [200, 400, 800, 1200, 2000];

export const dynamic = "force-dynamic";

export default async function Gallery({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string }>;
}) {
  const sort = parseSort((await searchParams).sort);
  const photos = await getPhotos(sort);
  const query = sortQuery(sort);

  return (
    <ZoomProvider>
      <main className="flex min-h-dvh flex-col">
        <header className="sticky top-0 z-10 flex items-center justify-between gap-4 bg-background px-3 py-3 sm:px-4">
          <h1>accidents</h1>
          <HeaderControls sort={sort} />
        </header>

        <SortableGrid
          custom={sort === "custom"}
          photos={photos.map((p) => ({
            id: p._id,
            href: `/p/${p._id}${query}`,
            src: img(p.url, 400),
            srcSet: WIDTHS.map((w) => `${img(p.url, w)} ${w}w`).join(", "),
            color: p.color,
            w: p.w,
            h: p.h,
          }))}
        />
      </main>
    </ZoomProvider>
  );
}
