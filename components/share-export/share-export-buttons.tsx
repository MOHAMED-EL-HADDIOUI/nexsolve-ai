"use client";

import { useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Share2,
  Copy,
  Download,
  Loader2,
  Check,
  ExternalLink,
} from "lucide-react";

interface ShareExportButtonsProps {
  problemId: string;
  problemTitle: string;
  shareToken?: string | null;
  isPublic?: boolean;
}

export function ShareExportButtons({
  problemId,
  problemTitle,
  shareToken: initialShareToken,
  isPublic: initialIsPublic,
}: ShareExportButtonsProps) {
  const { toast } = useToast();
  const [shareToken, setShareToken] = useState(initialShareToken);
  const [isPublic, setIsPublic] = useState(initialIsPublic || false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRevoking, setIsRevoking] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const shareUrl = shareToken
    ? `${window.location.origin}/share/${shareToken}`
    : "";

  const handleGenerateLink = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch(`/api/problems/${problemId}/share`, {
        method: "POST",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to generate share link");
      }

      const data = await response.json();
      setShareToken(data.shareToken);
      setIsPublic(true);

      toast({
        title: "Share link created",
        description: "Your problem is now publicly accessible",
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to generate share link";
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRevokeLink = async () => {
    setIsRevoking(true);
    try {
      const response = await fetch(`/api/problems/${problemId}/share`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to revoke share link");
      }

      setShareToken(null);
      setIsPublic(false);

      toast({
        title: "Share link revoked",
        description: "Your problem is no longer publicly accessible",
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to revoke share link";
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsRevoking(false);
    }
  };

  const handleCopyLink = async () => {
    if (!shareUrl) return;

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast({
        title: "Copied!",
        description: "Share link copied to clipboard",
      });

      setTimeout(() => setCopied(false), 2000);
    } catch (_error) {
      toast({
        title: "Error",
        description: "Failed to copy link",
        variant: "destructive",
      });
    }
  };

  const handleExport = async (format: "markdown" | "json" | "pdf") => {
    setIsExporting(true);
    try {
      const response = await fetch(
        `/api/problems/${problemId}/export?format=${format}`
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to export");
      }

      // Download the file
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${problemTitle.replace(/[^a-z0-9]/gi, "_")}.${format === "markdown" ? "md" : format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Export successful",
        description: `Problem exported as ${format.toUpperCase()}`,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to export problem";
      toast({
        title: "Export failed",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex gap-2">
      {/* Share Dialog */}
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            <Share2 className="mr-2 h-4 w-4" />
            Share
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share Problem</DialogTitle>
            <DialogDescription>
              Create a public link to share this problem with anyone
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Enable public link</Label>
                <p className="text-xs text-muted-foreground">
                  Anyone with the link can view this problem
                </p>
              </div>
              <Switch
                checked={isPublic}
                onCheckedChange={(checked) => {
                  if (checked) {
                    handleGenerateLink();
                  } else {
                    handleRevokeLink();
                  }
                }}
                disabled={isGenerating || isRevoking}
              />
            </div>

            {isPublic && shareUrl && (
              <div className="space-y-2">
                <Label>Share link</Label>
                <div className="flex gap-2">
                  <Input value={shareUrl} readOnly className="flex-1" />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={handleCopyLink}
                  >
                    {copied ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    asChild
                  >
                    <a href={shareUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </Button>
                </div>
              </div>
            )}

            {isPublic && (
              <Button
                variant="destructive"
                onClick={handleRevokeLink}
                disabled={isRevoking}
                className="w-full"
              >
                {isRevoking ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Revoking...
                  </>
                ) : (
                  "Revoke Link"
                )}
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Export Dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" disabled={isExporting}>
            {isExporting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Download className="mr-2 h-4 w-4" />
            )}
            Export
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => handleExport("markdown")}>
            Export as Markdown
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleExport("json")}>
            Export as JSON
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => handleExport("pdf")}
            disabled
            className="text-muted-foreground"
          >
            Export as PDF (Coming Soon)
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
