"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Search, FolderOpen, Loader2 } from "lucide-react";
import { useDebounce } from "@/lib/hooks/use-debounce";

interface SearchResult {
  id: string;
  title: string;
  description: string;
  status: string;
  updatedAt: string;
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const router = useRouter();
  const debouncedQuery = useDebounce(query, 300);

  // Global ⌘K / Ctrl+K shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setResults([]);
      setSelectedIdx(0);
    }
  }, [open]);

  useEffect(() => {
    if (!debouncedQuery) {
      setResults([]);
      return;
    }
    setIsSearching(true);
    fetch(`/api/search?q=${encodeURIComponent(debouncedQuery)}&pageSize=8`)
      .then((r) => r.json())
      .then((d) => setResults(d.problems ?? []))
      .catch(() => setResults([]))
      .finally(() => setIsSearching(false));
  }, [debouncedQuery]);

  const navigate = useCallback(
    (id: string) => {
      setOpen(false);
      router.push(`/dashboard/problems/${id}`);
    },
    [router]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIdx((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && results[selectedIdx]) {
      navigate(results[selectedIdx].id);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-3 py-1.5 text-sm text-muted-foreground border rounded-lg hover:bg-muted/50 transition-colors min-w-[160px]"
      >
        <Search className="h-3.5 w-3.5" />
        Search...
        <kbd className="ml-auto text-xs bg-muted px-1.5 py-0.5 rounded font-mono">⌘K</kbd>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="p-0 max-w-xl overflow-hidden">
          <div className="flex items-center border-b px-4 py-3 gap-3">
            {isSearching ? (
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground shrink-0" />
            ) : (
              <Search className="h-4 w-4 text-muted-foreground shrink-0" />
            )}
            <Input
              className="border-0 focus-visible:ring-0 p-0 h-auto text-base placeholder:text-muted-foreground"
              placeholder="Search problems..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedIdx(0);
              }}
              onKeyDown={handleKeyDown}
              autoFocus
            />
          </div>

          {results.length > 0 && (
            <ul className="py-2 max-h-80 overflow-auto">
              {results.map((r, i) => (
                <li key={r.id}>
                  <button
                    className={`w-full flex items-start gap-3 px-4 py-3 text-left transition-colors ${
                      i === selectedIdx ? "bg-muted" : "hover:bg-muted/50"
                    }`}
                    onClick={() => navigate(r.id)}
                    onMouseEnter={() => setSelectedIdx(i)}
                  >
                    <FolderOpen className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                    <div className="min-w-0">
                      <p className="font-medium text-sm truncate">{r.title}</p>
                      <p className="text-xs text-muted-foreground truncate">{r.description}</p>
                    </div>
                    <span className="ml-auto text-xs text-muted-foreground capitalize shrink-0">
                      {r.status.toLowerCase().replace("_", " ")}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {query && !isSearching && results.length === 0 && (
            <div className="py-10 text-center text-sm text-muted-foreground">
              No problems found for &ldquo;{query}&rdquo;
            </div>
          )}

          {!query && (
            <div className="py-6 text-center text-sm text-muted-foreground">
              Type to search your problems
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
