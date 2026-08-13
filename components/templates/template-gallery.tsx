"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Loader2,
  Search,
  Users,
  Sparkles,
  Briefcase,
  Settings,
  ClipboardList,
  User,
  Folder,
} from "lucide-react";

interface Template {
  id: string;
  title: string;
  description: string;
  category: string;
  isOfficial: boolean;
  usageCount: number;
  author: {
    id: string;
    name: string | null;
    image: string | null;
  } | null;
  createdAt: string;
}

export function TemplateGallery() {
  const router = useRouter();
  const { toast } = useToast();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUsing, setIsUsing] = useState<string | null>(null);
  const [category, setCategory] = useState<string>("all");
  const [search, setSearch] = useState("");

  const fetchTemplates = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (category !== "all") {
        params.append("category", category);
      }
      if (search) {
        params.append("search", search);
      }

      const response = await fetch(`/api/templates?${params.toString()}`);
      if (!response.ok) throw new Error("Failed to fetch templates");

      const data = await response.json();
      setTemplates(data.templates || []);
    } catch (_error) {
      toast({
        title: "Error",
        description: "Failed to load templates",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [category, search, toast]);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  const handleUseTemplate = async (templateId: string) => {
    setIsUsing(templateId);
    try {
      const response = await fetch(`/api/templates/${templateId}/use`, {
        method: "POST",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to use template");
      }

      const problem = await response.json();

      toast({
        title: "Success",
        description: "Problem created from template",
      });

      // Navigate to the new problem
      router.push(`/dashboard/problems/${problem.id}`);
    } catch (error: unknown) {
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to create problem from template",
        variant: "destructive",
      });
    } finally {
      setIsUsing(null);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Business":
        return <Briefcase className="h-4 w-4" />;
      case "Technical":
        return <Settings className="h-4 w-4" />;
      case "Project":
        return <ClipboardList className="h-4 w-4" />;
      case "Personal":
        return <User className="h-4 w-4" />;
      default:
        return <Folder className="h-4 w-4" />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search templates..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-full sm:w-[200px]">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="Business">
              <span className="flex items-center gap-2">
                <Briefcase className="h-3.5 w-3.5 text-muted-foreground" /> Business
              </span>
            </SelectItem>
            <SelectItem value="Technical">
              <span className="flex items-center gap-2">
                <Settings className="h-3.5 w-3.5 text-muted-foreground" /> Technical
              </span>
            </SelectItem>
            <SelectItem value="Project">
              <span className="flex items-center gap-2">
                <ClipboardList className="h-3.5 w-3.5 text-muted-foreground" /> Project
              </span>
            </SelectItem>
            <SelectItem value="Personal">
              <span className="flex items-center gap-2">
                <User className="h-3.5 w-3.5 text-muted-foreground" /> Personal
              </span>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Template Grid */}
      {templates.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No templates found</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {templates.map((template) => (
            <Card key={template.id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
                      {getCategoryIcon(template.category)}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{template.title}</CardTitle>
                      <CardDescription className="text-xs mt-1">
                        {template.category}
                      </CardDescription>
                    </div>
                  </div>
                  {template.isOfficial && (
                    <Badge variant="secondary" className="flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      Official
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                <p className="text-sm text-muted-foreground mb-4 flex-1">{template.description}</p>

                <div className="flex items-center justify-between pt-4 border-t">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Users className="h-3 w-3" />
                    {template.usageCount} uses
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleUseTemplate(template.id)}
                    disabled={isUsing === template.id}
                  >
                    {isUsing === template.id ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      "Use Template"
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
