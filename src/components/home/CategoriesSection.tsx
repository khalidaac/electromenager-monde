import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATEGORIES } from "@/data/catalog";

export function CategoriesSection() {
  return (
    <section id="categories" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* En-tête de section */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">
            CATALOGUE COMPLET
          </span>
          <h2 className="mt-0.5 text-xl font-extrabold tracking-tight text-[#0B1528] sm:text-2xl">
            Explorez par catégorie
          </h2>
          <p className="mt-1 max-w-2xl text-xs sm:text-sm text-slate-500">
            Découvrez notre large gamme d&apos;appareils électroménagers sélectionnés pour
            votre confort et votre quotidien.
          </p>
        </div>

        <span className="inline-flex items-center self-start rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold text-slate-600 sm:self-auto">
          {CATEGORIES.length} catégories disponibles
        </span>
      </div>

      {/* Grille compacte 4 colonnes */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {CATEGORIES.map((category) => (
          <Link
            key={category.id}
            href={`/categories/${category.slug}`}
            className="group flex flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500/50 hover:shadow-md"
          >
            {/* Image de catégorie */}
            <div className="relative h-32 w-full overflow-hidden bg-slate-100 sm:h-36">
              <img
                src={category.image}
                alt={category.name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute right-2.5 top-2.5 rounded-full bg-[#0B1528]/85 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                {category.productCount} produits
              </span>
            </div>

            {/* Contenu */}
            <div className="flex flex-1 flex-col justify-between p-3.5">
              <div>
                <h3 className="text-sm font-bold text-[#0B1528] transition-colors group-hover:text-emerald-700">
                  {category.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                  {category.description}
                </p>
              </div>

              <div className="mt-3 border-t border-slate-100 pt-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                  <span>Découvrir</span>
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Bouton centré */}
      <div className="mt-7 flex justify-center">
        <Link
          href="/categories"
          className="inline-flex items-center gap-2 rounded-xl border border-emerald-600 bg-white px-5 py-2.5 text-xs font-bold text-emerald-700 transition-all hover:bg-emerald-50 sm:text-sm"
        >
          <span>Voir toutes les catégories</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
