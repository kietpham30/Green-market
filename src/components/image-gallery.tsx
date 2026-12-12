"use client";

import Image from "next/image";
import { useState } from "react";

type GalleryImage = { id: string; url: string; caption: string | null };

export function ImageGallery({
  images,
  title,
  fallback,
}: {
  images: GalleryImage[];
  title: string;
  fallback: string;
}) {
  const [active, setActive] = useState(0);
  const list = images.length ? images : [{ id: "fallback", url: fallback, caption: null }];
  const current = list[Math.min(active, list.length - 1)];

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-sand-200 bg-sand-100">
        <Image
          src={current.url}
          alt={current.caption ?? title}
          fill
          priority
          sizes="(min-width: 1024px) 60vw, 100vw"
          className="object-cover"
        />
      </div>

      {list.length > 1 ? (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {list.map((image, index) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Xem ảnh ${index + 1}`}
              className={`relative aspect-square overflow-hidden rounded-lg border-2 bg-sand-100 transition ${
                index === active ? "border-forest-700" : "border-transparent hover:border-sand-200"
              }`}
            >
              <Image src={image.url} alt="" fill sizes="120px" className="object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
