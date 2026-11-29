import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { siteConfig } from "@/lib/config";
import { getRouteIdsForSitemap } from "@/lib/data";
import { BMW_MODELS_DATA } from "@/lib/data/bmw-models";
import { BMW_COMPARISONS_DATA } from "@/lib/data/bmw-comparisons";
import { ARTICLE_ORIGIN, listPublishedArticles } from "@/lib/articles";

// Sitemap routes in this Next version always send
// `Cache-Control: public, max-age=0, must-revalidate` and get prerendered.
// On Vercel that file is a static asset: it stays x-vercel-cache HIT and
// never goes STALE, so `revalidate` does not publish new articles.
// Render on each request instead.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const base = siteConfig.url;
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base, lastModified: now, changeFrequency: "daily", priority: 1 },
    {
      url: `${base}/modelos`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.95,
    },
    {
      url: `${base}/conoce-eduardo`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${base}/comparativas`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${base}/herramientas/calculadoras`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${base}/herramientas/finder`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${base}/rutas`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${base}/rallies`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${base}/tienda`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${base}/guias`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${base}/nosotros`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${base}/contacto`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.8,
    },
    {
      url: `${base}/links`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${base}/l`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${base}/carpuride`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${base}/carpuride/502bs-vs-702bs`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${base}/carpuride/602bs-vs-502bs-vs-702bs`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${base}/carpuride/carpuride-vs-chigee`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${base}/bmw-motorrad/nuevo-leon`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${base}/bmw-motorrad/coahuila`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${base}/inventario`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${base}/landings/r1300gs`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${base}/landings/comprar-moto-bmw-monterrey`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
  ];

  let routeEntries: MetadataRoute.Sitemap = [];
  try {
    const routes = await getRouteIdsForSitemap(200);
    routeEntries = routes.map((r) => ({
      url: `${base}/rutas/${r.id}`,
      lastModified: r.updated_at ? new Date(r.updated_at) : now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));
  } catch {
    // sitemap still works without dynamic routes
  }

  const modelEntries: MetadataRoute.Sitemap = BMW_MODELS_DATA.map((model) => ({
    url: `${base}/modelos/${model.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  const comparisonEntries: MetadataRoute.Sitemap = BMW_COMPARISONS_DATA.map(
    (comparison) => ({
      url: `${base}/comparativas/${comparison.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.75,
    }),
  );

  const publishedArticles = await listPublishedArticles();
  const articleEntries: MetadataRoute.Sitemap = [
    {
      url: `${ARTICLE_ORIGIN}/articulos`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.8,
    },
    ...publishedArticles.map((article) => ({
      url: `${ARTICLE_ORIGIN}/articulos/${article.slug}`,
      lastModified: new Date(article.updatedAtIso),
      changeFrequency: "weekly" as const,
      priority: 0.75,
    })),
  ];

  return [
    ...staticRoutes,
    ...modelEntries,
    ...comparisonEntries,
    ...articleEntries,
    ...routeEntries,
  ];
}
