import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface NdaPreviewProps {
  markdown: string;
}

export function NdaPreview({ markdown }: NdaPreviewProps) {
  return (
    <div className="nda-preview prose prose-zinc max-w-none rounded-lg border border-zinc-200 bg-white p-8 dark:prose-invert dark:border-zinc-800 dark:bg-zinc-950">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{markdown}</ReactMarkdown>
    </div>
  );
}
