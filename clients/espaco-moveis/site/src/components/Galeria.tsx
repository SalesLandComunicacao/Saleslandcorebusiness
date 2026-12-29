"use client";

import { useState } from "react";
import { imagem, type Product } from "@/lib/products";

export default function Galeria({ p }: { p: Product }) {
  const [i, setI] = useState(0);
  return (
    <div>
      <div className="overflow-hidden rounded-3xl bg-creme">
        <img src={imagem(p, i)} alt={`${p.name}${p.variants[i] ? `, ${p.variants[i]}` : ""}`} width={800} height={600} fetchPriority="high" className="aspect-[4/3] w-full object-cover" />
      </div>
      {p.images.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {p.images.map((img, idx) => (
            <button
              key={img}
              type="button"
              onClick={() => setI(idx)}
              className={`h-20 w-20 overflow-hidden rounded-xl border-2 bg-creme ${idx === i ? "border-laranja" : "border-transparent"}`}
              aria-label={`Foto ${idx + 1}${p.variants[idx] ? `: ${p.variants[idx]}` : ""}`}
              aria-pressed={idx === i}
            >
              <img src={img} alt="" width={80} height={80} loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
