"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { PublicArticleCard } from "@/lib/articles";

export function ArticleIndex({ articles }: { articles: PublicArticleCard[] }) {
  const categories = useMemo(
    () => [...new Set(articles.map((article) => article.category))].sort((a, b) => a.localeCompare(b, "es")),
    [articles],
  );
  const [category, setCategory] = useState<string | null>(null);
  const visible = category
    ? articles.filter((article) => article.category === category)
    : articles;

  return (
    <div className="space-y-8">
      {categories.length > 1 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por categoría">
          <button
            type="button"
            onClick={() => setCategory(null)}
            aria-pressed={category === null}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${
              category === null
                ? "bg-slate-900 text-white"
                : "bg-white text-slate-600 border border-slate-200 hover:border-sky-400"
            }`}
          >
            Todas
          </button>
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              aria-pressed={category === item}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                category === item
                  ? "bg-sky-600 text-white"
                  : "bg-white text-slate-600 border border-slate-200 hover:border-sky-400"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      )}

      {visible.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center text-sm text-slate-500">
          No hay artículos publicados en esta categoría.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {visible.map((article) => (
            <article
              key={article.slug}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md transition-all hover:shadow-xl"
            >
              {article.coverImageUrl && (
                <div
                  className="h-44 bg-slate-900 bg-cover bg-center"
                  style={{ backgroundImage: `url(${JSON.stringify(article.coverImageUrl)})` }}
                  role="img"
                  aria-label={article.title}
                />
              )}
              <div className="flex flex-1 flex-col justify-between space-y-4 p-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded bg-sky-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-sky-700">
                      {article.category}
                    </span>
                    <time dateTime={article.publishedAtIso} className="text-[11px] text-slate-400">
                      {article.publishedLabel}
                    </time>
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 transition-colors group-hover:text-sky-600">
                    <Link href={`/articulos/${article.slug}`}>{article.title}</Link>
                  </h2>
                  <p className="text-sm font-light leading-relaxed text-slate-500">{article.excerpt}</p>
                </div>
                <Link
                  href={`/articulos/${article.slug}`}
                  className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-center text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-colors hover:bg-sky-600"
                >
                  <span>Leer artículo</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
