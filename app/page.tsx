import Link from "next/link";
import { UploadButton } from "@/components/upload-button";
import { formatDate, getPhotos, img, toBursts } from "@/lib/sanity";

export const dynamic = "force-dynamic";

export default async function Gallery() {
  const photos = await getPhotos();
  const bursts = toBursts(photos);

  return (
    <main>
      <header className="sticky top-0 z-10 flex items-center justify-between bg-background/90 px-3 py-3 backdrop-blur sm:px-4">
        <h1>Accidents</h1>
        <UploadButton />
      </header>

      <div className="flex flex-col gap-10 px-1 pb-10 sm:px-4">
        {bursts.map((burst) => (
          <section key={burst[0]._id}>
            <h2 className="mb-2 px-2 text-muted-foreground sm:px-0">
              {formatDate(burst.at(-1)!.takenAt)}
            </h2>
            <div className="columns-3 gap-1 sm:columns-4 lg:columns-6">
              {burst.map((p) => (
                <Link key={p._id} href={`/p/${p._id}`} className="mb-1 block break-inside-avoid">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img(p.url, 600)}
                    alt=""
                    loading="lazy"
                    width={p.w}
                    height={p.h}
                    style={{ aspectRatio: `${p.w} / ${p.h}`, background: p.color }}
                    className="block h-auto w-full"
                  />
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
