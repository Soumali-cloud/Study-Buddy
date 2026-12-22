import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";

/**
 * Renders LLM output safely. react-markdown builds React elements (no innerHTML),
 * so model output can't inject scripts. remark-math + KaTeX typeset formulas like O(log n).
 * Reused for notes, explanations, quiz questions and flashcards.
 */
export default function Markdown({ children }: { children: string }) {
  return (
    <div className="prose prose-stone max-w-none prose-headings:mb-2 prose-headings:mt-6 prose-headings:font-semibold prose-h1:text-2xl prose-a:text-indigo-600 prose-strong:text-stone-900 prose-li:marker:text-indigo-400 first:prose-headings:mt-0">
      <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
