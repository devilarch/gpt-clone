import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Trash2, Moon, Sun } from "lucide-react";
import { clearAllConversations } from "@/app/actions";

export default function SettingsModal({ isOpen, onClose, onConversationsCleared }) {
  const [theme, setTheme] = useState("dark");
  const [isClearing, setIsClearing] = useState(false);

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    const root = window.document.documentElement;
    if (newTheme === "dark") {
      root.classList.add("dark");
    } else if (newTheme === "light") {
      root.classList.remove("dark");
    } else {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      if (systemTheme === "dark") {
        root.classList.add("dark");
      } else {
        root.classList.remove("dark");
      }
    }
  };

  const handleClearConversations = async () => {
    setIsClearing(true);
    try {
      await clearAllConversations();
      onConversationsCleared();
      onClose();
    } catch (e) {
      console.error(e);
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-popover text-popover-foreground rounded-2xl max-w-md p-6 border border-border shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Settings</DialogTitle>
          <DialogDescription className="text-muted-foreground text-sm">
            Customize your chat interface and manage your data.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-6 my-4">
          {/* Theme setting */}
          <div className="flex items-center justify-between">
            <span className="font-medium text-sm">Theme</span>
            <div className="flex bg-muted border border-border rounded-xl p-1 select-none">
              <button
                onClick={() => handleThemeChange("light")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${theme === "light" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
              >
                <Sun className="size-3.5" />
                Light
              </button>
              <button
                onClick={() => handleThemeChange("dark")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${theme === "dark" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
              >
                <Moon className="size-3.5" />
                Dark
              </button>
            </div>
          </div>

          {/* Clear Data setting */}
          <div className="flex items-center justify-between py-4 border-t border-border/40">
            <div className="flex flex-col">
              <span className="font-medium text-sm text-destructive">Danger Zone</span>
              <span className="text-xs text-muted-foreground mt-0.5">Permanently delete all conversation history.</span>
            </div>
            <Button
              variant="destructive"
              onClick={handleClearConversations}
              disabled={isClearing}
              className="flex items-center gap-2 rounded-xl text-xs font-bold py-4 px-4 cursor-pointer"
            >
              <Trash2 className="size-4" />
              {isClearing ? "Clearing..." : "Clear Chats"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
