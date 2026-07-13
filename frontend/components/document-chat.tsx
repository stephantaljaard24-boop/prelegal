"use client";

import { useState, type FormEvent } from "react";
import { sendChatMessage, type ChatMessage } from "@/lib/chat";
import { getDocumentDefinition } from "@/lib/documents/registry";

const GREETING =
  "Hi! I can help you draft a legal document. What kind of agreement do you need, " +
  "or tell me what you're trying to accomplish and I'll suggest one.";

interface DocumentChatProps {
  documentType: string | null;
  documentId: number | null;
  values: unknown;
  onValuesChange: (values: unknown) => void;
  onDocumentResolved: (documentType: string, values: unknown) => void;
  onDocumentIdChange: (documentId: number) => void;
}

export function DocumentChat({
  documentType,
  documentId,
  values,
  onValuesChange,
  onDocumentResolved,
  onDocumentIdChange,
}: DocumentChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([{ role: "assistant", content: GREETING }]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const content = input.trim();
    if (!content || sending) return;

    const nextMessages = [...messages, { role: "user" as const, content }];
    setMessages(nextMessages);
    setInput("");
    setError(null);
    setSending(true);

    try {
      const {
        reply,
        documentType: resolvedType,
        fields,
        documentId: resolvedDocumentId,
      } = await sendChatMessage(nextMessages, documentType, documentId);
      setMessages([...nextMessages, { role: "assistant", content: reply }]);

      if (resolvedType && fields) {
        const definition = getDocumentDefinition(resolvedType);
        if (definition) {
          if (documentType === resolvedType) {
            onValuesChange(definition.mergeFields(values, fields));
          } else {
            onDocumentResolved(resolvedType, definition.mergeFields(definition.defaultValues, fields));
          }
        }
      }

      if (resolvedDocumentId != null && resolvedDocumentId !== documentId) {
        onDocumentIdChange(resolvedDocumentId);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong, please try again");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex h-full flex-col rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((message, index) => (
          <div key={index} className={message.role === "user" ? "flex justify-end" : "flex justify-start"}>
            <p
              className={
                message.role === "user"
                  ? "max-w-[80%] rounded-lg bg-[#753991] px-3 py-2 text-sm text-white"
                  : "max-w-[80%] rounded-lg bg-zinc-100 px-3 py-2 text-sm text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
              }
            >
              {message.content}
            </p>
          </div>
        ))}
        {sending && <p className="text-sm text-[#888888]">Thinking…</p>}
      </div>

      {error && <p className="px-4 pb-2 text-sm text-red-600">{error}</p>}

      <form onSubmit={handleSubmit} className="flex gap-2 border-t border-zinc-200 p-3 dark:border-zinc-800">
        <input
          type="text"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Type your answer…"
          disabled={sending}
          className="flex-1 rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="rounded-md bg-[#753991] px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </div>
  );
}
