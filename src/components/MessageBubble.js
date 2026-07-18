import { parseMarkdown } from "@/lib/markdown";
import { Copy, ThumbsDown, ThumbsUp } from "lucide-react";

export default function MessageBubble({ message, isStreaming = false }) {
  const isUser = message.role === "user";
  const formattedContent = parseMarkdown(message.content);

  // Assistant avatar
  const AssistantAvatar = () => (
    <div className="size-8 rounded-full bg-primary flex items-center justify-center shrink-0 text-white select-none shadow-sm font-bold text-xs">
      DS
    </div>
  );

  const handleCopyMessage = () => {
    navigator.clipboard.writeText(message.content);
  };

  return (
    <div className={`group w-full py-6 flex gap-4 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && <AssistantAvatar />}
      
      <div className={`flex flex-col gap-1.5 ${isUser ? "max-w-[70%] items-end" : "max-w-[85%] flex-1"}`}>
        {isUser ? (
          <div className="bg-accent/50 text-foreground px-5 py-3 rounded-3xl text-[0.95rem] whitespace-pre-wrap leading-relaxed shadow-sm">
            {message.content}
          </div>
        ) : (
          <div className="flex flex-col gap-1">
            <div 
              className="prose prose-invert max-w-none text-foreground text-[0.95rem] leading-relaxed break-words select-text [&_table]:w-full [&_table]:border-collapse [&_th]:border-b [&_th]:border-border [&_th]:pb-2 [&_th]:text-left [&_td]:border-b [&_td]:border-border [&_td]:py-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-primary [&_a]:underline"
              dangerouslySetInnerHTML={{ __html: isStreaming ? `${formattedContent}<span class="cursor-blink"></span>` : formattedContent }}
            />
            {!isStreaming && (
              <div className="flex items-center gap-1 mt-2 text-muted-foreground select-none opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-200">
                <button 
                  onClick={handleCopyMessage}
                  className="p-1.5 rounded-lg hover:bg-accent/40 hover:text-foreground cursor-pointer transition-colors" 
                  title="Copy message"
                >
                  <Copy className="size-4" />
                </button>
                <button className="p-1.5 rounded-lg hover:bg-accent/40 hover:text-foreground cursor-pointer transition-colors" title="Good response">
                  <ThumbsUp className="size-4" />
                </button>
                <button className="p-1.5 rounded-lg hover:bg-accent/40 hover:text-foreground cursor-pointer transition-colors" title="Bad response">
                  <ThumbsDown className="size-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
