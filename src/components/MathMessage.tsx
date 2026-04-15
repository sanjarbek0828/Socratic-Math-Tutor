import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import { cn } from "@/src/lib/utils";

interface MathMessageProps {
  content: string;
  role: "user" | "model";
  image?: string;
}

export function MathMessage({ content, role, image }: MathMessageProps) {
  return (
    <div className={cn("flex flex-col gap-4", role === "user" ? "items-end" : "items-start")}>
      {image && (
        <div className="rounded-sm overflow-hidden border border-border shadow-sm">
          <img src={image} alt="Problem" className="max-w-full h-auto max-h-64 object-contain" referrerPolicy="no-referrer" />
        </div>
      )}
      <div className={cn("markdown-body w-full")}>
        <ReactMarkdown
          remarkPlugins={[remarkMath]}
          rehypePlugins={[rehypeKatex]}
        >
          {content}
        </ReactMarkdown>
      </div>
    </div>
  );
}
