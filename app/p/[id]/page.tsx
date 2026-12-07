import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate, getPhotos, img } from "@/lib/sanity";

export const dynamic = "force-dynamic";

export default async function PhotoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const photos = await getPhotos();
  const i = photos.findIndex((p) => p._id === id);
  if (i === -1) notFound();

  const p = photos[i];
  const prev = photos[i - 1];
  const next = photos[i + 1];

  return (
    <main className="flex h-dvh flex-col" style={{ background: p.color }}>
      <nav className="flex justify-between bg-background p-2 sm:px-4">
        <Link href="/" className="underline underline-offset-2">Close</Link>
        <span className="text-muted-foreground">{formatDate(p.takenAt)}</span>
        <span className="flex gap-4">
          {prev ? <Link href={`/p/${prev._id}`}>←</Link> : <span className="opacity-20">←</span>}
          {next ? <Link href={`/p/${next._id}`}>→</Link> : <span className="opacity-20">→</span>}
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
