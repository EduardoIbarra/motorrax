# MOTORRAX

Sitio web SEO-friendly de **adventure motorcycle** para la comunidad MOTORRAX (México).

- **Stack:** Next.js (App Router) · TypeScript · Tailwind CSS v4 · Supabase
- **Datos:** rutas, rallies, productos y sponsors desde el proyecto Supabase NorthBikers
- **Marca:** contenido orientado a maxitrail / off-road / Rally ADV (Instagram `@_motorrax`, Facebook `/motorrax`, YouTube `@_motorrax`)

## Inicio rápido

```bash
npm install
cp .env.example .env.local   # ya incluye URL/keys públicas de Supabase
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Variables de entorno

| Variable | Descripción |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://aezxnubglexywadbjpgo.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key (RLS) |
| `NEXT_PUBLIC_SUPABASE_STORAGE_URL` | Storage público |
| `NEXT_PUBLIC_SUPABASE_EDGE_URL` | Edge functions |
| `NEXT_PUBLIC_SERVER_ROOT_API` | `https://api.northbikers.com` |
| `NEXT_PUBLIC_FIREBASE_PAY_URL` | Cloud Function Stripe |
| `NEXT_PUBLIC_SITE_URL` | URL canónica (SEO) |

## Páginas

| Ruta | Contenido |
|------|-----------|
| `/` | Hero adventure, rutas destacadas, tienda, sponsors |
| `/rutas` | Listado + búsqueda (Supabase `routes`) |
| `/rutas/[id]` | Detalle + JSON-LD Event + video YouTube |
| `/rallies` | Rally ADV + tours MOTORRAX |
| `/tienda` | Productos activos |
| `/guias` | Guías ADV (contenido editorial) |
| `/articulos` | Artículos publicados desde Postgres (más reciente primero) |
| `/articulos/[slug]` | Artículo completo (Markdown) |
| `/nosotros` | Marca y redes |
| `/contacto` | Contacto |
| `/links` · `/l` · `links.motorrax.com` | **Pit Stop** — link-in-bio (redes, deals, rodadas) |
| `/sitemap.xml` · `/robots.txt` | SEO |

### Pit Stop (link-in-bio)

Página tipo Linktree para bios de Instagram, Facebook, TikTok y CTAs en video:

- **Nombre:** Pit Stop  
- **URLs:** `motorrax.com/links` · `motorrax.com/l` (corto) · `links.motorrax.com` (subdominio)  
- **Editar botones:** `src/lib/link-hub.ts`  
- **DNS (Vercel):** nameservers `ns1/ns2.vercel-dns.com` + add **both** `motorrax.com` and `links.motorrax.com` in Project → Settings → Domains. Middleware rewrites subdomain `/` → `/links`.

## SEO

- Metadata por página (title, description, Open Graph, Twitter)
- `sitemap.ts` con rutas estáticas + dinámicas desde Supabase
- `robots.ts`
- JSON-LD Organization + WebSite + Event en detalle de ruta
- `lang="es-MX"`, canonicals, keywords adventure motorcycle

## Estructura

```
src/
  app/           # App Router pages
  components/    # UI
  lib/           # config, supabase, data, seo, utils
  types/         # tipos de DB
```

## Artículos (Postgres)

Los artículos viven en Neon (`DATABASE_URL`), no en el código. Publicar uno no requiere redeploy: `/articulos` y `/articulos/[slug]` se regeneran como máximo cada 300 segundos (`revalidate`) y los slugs nuevos se resuelven on demand (`dynamicParams`). `/sitemap.xml` se genera en cada request (`dynamic = "force-dynamic"`), porque un sitemap prerenderizado en Vercel queda en caché estática y no pasa a STALE. Solo se muestran filas con `status = 'published'` y `published_at <= now()`. Si la tabla está vacía o la base no responde durante el build, el índice muestra un estado vacío y el build sigue.

### Tabla `articles`

Migración (aplicarla a mano contra producción; no usa secretos en CI):

`drizzle/0001_add_articles.sql`

| Columna | Tipo |
|---------|------|
| `id` | uuid PK |
| `slug` | text unique |
| `title` | text |
| `seo_description` | text |
| `excerpt` | text |
| `keywords` | text[] |
| `category` | text |
| `body` | text (Markdown) |
| `cover_image_url` | text, nullable |
| `author` | text, default `Eduardo Ibarra` |
| `status` | `draft` \| `published` |
| `published_at` | timestamp, nullable |
| `created_at` / `updated_at` | timestamp |

El esquema de Drizzle está en `src/db/schema.ts` (`articles`).

### Publicar

```bash
npx tsx scripts/publish-article.ts path/to/article.json
# equivalente:
npm run publish-article -- path/to/article.json
```

Lee `DATABASE_URL` de `.env.local` (o del entorno si ya está definido). El archivo puede ser un objeto o un arreglo. Hace upsert por `slug`. Si `status` es `published` y omites `publishedAt`, se usa la hora actual. También acepta las claves `seo_description`, `cover_image_url` y `published_at`.

Forma JSON:

```json
{
  "slug": "r1300gs-primera-impresion-desierto",
  "title": "BMW R 1300 GS: primera impresión en el desierto",
  "seoDescription": "Cómo se comporta la R 1300 GS fuera del asfalto, con notas de Eduardo Ibarra.",
  "excerpt": "Qué cambia al sacar la R 1300 GS del asfalto de Monterrey.",
  "keywords": ["BMW R 1300 GS", "adventure", "Coahuila"],
  "category": "Adventure",
  "body": "## En arena\n\nPárrafo en Markdown.",
  "coverImageUrl": "https://example.com/cover.jpg",
  "author": "Eduardo Ibarra",
  "status": "published",
  "publishedAt": "2026-11-27T15:00:00.000Z"
}
```

`coverImageUrl`, `author`, `status` y `publishedAt` son opcionales. `status` por defecto es `published` en el script (en la tabla, el default es `draft`). `keywords` puede omitirse; si se envía como texto, se parte por comas. El `slug` se normaliza a minúsculas.

## Scripts

```bash
npm run dev      # desarrollo
npm run build    # producción
npm run start    # servir build
npm run lint     # ESLint
```

## Notas

- Las imágenes de banners relativos se resuelven bajo el bucket `pictures` de Supabase Storage.
- La anon key es pública (cliente); las políticas RLS del proyecto definen el acceso.
- `publicURL` / app legacy: `https://northbikers-mrx.web.app/`
