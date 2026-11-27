import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { ArticleIndex } from "@/components/articles/ArticleIndex";
import { listPublishedArticles } from "@/lib/articles";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Artículos de adventure y BMW Motorrad",
  description:
    "Guías y análisis de Eduardo Ibarra sobre motos de alta cilindrada, BMW Motorrad y adventure. Un artículo nuevo cada día, sin rodeos.",
  keywords: [
    "artículos BMW Motorrad",
    "guías adventure motorcycle",
    "BMW GS México",
    "Eduardo Ibarra",
    "MOTORRAX",
  ],
  alternates: {
    canonical: "https://motorrax.com/articulos",
  },
  openGraph: {
    title: "Artículos MOTORRAX",
    description:
      "Análisis y guías de adventure y BMW Motorrad escritos por Eduardo Ibarra.",
    url: "https://motorrax.com/articulos",
    siteName: "MOTORRAX • BMW Motorrad Monterrey",
    type: "website",
    images: [
      {
        url: "/images/motorrax_logo_black.png",
        width: 1200,
        height: 630,
        alt: "MOTORRAX artículos",
      },
    ],
  },
};

export default async function ArticulosPage() {
  const articles = await listPublishedArticles();

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 pb-24 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
          Diario de ruta
        </span>
        <h1 className="mt-1 text-4xl font-extrabold text-slate-900">Artículos</h1>
        <p className="mt-2 max-w-2xl text-sm font-light text-slate-500">
          Notas de Eduardo Ibarra sobre adventure, alta cilindrada y BMW Motorrad. Lo más reciente aparece primero.
        </p>
      </div>

      {articles.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <BookOpen className="mx-auto mb-4 h-8 w-8 text-sky-600" />
          <h2 className="text-xl font-bold text-slate-900">Todavía no hay artículos publicados</h2>
          <p className="mx-auto mt-2 max-w-md text-sm font-light text-slate-500">
            El siguiente análisis de adventure y BMW Motorrad se publicará aquí en cuanto esté listo.
          </p>
        </div>
      ) : (
        <ArticleIndex articles={articles} />
      )}
    </div>
  );
}
