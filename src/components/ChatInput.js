import { useEffect, useRef } from "react";
import { ArrowUp, Paperclip, Square } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ChatInput({ value, onChange, onSubmit, onStop, isStreaming, disabled }) {
  const textareaRef = useRef(null);

  // Auto-resize textarea height on value change
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
  }, [value]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !disabled && !isStreaming) {
        onSubmit();
      }
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 pb-4 bg-background">
      <div className="relative flex flex-col w-full bg-input border border-border focus-within:border-accent-foreground/20 rounded-[2rem] px-4 py-3 shadow-md">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Message ChatGPT..."
          rows={1}
          disabled={disabled}
          className="w-full bg-transparent text-foreground placeholder-muted-foreground outline-none resize-none pr-12 text-[0.95rem] leading-relaxed max-h-[200px]"
          style={{ height: "auto" }}
        />
        
        <div className="flex items-center justify-between mt-2 pt-2 border-t border-border/10 select-none">
          <div className="flex items-center">
            <button className="p-2 hover:bg-accent/40 rounded-full text-muted-foreground hover:text-foreground cursor-pointer transition-colors" title="Attach file">
              <Paperclip className="size-4.5" />
            </button>
          </div>
          
          <div className="flex items-center">
            {isStreaming ? (
              <Button
                onClick={onStop}
                size="icon"
                className="size-8 rounded-full bg-foreground text-background hover:bg-foreground/80 cursor-pointer"
              >
                <Square className="size-3.5 fill-current" />
              </Button>
            ) : (
              <Button
                onClick={onSubmit}
                disabled={disabled || !value.trim()}
                size="icon"
                className="size-8 rounded-full bg-foreground text-background hover:bg-foreground/80 cursor-pointer disabled:opacity-30 disabled:pointer-events-none"
              >
                <ArrowUp className="size-4 stroke-[3]" />
              </Button>
            )}
          </div>
        </div>
      </div>
      <p className="text-center text-xs text-muted-foreground mt-2">
        DeepSeek can make mistakes. Verify important info.
      </p>
    </div>
  );
}
