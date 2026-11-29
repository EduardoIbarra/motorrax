import { cache } from "react";
import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { articles } from "@/db/schema";

export const ARTICLE_ORIGIN = "https://motorrax.com";
export const ARTICLE_LOGO = `${ARTICLE_ORIGIN}/images/motorrax_logo_black.png`;

export type PublicArticleCard = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  coverImageUrl: string | null;
  publishedAtIso: string;
  publishedLabel: string;
  updatedAtIso: string;
};

export type PublicArticle = PublicArticleCard & {
  seoDescription: string;
  keywords: string[];
  body: string;
};

const publishedWhere = and(
  eq(articles.status, "published"),
  sql`${articles.publishedAt} <= now()`,
);

export function articleCanonical(slug: string) {
  return `${ARTICLE_ORIGIN}/articulos/${slug}`;
}

export function absoluteArticleImage(url: string | null | undefined) {
  if (!url) return ARTICLE_LOGO;
  if (url.startsWith("https://") || url.startsWith("http://")) {
    try {
      const parsed = new URL(url);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") return url;
    } catch {
      return ARTICLE_LOGO;
    }
  }
  if (url.startsWith("/")) return `${ARTICLE_ORIGIN}${url}`;
  return ARTICLE_LOGO;
}

function formatPublished(date: Date) {
  return new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "America/Monterrey",
  }).format(date);
}

function toCard(row: {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  coverImageUrl: string | null;
  publishedAt: Date | null;
  updatedAt: Date;
}): PublicArticleCard | null {
  if (!row.publishedAt) return null;
  return {
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    category: row.category,
    author: row.author,
    coverImageUrl: row.coverImageUrl
      ? absoluteArticleImage(row.coverImageUrl)
      : null,
    publishedAtIso: row.publishedAt.toISOString(),
    publishedLabel: formatPublished(row.publishedAt),
    updatedAtIso: row.updatedAt.toISOString(),
  };
}

export const listPublishedArticles = cache(
  async (): Promise<PublicArticleCard[]> => {
    if (!process.env.DATABASE_URL) return [];
    try {
      const rows = await db
        .select({
          slug: articles.slug,
          title: articles.title,
          excerpt: articles.excerpt,
          category: articles.category,
          author: articles.author,
          coverImageUrl: articles.coverImageUrl,
          publishedAt: articles.publishedAt,
          updatedAt: articles.updatedAt,
        })
        .from(articles)
        .where(publishedWhere)
        .orderBy(desc(articles.publishedAt), desc(articles.createdAt));

      return rows.flatMap((row) => {
        const card = toCard(row);
        return card ? [card] : [];
      });
    } catch (error) {
      console.error(
        "listPublishedArticles",
        error instanceof Error ? error.message : "unknown error",
      );
      return [];
    }
  },
);

export const getPublishedArticle = cache(
  async (slug: string): Promise<PublicArticle | null> => {
    if (!process.env.DATABASE_URL || !slug) return null;
    try {
      const rows = await db
        .select({
          slug: articles.slug,
          title: articles.title,
          seoDescription: articles.seoDescription,
          excerpt: articles.excerpt,
          keywords: articles.keywords,
          category: articles.category,
          body: articles.body,
          coverImageUrl: articles.coverImageUrl,
          author: articles.author,
          publishedAt: articles.publishedAt,
          updatedAt: articles.updatedAt,
        })
        .from(articles)
        .where(and(eq(articles.slug, slug), publishedWhere))
        .limit(1);

      const row = rows[0];
      if (!row) return null;
      const card = toCard(row);
      if (!card) return null;
      return {
        ...card,
        seoDescription: row.seoDescription,
        keywords: row.keywords ?? [],
        body: row.body,
      };
    } catch (error) {
      console.error(
        "getPublishedArticle",
        error instanceof Error ? error.message : "unknown error",
      );
      return null;
    }
  },
);
