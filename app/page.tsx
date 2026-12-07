import { PhotoTile } from "@/components/photo-tile";
import { SortOptions } from "@/components/sort-options";
import { UploadButton } from "@/components/upload-button";
import { ZoomButtons, ZoomGrid, ZoomProvider } from "@/components/zoom";
import { formatDate, getPhotos, img, parseSort, sortQuery } from "@/lib/sanity";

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
      <main>
        <header className="sticky top-0 z-10 flex items-center justify-between gap-4 bg-background px-3 py-3 sm:px-4">
          <h1>accidents</h1>
          <div className="flex items-center gap-4">
            <ZoomButtons />
            <SortOptions current={sort} />
            <UploadButton />
          </div>
        </header>

        <ZoomGrid className="px-1 pb-10 sm:px-4">
          {photos.map((p) => (
            <PhotoTile
              key={p._id}
              href={`/p/${p._id}${query}`}
              src={img(p.url, 400)}
              srcSet={WIDTHS.map((w) => `${img(p.url, w)} ${w}w`).join(", ")}
              color={p.color}
              w={p.w}
              h={p.h}
              date={formatDate(p.takenAt)}
            />
          ))}
        </ZoomGrid>
      </main>
    </ZoomProvider>
  );
}
