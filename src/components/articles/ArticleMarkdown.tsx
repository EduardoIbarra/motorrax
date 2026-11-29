import type { Components } from "react-markdown";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function safeUrl(url: string | undefined) {
  if (!url) return undefined;
  const value = url.trim();
  if (value.startsWith("#") || value.startsWith("/")) {
    if (value.toLowerCase().startsWith("javascript:")) return undefined;
    return value;
  }
  try {
    const parsed = new URL(value);
    if (parsed.protocol === "https:" || parsed.protocol === "http:" || parsed.protocol === "mailto:") {
      return value;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

const components: Components = {
  h1: ({ children }) => (
    <h2 className="mt-10 text-3xl font-black tracking-tight text-slate-900">{children}</h2>
  ),
  h2: ({ children }) => (
    <h2 className="mt-10 text-2xl font-black tracking-tight text-slate-900">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-8 text-xl font-bold text-slate-900">{children}</h3>
  ),
  h4: ({ children }) => (
    <h4 className="mt-6 text-lg font-bold text-slate-900">{children}</h4>
  ),
  p: ({ children }) => (
    <p className="text-sm leading-relaxed font-light text-slate-700 sm:text-base">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700 sm:text-base">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-700 sm:text-base">{children}</ol>
  ),
  li: ({ children }) => <li className="font-light">{children}</li>,
  a: ({ href, children }) => {
    const safe = safeUrl(href);
    if (!safe) return <span>{children}</span>;
    const external = safe.startsWith("http://") || safe.startsWith("https://");
    return (
      <a
        href={safe}
        className="font-semibold text-sky-700 underline decoration-sky-300 underline-offset-2 hover:text-sky-600"
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {children}
      </a>
    );
  },
  blockquote: ({ children }) => (
    <blockquote className="border-l-4 border-sky-500 bg-sky-50 px-5 py-3 text-slate-700">
      {children}
    </blockquote>
  ),
  strong: ({ children }) => <strong className="font-bold text-slate-900">{children}</strong>,
  em: ({ children }) => <em className="italic">{children}</em>,
  hr: () => <hr className="border-slate-200" />,
  code: ({ children, className }) => {
    const block = Boolean(className);
    if (block) {
      return <code className={`${className} font-mono text-[13px] text-slate-100`}>{children}</code>;
    }
    return (
      <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[13px] text-slate-800">
        {children}
      </code>
    );
  },
  pre: ({ children }) => (
    <pre className="overflow-x-auto rounded-2xl bg-slate-950 p-4 text-slate-100">{children}</pre>
  ),
  table: ({ children }) => (
    <div className="overflow-x-auto rounded-2xl border border-slate-200">
      <table className="w-full border-collapse text-left text-sm">{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th className="bg-slate-900 px-4 py-3 text-xs font-bold uppercase tracking-wider text-white">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border-t border-slate-100 px-4 py-3 text-slate-700">{children}</td>
  ),
  img: ({ src, alt }) => {
    const safe = typeof src === "string" ? safeUrl(src) : undefined;
    if (!safe || safe.startsWith("#") || safe.startsWith("mailto:")) return null;
    return (
      // Covers are author-supplied URLs; the image optimizer cannot allow every host.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={safe} alt={alt ?? ""} className="my-2 w-full rounded-2xl" loading="lazy" />
    );
  },
};

export function ArticleMarkdown({ body }: { body: string }) {
  return (
    <div className="space-y-4">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        disallowedElements={["script", "iframe", "object", "embed", "style"]}
        components={components}
      >
        {body}
      </ReactMarkdown>
    </div>
  );
}
