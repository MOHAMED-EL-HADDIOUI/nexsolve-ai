"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import {
  Loader2,
  Lightbulb,
  Brain,
  Target,
  Users as UsersIcon,
  Trophy,
  ArrowLeft,
  Sparkles,
} from "lucide-react";

export default function NewProblemPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({ title: "", description: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch("/api/problems", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        toast({
          title: "Error",
          description: data.error || "Failed to create problem",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Problem created",
        description: "AI has started decomposing your problem",
      });

      router.push(`/dashboard/problems/${data.id}`);
    } catch {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const tips = [
    { icon: Target, text: "Be specific about your goals and constraints" },
    { icon: Brain, text: "Include relevant context and background information" },
    { icon: UsersIcon, text: "Mention any stakeholders or dependencies" },
    { icon: Trophy, text: "Describe what success looks like" },
  ];

  return (
    <div className="p-5 sm:p-6 lg:p-8 max-w-3xl mx-auto animate-fade-up">
      {/* Back */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-1.5 text-xs text-muted-foreground/70 hover:text-foreground transition-colors mb-5 group cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" />
        Back
      </button>

      <div className="mb-7 space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">New Problem</h1>
        <p className="text-sm text-muted-foreground/70">
          Describe your problem and let AI break it down into manageable parts
        </p>
      </div>

      <Card className="border-border/40 bg-card/50 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 shadow-sm">
              <Brain className="h-4 w-4 text-white" />
            </div>
            Problem Details
          </CardTitle>
          <CardDescription className="text-xs">
            Provide a clear title and detailed description of the problem you want to solve
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="title" className="text-xs font-semibold">
                Problem Title
              </Label>
              <Input
                id="title"
                placeholder="e.g., Launch new product in Q2"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                disabled={isLoading}
                className="h-11 border-border/60 focus:border-primary transition-all"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-xs font-semibold">
                Problem Description
              </Label>
              <Textarea
                id="description"
                placeholder="Describe your problem in detail. Include context, constraints, goals, and any relevant information..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
                disabled={isLoading}
                rows={9}
                className="resize-none border-border/60 focus:border-primary transition-all"
              />
              <p className="text-xs text-muted-foreground/50">
                The more detail you provide, the better the AI decomposition
              </p>
            </div>

            <div className="flex gap-3 pt-1">
              <Button
                type="submit"
                disabled={isLoading}
                className="flex-1 h-11 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 shadow-md hover:shadow-lg transition-all font-semibold text-sm gap-1.5"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Analyzing with AI...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Create & Decompose Problem
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                disabled={isLoading}
                className="border-border/60 hover:border-primary/30"
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Tips */}
      <div className="mt-6 p-5 rounded-xl bg-muted/20 border border-border/30">
        <h3 className="font-semibold text-xs flex items-center gap-2 mb-3.5 uppercase tracking-wider text-muted-foreground/70">
          <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
          Tips for better results
        </h3>
        <div className="space-y-2.5">
          {tips.map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-2.5 text-xs text-muted-foreground/70">
              <Icon className="h-3.5 w-3.5 text-muted-foreground/40 shrink-0" />
              {text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
