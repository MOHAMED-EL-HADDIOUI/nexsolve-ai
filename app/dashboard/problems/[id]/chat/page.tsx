"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Send, Loader2, Bot, User, Sparkles } from "lucide-react";
import ReactMarkdown from "react-markdown";
import type { ProblemNode } from "@/types";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface NodeOption {
  id: string;
  title: string;
  depth: number;
}

function flattenNodes(node: ProblemNode, depth = 0): NodeOption[] {
  const result: NodeOption[] = [{ id: node.id, title: node.title, depth }];
  if (node.children) {
    for (const child of node.children) {
      result.push(...flattenNodes(child, depth + 1));
    }
  }
  return result;
}

export default function ProblemChatPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const problemId = params.id as string;

  const [problemTitle, setProblemTitle] = useState("");
  const [nodeOptions, setNodeOptions] = useState<NodeOption[]>([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string>("__root__");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [blocked, setBlocked] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    async function loadProblem() {
      try {
        const res = await fetch(`/api/problems/${problemId}`);
        if (!res.ok) {
          if (res.status === 403) { setBlocked(true); return; }
          throw new Error("Failed");
        }
        const data = await res.json();
        setProblemTitle(data.title);
        setNodeOptions(flattenNodes(data.treeData));
      } catch {
        toast({ title: "Failed to load problem", variant: "destructive" });
      }
    }
    loadProblem();
  }, [problemId, toast]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if (!text || sending) return;

    const userMsg: Message = { role: "user", content: text };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput("");
    setSending(true);

    try {
      const res = await fetch(`/api/problems/${problemId}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages,
          nodeId: selectedNodeId === "__root__" ? undefined : selectedNodeId,
          conversationId,
        }),
      });

      if (res.status === 403) {
        setBlocked(true);
        setMessages((prev) => prev.slice(0, -1));
        return;
      }

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Failed");
      }

      const data = await res.json();
      setConversationId(data.conversationId);
      setMessages((prev) => [...prev, { role: "assistant", content: data.content }]);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to send message";
      toast({ title: message, variant: "destructive" });
      setMessages((prev) => prev.slice(0, -1));
      setInput(text);
    } finally {
      setSending(false);
      textareaRef.current?.focus();
    }
  }, [input, sending, messages, problemId, selectedNodeId, conversationId, toast]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (blocked) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-20 gap-4">
        <Sparkles className="h-12 w-12 text-muted-foreground" />
        <h2 className="text-xl font-semibold">Pro feature</h2>
        <p className="text-muted-foreground text-center max-w-sm">
          AI Chat requires a Pro or Enterprise subscription.
        </p>
        <Button onClick={() => router.push("/pricing")}>Upgrade to Pro</Button>
        <Button variant="ghost" onClick={() => router.back()}>Go back</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] max-h-screen">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b bg-background shrink-0">
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{problemTitle || "Loading…"}</p>
          <p className="text-xs text-muted-foreground">AI Chat</p>
        </div>
        <div className="shrink-0">
          <Select value={selectedNodeId} onValueChange={setSelectedNodeId}>
            <SelectTrigger className="h-8 text-xs w-52">
              <SelectValue placeholder="Focus on node…" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__root__">Entire problem</SelectItem>
              {nodeOptions.map((n) => (
                <SelectItem key={n.id} value={n.id}>
                  {"  ".repeat(n.depth)}{n.depth > 0 ? "↳ " : ""}{n.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
            <Bot className="h-10 w-10 text-muted-foreground" />
            <p className="text-sm font-medium">Ask anything about this problem</p>
            <p className="text-xs text-muted-foreground max-w-sm">
              The AI has full context of your problem tree. Select a specific node above to focus on it.
            </p>
            <div className="flex flex-wrap gap-2 justify-center mt-2">
              {[
                "What's the hardest part of this problem?",
                "What risks should I watch out for?",
                "Suggest an implementation order",
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setInput(suggestion)}
                  className="text-xs border rounded-full px-3 py-1 hover:bg-muted transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {msg.role === "assistant" && (
              <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                <Bot className="h-4 w-4 text-primary" />
              </div>
            )}
            <Card
              className={`max-w-[75%] ${
                msg.role === "user"
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-muted/50"
              }`}
            >
              <CardContent className="p-3 text-sm">
                {msg.role === "assistant" ? (
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                )}
              </CardContent>
            </Card>
            {msg.role === "user" && (
              <div className="h-7 w-7 rounded-full bg-muted flex items-center justify-center shrink-0 mt-0.5">
                <User className="h-4 w-4" />
              </div>
            )}
          </div>
        ))}

        {sending && (
          <div className="flex gap-3 justify-start">
            <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Bot className="h-4 w-4 text-primary" />
            </div>
            <Card className="bg-muted/50">
              <CardContent className="p-3">
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              </CardContent>
            </Card>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="shrink-0 border-t bg-background px-4 py-3">
        {conversationId && (
          <p className="text-xs text-muted-foreground mb-2">
            Conversation saved{" "}
            <Badge variant="outline" className="text-xs ml-1">
              {messages.filter((m) => m.role === "assistant").length} responses
            </Badge>
          </p>
        )}
        <div className="flex gap-2 items-end">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask the AI… (Enter to send, Shift+Enter for new line)"
            rows={2}
            className="flex-1 resize-none rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring min-h-[40px] max-h-32"
            disabled={sending}
          />
          <Button
            size="icon"
            onClick={handleSend}
            disabled={sending || !input.trim()}
            className="h-10 w-10 shrink-0"
            aria-label="Send message"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </div>
  );
}
