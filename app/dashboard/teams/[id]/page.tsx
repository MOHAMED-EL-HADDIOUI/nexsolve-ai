"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/components/ui/use-toast";
import { useSession } from "next-auth/react";
import { Loader2, UserPlus, Trash2, Crown, Edit3, Eye, Users } from "lucide-react";
import { CustomPromptsPanel } from "@/components/teams/custom-prompts-panel";
import type { TeamView, CustomPromptView, TeamRole } from "@/types";

const ROLE_STYLES: Record<string, { icon: React.ReactNode; bg: string }> = {
  OWNER: {
    icon: <Crown className="h-3.5 w-3.5 text-yellow-500" />,
    bg: "bg-yellow-500/10 border-yellow-500/20",
  },
  EDITOR: {
    icon: <Edit3 className="h-3.5 w-3.5 text-blue-500" />,
    bg: "bg-blue-500/10 border-blue-500/20",
  },
  VIEWER: {
    icon: <Eye className="h-3.5 w-3.5 text-muted-foreground" />,
    bg: "bg-muted/30 border-border/30",
  },
};

export default function TeamDetailPage() {
  const params = useParams();
  const { data: session } = useSession();
  const { toast } = useToast();
  const [team, setTeam] = useState<TeamView | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"EDITOR" | "VIEWER">("VIEWER");
  const [isInviting, setIsInviting] = useState(false);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [customPrompts, setCustomPrompts] = useState<CustomPromptView[]>([]);

  const fetchTeam = useCallback(async () => {
    try {
      const [teamRes, promptsRes] = await Promise.all([
        fetch(`/api/teams/${params.id}`),
        fetch(`/api/teams/${params.id}/prompts`),
      ]);
      if (!teamRes.ok) throw new Error("Failed");
      setTeam(await teamRes.json());
      if (promptsRes.ok) {
        const { prompts } = await promptsRes.json();
        setCustomPrompts(prompts ?? []);
      }
    } catch {
      toast({ title: "Error", description: "Failed to load team", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  }, [params.id, toast]);

  useEffect(() => {
    fetchTeam();
  }, [params.id, fetchTeam]);

  const myRole = team?.members.find((m) => m.user.id === session?.user?.id)?.role;
  const isAdmin = myRole === "OWNER";
  const initials =
    team?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) ?? "T";

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsInviting(true);
    try {
      const res = await fetch(`/api/teams/${params.id}/invite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: inviteEmail, role: inviteRole }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");
      setInviteEmail("");
      setInviteDialogOpen(false);
      toast({ title: "Invite sent", description: `Invitation sent to ${inviteEmail}` });
      fetchTeam();
    } catch (err: unknown) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed",
        variant: "destructive",
      });
    } finally {
      setIsInviting(false);
    }
  };

  const handleRemoveMember = async (userId: string) => {
    try {
      const res = await fetch(`/api/teams/${params.id}/members/${userId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed");
      setTeam((prev) =>
        prev ? { ...prev, members: prev.members.filter((m) => m.user.id !== userId) } : prev
      );
      toast({ title: "Member removed" });
    } catch {
      toast({ title: "Error", description: "Failed to remove member", variant: "destructive" });
    }
  };

  const handleRoleChange = async (userId: string, newRole: TeamRole) => {
    try {
      const res = await fetch(`/api/teams/${params.id}/members/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      });
      if (!res.ok) throw new Error("Failed");
      setTeam((prev) =>
        prev
          ? {
              ...prev,
              members: prev.members.map((m) =>
                m.user.id === userId ? { ...m, role: newRole } : m
              ),
            }
          : prev
      );
      toast({ title: "Role updated" });
    } catch {
      toast({ title: "Error", description: "Failed to update role", variant: "destructive" });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground/60" />
      </div>
    );
  }

  if (!team)
    return <div className="text-center py-16 text-muted-foreground/70">Team not found</div>;

  return (
    <div className="p-5 sm:p-6 lg:p-8 max-w-3xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white font-bold text-lg shadow-sm">
            {initials}
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">{team.name}</h1>
            <p className="text-sm text-muted-foreground/70">
              {team.members.length} members · {team._count.problems} problems
            </p>
          </div>
        </div>
        {isAdmin && (
          <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-1.5">
                <UserPlus className="h-4 w-4" /> Invite
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="text-base">Invite to {team.name}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleInvite} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="invite-email" className="text-xs font-semibold">
                    Email
                  </Label>
                  <Input
                    id="invite-email"
                    type="email"
                    placeholder="colleague@company.com"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    required
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="invite-role" className="text-xs font-semibold">
                    Role
                  </Label>
                  <Select
                    value={inviteRole}
                    onValueChange={(v) => setInviteRole(v as "EDITOR" | "VIEWER")}
                  >
                    <SelectTrigger id="invite-role">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EDITOR">Editor — can create & edit</SelectItem>
                      <SelectItem value="VIEWER">Viewer — read only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="w-full" disabled={isInviting}>
                  {isInviting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Send Invite
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Members */}
      <Card className="border-border/40 bg-card/50 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <Users className="h-4 w-4 text-primary" />
            Members
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 pt-1">
          {team.members.map((member) => {
            const roleStyle = ROLE_STYLES[member.role] ?? ROLE_STYLES.VIEWER;
            return (
              <div
                key={member.user.id}
                className="flex items-center gap-3.5 p-3 rounded-lg hover:bg-muted/30 transition-colors border border-transparent hover:border-border/20"
              >
                <Avatar className="h-9 w-9 shrink-0 ring-2 ring-border/20">
                  <AvatarImage src={member.user.image ?? undefined} />
                  <AvatarFallback className="text-xs font-semibold">
                    {member.user.name?.[0] ?? "?"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm">{member.user.name ?? "Unknown"}</p>
                  <p className="text-xs text-muted-foreground/60 truncate">{member.user.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  {isAdmin && member.role !== "OWNER" ? (
                    <Select
                      value={member.role}
                      onValueChange={(v) => handleRoleChange(member.user.id, v as TeamRole)}
                    >
                      <SelectTrigger className="h-7 text-xs w-24 border-border/40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="EDITOR">Editor</SelectItem>
                        <SelectItem value="VIEWER">Viewer</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${roleStyle.bg}`}
                    >
                      {roleStyle.icon}
                      {member.role.toLowerCase()}
                    </span>
                  )}
                  {(isAdmin || member.user.id === session?.user?.id) && member.role !== "OWNER" && (
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 text-destructive/50 hover:text-destructive"
                      onClick={() => handleRemoveMember(member.user.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Custom Prompts */}
      <Card className="border-border/40 bg-card/50 shadow-sm">
        <CardContent className="pt-5">
          <CustomPromptsPanel
            teamId={team.id}
            initialPrompts={customPrompts}
            canWrite={myRole === "OWNER" || myRole === "EDITOR"}
          />
        </CardContent>
      </Card>
    </div>
  );
}
