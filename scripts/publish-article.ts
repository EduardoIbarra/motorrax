import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { z } from "zod";

const KEY_ALIASES: Record<string, string> = {
  seo_description: "seoDescription",
  cover_image_url: "coverImageUrl",
  published_at: "publishedAt",
};

const articleSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1)
    .max(160)
    .transform((value) => value.toLowerCase())
    .refine(
      (value) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value),
      "slug must be lowercase letters, numbers and hyphens",
    ),
  title: z.string().trim().min(1),
  seoDescription: z.string().trim().min(1),
  excerpt: z.string().trim().min(1),
  keywords: z.array(z.string().trim().min(1)).default([]),
  category: z.string().trim().min(1),
  body: z.string().min(1),
  coverImageUrl: z
    .union([z.string().trim().url(), z.literal(""), z.null()])
    .optional()
    .transform((value) => (value ? value : null)),
  author: z.string().trim().min(1).default("Eduardo Ibarra"),
  status: z.enum(["draft", "published"]).default("published"),
  publishedAt: z
    .string()
    .trim()
    .refine((value) => !Number.isNaN(Date.parse(value)), "publishedAt must be a date")
    .nullable()
    .optional(),
});

type ArticleInput = z.infer<typeof articleSchema>;

function loadEnvLocal() {
  const path = resolve(process.cwd(), ".env.local");
  let text: string;
  try {
    text = readFileSync(path, "utf8");
  } catch {
    return;
  }
  for (const rawLine of text.split("\n")) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const cleaned = line.startsWith("export ") ? line.slice("export ".length).trim() : line;
    const eq = cleaned.indexOf("=");
    if (eq === -1) continue;
    const key = cleaned.slice(0, eq).trim();
    let value = cleaned.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

function normalizeRecord(input: unknown): unknown {
  if (!input || typeof input !== "object" || Array.isArray(input)) return input;
  const record = input as Record<string, unknown>;
  const normalized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(record)) {
    normalized[KEY_ALIASES[key] ?? key] = value;
  }
  if (typeof normalized.keywords === "string") {
    normalized.keywords = normalized.keywords
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return normalized;
}

function publishedAtFor(article: ArticleInput) {
  if (article.publishedAt) return new Date(article.publishedAt);
  if (article.status === "published") return new Date();
  return null;
}

async function main() {
  const fileArg = process.argv[2];
  if (!fileArg) {
    console.error("Usage: npx tsx scripts/publish-article.ts path/to/article.json");
    process.exit(1);
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(readFileSync(resolve(process.cwd(), fileArg), "utf8").replace(/^\uFEFF/, ""));
  } catch (error) {
    console.error(
      "Could not read JSON:",
      error instanceof Error ? error.message : "unknown error",
    );
    process.exit(1);
  }

  const items = Array.isArray(parsedJson) ? parsedJson : [parsedJson];
  if (items.length === 0) {
    console.error("The JSON file does not contain any articles.");
    process.exit(1);
  }

  const articlesToWrite: ArticleInput[] = [];
  const errors: string[] = [];
  items.forEach((item, index) => {
    const result = articleSchema.safeParse(normalizeRecord(item));
    if (!result.success) {
      const detail = result.error.issues
        .map((issue) => `${issue.path.join(".") || "article"}: ${issue.message}`)
        .join("; ");
      errors.push(`Item ${index + 1}: ${detail}`);
      return;
    }
    articlesToWrite.push(result.data);
  });

  if (errors.length > 0) {
    console.error(errors.join("\n"));
    process.exit(1);
  }

  loadEnvLocal();
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error("DATABASE_URL is missing. Add it to .env.local or the environment.");
    process.exit(1);
  }

  const { neon } = await import("@neondatabase/serverless");
  const { drizzle } = await import("drizzle-orm/neon-http");
  const { articles } = await import("../src/db/schema");
  const db = drizzle(neon(databaseUrl));

  for (const article of articlesToWrite) {
    const publishedAt = publishedAtFor(article);
    const values = {
      slug: article.slug,
      title: article.title,
      seoDescription: article.seoDescription,
      excerpt: article.excerpt,
      keywords: article.keywords,
      category: article.category,
      body: article.body,
      coverImageUrl: article.coverImageUrl,
      author: article.author,
      status: article.status,
      publishedAt,
      updatedAt: new Date(),
    };
    await db
      .insert(articles)
      .values(values)
      .onConflictDoUpdate({
        target: articles.slug,
        set: {
          title: values.title,
          seoDescription: values.seoDescription,
          excerpt: values.excerpt,
          keywords: values.keywords,
          category: values.category,
          body: values.body,
          coverImageUrl: values.coverImageUrl,
          author: values.author,
          status: values.status,
          publishedAt: values.publishedAt,
          updatedAt: values.updatedAt,
        },
      });
    console.log(`Upserted ${article.slug} (${article.status})`);
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
