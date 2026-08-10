"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  FileText,
  Image as ImageIcon,
  File,
  Download,
  Trash2,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface AttachmentUser {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
}

interface AttachmentView {
  id: string;
  filename: string;
  url: string;
  size: number;
  mimeType: string;
  uploadedBy: AttachmentUser;
  createdAt: string;
}

interface AttachmentListProps {
  problemId: string;
  nodeId?: string;
  onDelete?: () => void;
}

export function AttachmentList({
  problemId,
  nodeId,
  onDelete,
}: AttachmentListProps) {
  const { data: session } = useSession();
  const { toast } = useToast();
  const [attachments, setAttachments] = useState<AttachmentView[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchAttachments = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      params.append("problemId", problemId);
      if (nodeId) {
        params.append("nodeId", nodeId);
      }

      const response = await fetch(`/api/attachments?${params.toString()}`);
      if (!response.ok) throw new Error("Failed to fetch attachments");

      const data = await response.json();
      setAttachments(data.attachments || []);
    } catch (_error) {
      toast({
        title: "Error",
        description: "Failed to load attachments",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [problemId, nodeId, toast]);

  useEffect(() => {
    fetchAttachments();

    const handleRefresh = () => {
      fetchAttachments();
    };

    window.addEventListener("attachments-updated", handleRefresh);

    return () => {
      window.removeEventListener("attachments-updated", handleRefresh);
    };
  }, [fetchAttachments]);

  const handleDelete = async (id: string) => {
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/attachments/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to delete attachment");
      }

      toast({
        title: "Success",
        description: "Attachment deleted successfully",
      });

      // Refresh list
      await fetchAttachments();

      if (onDelete) {
        onDelete();
      }
    } catch (error: unknown) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete attachment",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
      setDeleteId(null);
    }
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith("image/")) {
      return <ImageIcon className="h-8 w-8 text-blue-500" />;
    }
    if (mimeType === "application/pdf") {
      return <FileText className="h-8 w-8 text-red-500" />;
    }
    return <File className="h-8 w-8 text-gray-500" />;
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const canDelete = (attachment: AttachmentView): boolean => {
    return attachment.uploadedBy.id === session?.user?.id;
  };

  const isImage = (mimeType: string): boolean => {
    return mimeType.startsWith("image/");
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (attachments.length === 0) {
    return (
      <div className="text-center py-8 text-sm text-muted-foreground">
        No attachments yet
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3">
        {attachments.map((attachment) => (
          <div
            key={attachment.id}
            className="flex items-start gap-3 p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
          >
            <div className="flex-shrink-0">
              {getFileIcon(attachment.mimeType)}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {attachment.filename}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatFileSize(attachment.size)} •{" "}
                    {formatDistanceToNow(new Date(attachment.createdAt), {
                      addSuffix: true,
                    })}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Uploaded by {attachment.uploadedBy.name || "Unknown"}
                  </p>
                </div>

                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    asChild
                  >
                    <a
                      href={attachment.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      download={attachment.filename}
                    >
                      <Download className="h-4 w-4" />
                    </a>
                  </Button>

                  {isImage(attachment.mimeType) && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      asChild
                    >
                      <a
                        href={attachment.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </Button>
                  )}

                  {canDelete(attachment) && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                      onClick={() => setDeleteId(attachment.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>

              {/* Image preview for image files */}
              {isImage(attachment.mimeType) && (
                <div className="relative mt-2 h-48">
                  <Image
                    src={attachment.url}
                    alt={attachment.filename}
                    fill
                    className="object-contain rounded border"
                    sizes="(max-width: 768px) 100vw, 384px"
                  />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Attachment</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this attachment? This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && handleDelete(deleteId)}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
