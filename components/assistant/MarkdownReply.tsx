import type { Components } from "react-markdown";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

const components: Partial<Components> = {
  p: ({ children }) => (
    <p className="mb-2 text-base leading-relaxed text-ink last:mb-0">
      {children}
    </p>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-ink">{children}</strong>
  ),
  em: ({ children }) => <em className="italic text-ink">{children}</em>,
  ul: ({ children }) => (
    <ul className="mb-2 list-disc space-y-1.5 pl-4 text-base text-ink marker:text-signal last:mb-0">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="mb-2 list-decimal space-y-1.5 pl-5 text-base text-ink marker:font-medium marker:text-signal last:mb-0">
      {children}
    </ol>
  ),
  li: ({ children }) => (
    <li className="leading-relaxed [&>p]:mb-0">{children}</li>
  ),
  h1: ({ children }) => (
    <h3 className="mb-2 mt-3 text-lg font-extrabold text-ink first:mt-0">
      {children}
    </h3>
  ),
  h2: ({ children }) => (
    <h3 className="mb-2 mt-2.5 text-base font-extrabold text-ink first:mt-0">
      {children}
    </h3>
  ),
  h3: ({ children }) => (
    <h3 className="mb-1.5 mt-2 text-base font-bold text-ink first:mt-0">
      {children}
    </h3>
  ),
  hr: () => (
    <hr className="my-3 border-0 border-t border-line" aria-hidden />
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="break-words font-medium text-signal underline decoration-signal underline-offset-2 hover:text-ink"
    >
      {children}
    </a>
  ),
  blockquote: ({ children }) => (
    <blockquote className="my-2 border-l-2 border-lake pl-3 text-ink">
      {children}
    </blockquote>
  ),
  pre: ({ children }) => (
    <pre className="mb-2 max-w-full overflow-x-auto rounded-lg border border-line bg-ice p-2.5 font-mono text-sm leading-snug text-ink last:mb-0 [&>code]:block [&>code]:border-0 [&>code]:bg-transparent [&>code]:p-0">
      {children}
    </pre>
  ),
  code: ({ className, children, ...props }) => {
    const isBlock =
      !!className && String(className).includes("language-");
    if (isBlock) {
      return (
        <code className={cn("block font-mono", className)} {...props}>
          {children}
        </code>
      );
    }
    return (
      <code
        className="rounded bg-ice px-1 py-[0.05rem] font-mono text-[0.84em]"
        {...props}
      >
        {children}
      </code>
    );
  },
  table: ({ children }) => (
    <div className="my-2 max-w-full overflow-x-auto rounded-lg border border-line">
      <table className="w-full border-collapse text-sm">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-ice">{children}</thead>
  ),
  th: ({ children }) => (
    <th className="border border-line px-2 py-1.5 text-left font-semibold text-ink">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border border-line px-2 py-1.5 leading-snug text-ink">
      {children}
    </td>
  ),
};

/** Replies from the AI service arrive as Markdown. Loaded only when one does. */
export default function MarkdownReply({ text }: { text: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {text}
    </ReactMarkdown>
  );
}
