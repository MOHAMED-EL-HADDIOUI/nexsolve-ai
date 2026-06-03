"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import {
  Loader2,
  Lightbulb,
  Brain,
  Target,
  Users as UsersIcon,
  Trophy,
  ArrowLeft,
} from "lucide-react";

export default function NewProblemPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
  });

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
        title: "Success",
        description: "Problem created and decomposed by AI",
      });

      router.push(`/dashboard/problems/${data.id}`);
    } catch (error) {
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
    {
      icon: Target,
      text: "Be specific about your goals and constraints",
    },
    {
      icon: Brain,
      text: "Include relevant context and background information",
    },
    {
      icon: UsersIcon,
      text: "Mention any stakeholders or dependencies",
    },
    {
      icon: Trophy,
      text: "Describe what success looks like",
    },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-3xl mx-auto animate-fade-up">
      {/* Back button */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6 group"
      >
        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
        Back
      </button>

      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">
          Create New Problem
        </h1>
        <p className="text-muted-foreground">
          Describe your problem and let AI break it down into manageable parts
        </p>
      </div>

      <Card className="border-border/50 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500">
              <Brain className="h-4 w-4 text-white" />
            </div>
            Problem Details
          </CardTitle>
          <CardDescription>
            Provide a clear title and detailed description of the problem you
            want to solve
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title" className="font-medium">
                Problem Title
              </Label>
              <Input
                id="title"
                placeholder="e.g., Launch new product in Q2"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                required
                disabled={isLoading}
                className="h-11 border-border/60 focus:border-primary"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="font-medium">
                Problem Description
              </Label>
              <Textarea
                id="description"
                placeholder="Describe your problem in detail. Include context, constraints, goals, and any relevant information..."
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                required
                disabled={isLoading}
                rows={10}
                className="resize-none border-border/60 focus:border-primary"
              />
              <p className="text-xs text-muted-foreground">
                The more detail you provide, the better AI can decompose your
                problem
              </p>
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                type="submit"
                disabled={isLoading}
                className="flex-1 h-11 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 shadow-md hover:shadow-lg transition-all font-semibold"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing with AI...
                  </>
                ) : (
                  "Create & Decompose Problem"
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                disabled={isLoading}
                className="border-border/60 hover:border-primary/40"
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Tips section */}
      <div className="mt-8 p-6 rounded-xl bg-muted/40 border border-border/30">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-amber-100 dark:bg-amber-900/40">
            <Lightbulb className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </div>
          Tips for better results
        </h3>
        <ul className="space-y-3">
          {tips.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-sm text-muted-foreground">
              <Icon className="h-4 w-4 text-muted-foreground/60 shrink-0" />
              {text}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
