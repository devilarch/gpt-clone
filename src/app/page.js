"use client";

import { useEffect, useRef, useState } from "react";
import Sidebar from "@/components/Sidebar";
import ModelSelector from "@/components/ModelSelector";
import WelcomeScreen from "@/components/WelcomeScreen";
import MessageBubble from "@/components/MessageBubble";
import ChatInput from "@/components/ChatInput";
import SettingsModal from "@/components/SettingsModal";
import { getConversations, getConversationWithMessages, createConversation, addMessage } from "@/app/actions";
import { PanelLeftClose, PanelLeft } from "lucide-react";
import { useUser, RedirectToSignIn } from "@clerk/nextjs";

export default function Home() {
  const { isLoaded, isSignedIn } = useUser();
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [model, setModel] = useState("deepseek-v4-flash");
  
  // UI states
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  
  const messagesEndRef = useRef(null);
  const abortControllerRef = useRef(null);
  const isStreamingRef = useRef(false);

  // Load conversation list on mount and refresh
  const loadConversations = async () => {
    const data = await getConversations();
    setConversations(data);
  };

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      loadConversations();
    }
  }, [isLoaded, isSignedIn]);

  // Load messages when active conversation changes
  useEffect(() => {
    // Don't overwrite messages while a stream is in progress — the stream
    // owns the messages array and the effect would wipe the placeholder bubble.
    if (isStreamingRef.current) return;

    const loadMessages = async () => {
      if (!activeConversationId) {
        setMessages([]);
        return;
      }
      const data = await getConversationWithMessages(activeConversationId);
      if (data) {
        setMessages(data.messages);
        setModel(data.model);
      }
    };
    loadMessages();
  }, [activeConversationId]);

  // Scroll to bottom on message updates
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Copy code blocks event delegation click listener
  useEffect(() => {
    const handleCopyClick = (e) => {
      const btn = e.target.closest(".copy-btn");
      if (!btn) return;
      const encodedCode = btn.getAttribute("data-code");
      if (!encodedCode) return;
      const code = decodeURIComponent(encodedCode);
      
      navigator.clipboard.writeText(code).then(() => {
        const textSpan = btn.querySelector(".btn-text");
        if (textSpan) {
          const originalText = textSpan.textContent;
          textSpan.textContent = "Copied!";
          btn.classList.add("text-emerald-500");
          setTimeout(() => {
            textSpan.textContent = originalText;
            btn.classList.remove("text-emerald-500");
          }, 2000);
        }
      });
    };

    document.addEventListener("click", handleCopyClick);
    return () => document.removeEventListener("click", handleCopyClick);
  }, []);

  const handleStopGeneration = () => {
    abortControllerRef.current?.abort();
    isStreamingRef.current = false;
    setIsStreaming(false);
    loadConversations(); // refresh title / list
  };

  const handleSendMessage = async (promptOverride = null) => {
    const textToSend = promptOverride || input;
    if (!textToSend.trim() || isStreaming) return;

    setInput("");
    isStreamingRef.current = true;
    setIsStreaming(true);

    // 1. Add user message locally
    const userMsg = { id: Math.random().toString(), role: "user", content: textToSend };
    setMessages((prev) => [...prev, userMsg]);

    let convoId = activeConversationId;
    
    // 2. If it's a new chat, create the conversation first in Neon DB
    if (!convoId) {
      try {
        const result = await createConversation(textToSend, model);
        convoId = result.conversationId;
        setActiveConversationId(convoId);
      } catch (err) {
        console.error("Failed to create conversation:", err);
        isStreamingRef.current = false;
        setIsStreaming(false);
        return;
      }
    } else {
      // Add message to existing conversation in Neon DB
      try {
        await addMessage(convoId, textToSend, "user");
      } catch (err) {
        console.error("Failed to add user message:", err);
      }
    }

    // 3. Trigger streaming assistant message
    try {
      const abortController = new AbortController();
      abortControllerRef.current = abortController;

      // Add a placeholder assistant message
      const assistantMsgId = Math.random().toString();
      setMessages((prev) => [...prev, { id: assistantMsgId, role: "assistant", content: "" }]);

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: convoId }),
        signal: abortController.signal,
      });

      if (!response.ok) {
        throw new Error("Failed to start chat streaming");
      }

      if (!response.body) {
        throw new Error("Response body is null — streaming not supported");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let streamContent = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = decoder.decode(value, { stream: true });
        streamContent += text;

        // Update placeholder assistant message content
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMsgId ? { ...msg, content: streamContent } : msg
          )
        );
      }

    } catch (err) {
      if (err.name === "AbortError") {
        console.log("Streaming aborted by user");
      } else {
        console.error("Streaming error:", err);
      }
    } finally {
      isStreamingRef.current = false;
      setIsStreaming(false);
      loadConversations();
    }
  };

  const handleSelectPrompt = (promptText) => {
    setInput(promptText);
    handleSendMessage(promptText);
  };

  const handleNewChat = () => {
    setActiveConversationId(null);
    setMessages([]);
  };

  if (!isLoaded) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#171717] text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="size-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <span className="text-sm font-medium text-muted-foreground">Loading your workspace...</span>
        </div>
      </div>
    );
  }

  if (!isSignedIn) {
    return <RedirectToSignIn />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      {/* Sidebar collapsible panel */}
      {sidebarOpen && (
        <Sidebar
          conversations={conversations}
          activeConversationId={activeConversationId}
          onSelectConversation={setActiveConversationId}
          onNewChat={handleNewChat}
          onOpenSettings={() => setSettingsOpen(true)}
          onRefresh={loadConversations}
        />
      )}

      {/* Main chat window */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Header toolbar */}
        <header className="flex items-center justify-between px-4 py-2 border-b border-border/10 bg-background select-none shrink-0 h-[60px]">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-accent/40 rounded-xl text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
              title={sidebarOpen ? "Close sidebar" : "Open sidebar"}
            >
              {sidebarOpen ? <PanelLeftClose className="size-5" /> : <PanelLeft className="size-5" />}
            </button>
            <ModelSelector activeModel={model} onModelChange={setModel} />
          </div>
        </header>

        {/* Conversation flow container */}
        <div className="flex-1 overflow-y-auto px-4">
          <div className="max-w-3xl mx-auto flex flex-col min-h-full py-4">
            {messages.length === 0 ? (
              <WelcomeScreen onSelectPrompt={handleSelectPrompt} />
            ) : (
              <div className="divide-y divide-border/10 flex-1">
                {messages.map((msg, index) => (
                  <MessageBubble
                    key={msg.id || index}
                    message={msg}
                    isStreaming={isStreaming && index === messages.length - 1 && msg.role === "assistant"}
                  />
                ))}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input box */}
        <div className="shrink-0 bg-gradient-to-t from-background via-background to-transparent pt-4">
          <ChatInput
            value={input}
            onChange={setInput}
            onSubmit={() => handleSendMessage()}
            onStop={handleStopGeneration}
            isStreaming={isStreaming}
            disabled={false}
          />
        </div>
      </main>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onConversationsCleared={() => {
          handleNewChat();
          loadConversations();
        }}
      />
    </div>
  );
}
