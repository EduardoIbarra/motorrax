import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen } from "lucide-react";
import { ArticleMarkdown } from "@/components/articles/ArticleMarkdown";
import { JsonLd } from "@/components/JsonLd";
import { ConversionStickyBar } from "@/components/marketing/ConversionStickyBar";
import { LeadCaptureForm } from "@/components/marketing/LeadCaptureForm";
import {
  ARTICLE_LOGO,
  articleCanonical,
  getPublishedArticle,
  listPublishedArticles,
} from "@/lib/articles";

export const revalidate = 300;
export const dynamicParams = true;

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const published = await listPublishedArticles();
  return published.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedArticle(slug);
  if (!article) {
    return {
      title: "Artículo no encontrado",
      robots: { index: false, follow: false },
    };
  }

  const canonical = articleCanonical(article.slug);
  const image = article.coverImageUrl ?? ARTICLE_LOGO;

  return {
    title: article.title,
    description: article.seoDescription,
    keywords: article.keywords,
    authors: [{ name: article.author, url: "https://motorrax.com/conoce-eduardo" }],
    publisher: "MOTORRAX",
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-snippet": -1,
        "max-image-preview": "large",
        "max-video-preview": -1,
      },
    },
    alternates: {
      canonical,
    },
    openGraph: {
      title: article.title,
      description: article.seoDescription,
      url: canonical,
      siteName: "MOTORRAX • BMW Motorrad Monterrey",
      type: "article",
      publishedTime: article.publishedAtIso,
      modifiedTime: article.updatedAtIso,
      authors: [article.author],
      images: [
        {
          url: image,
          alt: article.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.seoDescription,
      images: [image],
    },
  };
}

function initials(name: string) {
  const letters = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  return letters || "MX";
}

export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = await getPublishedArticle(slug);
  if (!article) notFound();

  const canonical = articleCanonical(article.slug);
  const image = article.coverImageUrl ?? ARTICLE_LOGO;
  const related = (await listPublishedArticles())
    .filter((item) => item.slug !== article.slug)
    .slice(0, 3);

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.seoDescription,
    image: [image],
    datePublished: article.publishedAtIso,
    dateModified: article.updatedAtIso,
    inLanguage: "es-MX",
    keywords: article.keywords.join(", "),
    articleSection: article.category,
    author: {
      "@type": "Person",
      name: article.author,
      url: "https://motorrax.com/conoce-eduardo",
    },
    publisher: {
      "@type": "Organization",
      name: "MOTORRAX",
      url: "https://motorrax.com",
      logo: {
        "@type": "ImageObject",
        url: ARTICLE_LOGO,
      },
    },
    mainEntityOfPage: canonical,
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Inicio",
        item: "https://motorrax.com",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Artículos",
        item: "https://motorrax.com/articulos",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: article.title,
        item: canonical,
      },
    ],
  };

  return (
    <article className="space-y-16 pb-28">
      <JsonLd data={articleSchema} />
      <JsonLd data={breadcrumbSchema} />
      <ConversionStickyBar />

      <section className="relative flex min-h-[55vh] items-center justify-center overflow-hidden bg-slate-950">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-overlay"
          style={{
            backgroundImage: `url(${JSON.stringify(image)})`,
          }}
        />
        <div className="relative z-10 mx-auto max-w-7xl space-y-4 px-4 py-16 text-center sm:px-6 lg:px-8">
          <nav className="mb-2 flex items-center justify-center gap-2 text-xs text-slate-400">
            <Link href="/" className="transition-colors hover:text-white">
              Inicio
            </Link>
            <span>/</span>
            <Link href="/articulos" className="transition-colors hover:text-white">
              Artículos
            </Link>
            <span>/</span>
            <span className="font-semibold text-sky-400">{article.category}</span>
          </nav>
          <span className="inline-block rounded-md bg-sky-600 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-white shadow-md">
            {article.category}
          </span>
          <h1 className="mx-auto max-w-4xl text-3xl font-black tracking-tight text-white sm:text-5xl">
            {article.title}
          </h1>
          <p className="text-sm text-slate-300">
            <time dateTime={article.publishedAtIso}>{article.publishedLabel}</time>
            <span className="mx-2 text-slate-500">·</span>
            <Link href="/conoce-eduardo" className="font-semibold text-sky-300 hover:text-white">
              {article.author}
            </Link>
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl space-y-12 px-4 sm:px-6 lg:px-8">
        <section
          className="space-y-3 rounded-3xl border-2 border-sky-200 bg-sky-50 p-6 shadow-sm sm:p-8"
          aria-label="Extracto del artículo"
        >
          <p className="text-sm font-medium leading-relaxed text-slate-800 sm:text-base">
            {article.excerpt}
          </p>
        </section>

        <ArticleMarkdown body={article.body} />

        <aside className="flex items-center gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-slate-950 text-sm font-black text-white">
            {initials(article.author)}
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Escrito por
            </p>
            <Link
              href="/conoce-eduardo"
              className="text-lg font-black text-slate-900 hover:text-sky-600"
            >
              {article.author}
            </Link>
            <p className="text-xs font-light text-slate-500">
              Especialista ejecutivo BMW Motorrad en Monterrey y San Pedro Garza García.
            </p>
          </div>
        </aside>
      </div>

      <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8">
        {related.length > 0 && (
          <section className="space-y-6 border-t border-slate-200 pt-12">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-sky-600" />
                <h2 className="text-xl font-bold text-slate-900">Más artículos</h2>
              </div>
              <Link href="/articulos" className="text-xs font-bold text-sky-600 hover:underline">
                Ver todos
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/articulos/${item.slug}`}
                  className="group space-y-2 rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-sky-500 hover:shadow-md"
                >
                  <span className="block text-[10px] font-bold uppercase text-sky-600">
                    {item.category}
                  </span>
                  <h3 className="line-clamp-2 text-sm font-bold text-slate-900 transition-colors group-hover:text-sky-600">
                    {item.title}
                  </h3>
                  <p className="line-clamp-2 text-[11px] font-light text-slate-500">{item.excerpt}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        <div id="cotizar-articulo" className="scroll-mt-28">
          <LeadCaptureForm
            title={`Asesoría a partir de: ${article.title}`}
            subtitle="Eduardo Ibarra revisa tu caso y envía una propuesta con financiamiento BMW Select."
            defaultModel="BMW R 1300 GS"
            buttonText="SOLICITAR PROPUESTA PREFERENCIAL"
          />
        </div>
      </div>
    </article>
  );
}
