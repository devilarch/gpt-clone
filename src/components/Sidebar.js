import { useState } from "react";
import { Plus, MessageSquare, Trash2, Edit2, Check, X, Settings } from "lucide-react";
import { UserButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { renameConversation, deleteConversation } from "@/app/actions";

export default function Sidebar({
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewChat,
  onOpenSettings,
  onRefresh,
}) {
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");

  const handleRename = async (id) => {
    if (!editTitle.trim()) return;
    try {
      await renameConversation(id, editTitle);
      setEditingId(null);
      onRefresh();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteConversation(id);
      onRefresh();
      if (activeConversationId === id) {
        onNewChat();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Date grouping helper
  const groupConversations = () => {
    const today = [];
    const yesterday = [];
    const last7Days = [];
    const older = [];

    const now = new Date();
    const oneDay = 24 * 60 * 60 * 1000;

    conversations.forEach((c) => {
      const updated = new Date(c.updatedAt);
      const diffTime = Math.abs(now - updated);
      const diffDays = Math.floor(diffTime / oneDay);

      const isToday = now.toDateString() === updated.toDateString();
      const isYesterday = new Date(now - oneDay).toDateString() === updated.toDateString();

      if (isToday) today.push(c);
      else if (isYesterday) yesterday.push(c);
      else if (diffDays <= 7) last7Days.push(c);
      else older.push(c);
    });

    return { Today: today, Yesterday: yesterday, "Previous 7 Days": last7Days, Older: older };
  };

  const groups = groupConversations();

  return (
    <aside className="w-[260px] h-full flex flex-col bg-sidebar text-sidebar-foreground border-r border-border/40 select-none">
      {/* Top action */}
      <div className="p-3.5">
        <Button
          onClick={onNewChat}
          className="w-full flex items-center justify-between bg-transparent border border-border/80 hover:bg-sidebar-hover text-foreground rounded-2xl py-5 px-4 font-semibold text-sm cursor-pointer shadow-sm"
        >
          <span>New chat</span>
          <Plus className="size-4" />
        </Button>
      </div>

      {/* History scrollarea */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-6">
        {Object.entries(groups).map(([groupName, list]) => {
          if (list.length === 0) return null;
          return (
            <div key={groupName} className="space-y-1">
              <h3 className="px-3 text-xs font-semibold text-muted-foreground tracking-wider mb-2">
                {groupName}
              </h3>
              <div className="space-y-0.5">
                {list.map((c) => {
                  const isActive = activeConversationId === c.id;
                  const isEditing = editingId === c.id;

                  return (
                    <div
                      key={c.id}
                      className={`group flex items-center justify-between rounded-xl px-3 py-2.5 text-[0.9rem] cursor-pointer hover:bg-sidebar-hover/80 transition-colors ${isActive ? "bg-sidebar-hover text-foreground font-semibold" : "text-sidebar-foreground"}`}
                      onClick={() => !isEditing && onSelectConversation(c.id)}
                    >
                      <div className="flex items-center gap-2.5 overflow-hidden flex-1">
                        <MessageSquare className="size-4.5 text-muted-foreground shrink-0" />
                        {isEditing ? (
                          <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleRename(c.id)}
                            className="bg-transparent text-foreground outline-none border-b border-primary w-full text-[0.9rem] py-0.5"
                            autoFocus
                            onClick={(e) => e.stopPropagation()}
                          />
                        ) : (
                          <span className="truncate pr-1">{c.title}</span>
                        )}
                      </div>

                      {/* Item Actions */}
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {isEditing ? (
                          <>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRename(c.id);
                              }}
                              className="p-1 hover:text-foreground hover:bg-accent/40 rounded cursor-pointer"
                            >
                              <Check className="size-3.5" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingId(null);
                              }}
                              className="p-1 hover:text-destructive hover:bg-accent/40 rounded cursor-pointer"
                            >
                              <X className="size-3.5" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingId(c.id);
                                setEditTitle(c.title);
                              }}
                              className="p-1 hover:text-foreground hover:bg-accent/40 rounded cursor-pointer"
                              title="Rename chat"
                            >
                              <Edit2 className="size-3.5" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(c.id);
                              }}
                              className="p-1 hover:text-destructive hover:bg-accent/40 rounded cursor-pointer"
                              title="Delete chat"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Profile and Settings */}
      <div className="p-3 border-t border-border/10 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <UserButton afterSignOutUrl="/sign-in" />
          <span className="text-[0.9rem] font-semibold text-foreground truncate max-w-[120px]">
            My Account
          </span>
        </div>
        <button
          onClick={onOpenSettings}
          className="p-2 hover:bg-sidebar-hover text-muted-foreground hover:text-foreground rounded-full cursor-pointer transition-colors"
          title="Settings"
        >
          <Settings className="size-5" />
        </button>
      </div>
    </aside>
  );
}
