"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, Users, Plus, FolderOpen, ChevronRight } from "lucide-react";
import type { TeamView } from "@/types";

export default function TeamsPage() {
  const [teams, setTeams] = useState<TeamView[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newTeamName, setNewTeamName] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetch("/api/teams")
      .then((r) => r.json())
      .then((d) => setTeams(Array.isArray(d) ? d : []))
      .catch(() => setTeams([]))
      .finally(() => setIsLoading(false));
  }, []);

  const createTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName.trim()) return;
    setIsCreating(true);
    try {
      const res = await fetch("/api/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newTeamName.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");
      setTeams((prev) => [data, ...prev]);
      setNewTeamName("");
      setDialogOpen(false);
      toast({ title: "Team created", description: `${data.name} is ready` });
    } catch (err: unknown) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed",
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground/60" />
          <p className="text-sm text-muted-foreground/60">Loading teams...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Teams</h1>
          <p className="text-sm text-muted-foreground/70 mt-1">
            Collaborate on problems with your team
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="h-10 text-sm gap-1.5">
              <Plus className="h-4 w-4" />
              New Team
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-base">Create Team</DialogTitle>
            </DialogHeader>
            <form onSubmit={createTeam} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="team-name" className="text-xs font-semibold">
                  Team name
                </Label>
                <Input
                  id="team-name"
                  placeholder="e.g. Product Team"
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  autoFocus
                  className="h-11 border-border/60 focus:border-primary"
                />
              </div>
              <Button
                type="submit"
                className="w-full h-10"
                disabled={isCreating || !newTeamName.trim()}
              >
                {isCreating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Team
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {teams.length === 0 ? (
        <Card className="border-dashed border-2 border-border/40 bg-card/10 py-16 text-center">
          <CardContent className="flex flex-col items-center gap-4">
            <div className="p-4 rounded-2xl bg-muted/50 border border-border/20">
              <Users className="h-8 w-8 text-muted-foreground/40" />
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold text-sm">No teams yet</h3>
              <p className="text-xs text-muted-foreground/60 max-w-sm mx-auto">
                Create a team to collaborate on problems. Requires an Enterprise subscription.
              </p>
            </div>
            <Button size="sm" onClick={() => setDialogOpen(true)}>
              <Plus className="h-3.5 w-3.5 mr-1.5" />
              Create Team
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3 stagger-children">
          {teams.map((team) => {
            const myRole = team.members.find((m) => m.user)?.role ?? "VIEWER";
            return (
              <Link
                key={team.id}
                href={`/dashboard/teams/${team.id}`}
                className="block cursor-pointer group"
              >
                <Card className="bg-card/50 border border-border/40 hover:border-primary/20 hover:shadow-sm transition-all duration-200 relative overflow-hidden press-lift">
                  <CardHeader className="pb-3 pt-5 px-5">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base font-bold tracking-tight group-hover:text-primary transition-colors">
                        {team.name}
                      </CardTitle>
                      <ChevronRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-muted-foreground/60 transition-all" />
                    </div>
                  </CardHeader>
                  <CardContent className="px-5 pb-5">
                    <div className="flex items-center gap-5 text-xs text-muted-foreground/70">
                      <span className="flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5" />
                        {team.members.length} member{team.members.length !== 1 ? "s" : ""}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <FolderOpen className="h-3.5 w-3.5" />
                        {team._count.problems} problem{team._count.problems !== 1 ? "s" : ""}
                      </span>
                      <span className="ml-auto text-[10px] font-semibold uppercase bg-muted/50 border border-border/30 px-2 py-0.5 rounded-full">
                        {myRole.toLowerCase()}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
