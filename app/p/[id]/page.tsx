import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/delete-button";
import { PhotoMeta } from "@/components/photo-meta";
import { defaultName, formatDate, getPhotos, img, parseSort, sortQuery } from "@/lib/sanity";

export const dynamic = "force-dynamic";

export default async function PhotoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ sort?: string }>;
}) {
  const { id } = await params;
  // Keep the gallery's sort so prev/next follow the same order.
  const sort = parseSort((await searchParams).sort);
  const q = sortQuery(sort);
  const photos = await getPhotos(sort);
  const i = photos.findIndex((p) => p._id === id);
  if (i === -1) notFound();

  const p = photos[i];
  const prev = photos[i - 1];
  const next = photos[i + 1];

  return (
    <main className="flex h-dvh flex-col bg-background">
      <nav className="grid grid-cols-[1fr_auto_1fr] items-start gap-4 bg-foreground p-2 text-background sm:px-4">
        <Link href={`/${q}`} className="justify-self-start font-mono underline underline-offset-2">
          Close
        </Link>
        <PhotoMeta className="max-w-[50vw]" title={p.title || defaultName(p.takenAt)} date={formatDate(p.takenAt)} />
        <span className="justify-self-end font-mono">
          <DeleteButton
            id={p._id}
            nextHref={next ? `/p/${next._id}${q}` : prev ? `/p/${prev._id}${q}` : `/${q}`}
          />
        </span>
      </nav>
      <div className="relative min-h-0 flex-1">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={img(p.url, 2000)}
          alt=""
          className="absolute inset-0 h-full w-full object-contain"
        />
      </div>
    </main>
  );
}
