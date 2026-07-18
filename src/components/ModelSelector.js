import { ChevronDown, Sparkles, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function ModelSelector({ activeModel, onModelChange }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" className="flex items-center gap-2 font-semibold text-lg text-foreground hover:bg-accent/40 rounded-xl px-3 py-5 cursor-pointer">
            {activeModel === "deepseek-v4-pro" ? (
              <>
                <Sparkles className="size-5 text-purple-500 fill-purple-500/20" />
                <span>DeepSeek V4 Pro</span>
              </>
            ) : (
              <>
                <Zap className="size-5 text-primary fill-primary/20" />
                <span>DeepSeek V4 Flash</span>
              </>
            )}
            <ChevronDown className="size-4 text-muted-foreground ml-1" />
          </Button>
        }
      />
      <DropdownMenuContent align="start" className="w-[300px] p-2 bg-popover text-popover-foreground border border-border rounded-2xl shadow-xl">
        <DropdownMenuItem
          onClick={() => onModelChange("deepseek-v4-flash")}
          className={`flex items-start gap-3 p-3 rounded-xl cursor-pointer hover:bg-accent/50 ${activeModel === "deepseek-v4-flash" ? "bg-accent/30" : ""}`}
        >
          <Zap className="size-5 text-primary fill-primary/20 mt-0.5 shrink-0" />
          <div className="flex flex-col">
            <span className="font-semibold text-sm">DeepSeek V4 Flash</span>
            <span className="text-xs text-muted-foreground">Superfast and highly responsive. Perfect for daily tasks and speed.</span>
          </div>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => onModelChange("deepseek-v4-pro")}
          className={`flex items-start gap-3 p-3 rounded-xl cursor-pointer hover:bg-accent/50 ${activeModel === "deepseek-v4-pro" ? "bg-accent/30" : ""}`}
        >
          <Sparkles className="size-5 text-purple-500 fill-purple-500/20 mt-0.5 shrink-0" />
          <div className="flex flex-col">
            <span className="font-semibold text-sm">DeepSeek V4 Pro</span>
            <span className="text-xs text-muted-foreground">Deep reasoning and maximum capabilities. Perfect for complex tasks.</span>
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
