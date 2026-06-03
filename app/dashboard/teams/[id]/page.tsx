"use client";

import { useEffect, useState } from "react";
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
import { Loader2, UserPlus, Trash2, Crown, Edit3, Eye } from "lucide-react";
import { CustomPromptsPanel } from "@/components/teams/custom-prompts-panel";

interface Member {
  role: "OWNER" | "EDITOR" | "VIEWER";
  user: { id: string; name: string | null; email: string; image: string | null };
}

interface Team {
  id: string;
  name: string;
  members: Member[];
  _count: { problems: number };
}

interface CustomPrompt {
  id: string;
  name: string;
  description?: string | null;
  promptText: string;
  category: "decompose" | "solution" | "chat" | "general";
  createdAt: string;
}

const ROLE_ICONS = {
  OWNER: <Crown className="h-3 w-3 text-yellow-500" />,
  EDITOR: <Edit3 className="h-3 w-3 text-blue-500" />,
  VIEWER: <Eye className="h-3 w-3 text-gray-400" />,
};

export default function TeamDetailPage() {
  const params = useParams();
  const { data: session } = useSession();
  const { toast } = useToast();
  const [team, setTeam] = useState<Team | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"EDITOR" | "VIEWER">("VIEWER");
  const [isInviting, setIsInviting] = useState(false);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [customPrompts, setCustomPrompts] = useState<CustomPrompt[]>([]);

  const fetchTeam = async () => {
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
  };

  useEffect(() => { fetchTeam(); }, [params.id]);

  const myRole = team?.members.find((m) => m.user.id === session?.user?.id)?.role;
  const isAdmin = myRole === "OWNER";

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
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setIsInviting(false);
    }
  };

  const handleRemoveMember = async (userId: string) => {
    try {
      const res = await fetch(`/api/teams/${params.id}/members/${userId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to remove member");
      setTeam((prev) =>
        prev ? { ...prev, members: prev.members.filter((m) => m.user.id !== userId) } : prev
      );
      toast({ title: "Member removed" });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handleRoleChange = async (userId: string, newRole: "EDITOR" | "VIEWER") => {
    try {
      const res = await fetch(`/api/teams/${params.id}/members/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      });
      if (!res.ok) throw new Error("Failed to update role");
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
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!team) return <div className="text-center py-16 text-muted-foreground">Team not found</div>;

  return (
    <div className="container max-w-3xl py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{team.name}</h1>
          <p className="text-muted-foreground">
            {team.members.length} members · {team._count.problems} problems
          </p>
        </div>
        {isAdmin && (
          <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <UserPlus className="mr-2 h-4 w-4" />
                Invite Member
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Invite to {team.name}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleInvite} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="invite-email">Email address</Label>
                  <Input
                    id="invite-email"
                    type="email"
                    placeholder="colleague@company.com"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="invite-role">Role</Label>
                  <Select value={inviteRole} onValueChange={(v) => setInviteRole(v as any)}>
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
                  {isInviting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Send Invite
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <Card>
        <CardContent className="pt-6">
          <CustomPromptsPanel
            teamId={team.id}
            initialPrompts={customPrompts}
            canWrite={myRole === "OWNER" || myRole === "EDITOR"}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Members</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {team.members.map((member) => (
            <div key={member.user.id} className="flex items-center gap-3">
              <Avatar className="h-9 w-9">
                <AvatarImage src={member.user.image ?? undefined} />
                <AvatarFallback>{member.user.name?.[0] ?? "?"}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">{member.user.name ?? "Unknown"}</p>
                <p className="text-xs text-muted-foreground">{member.user.email}</p>
              </div>
              <div className="flex items-center gap-2">
                {isAdmin && member.role !== "OWNER" ? (
                  <Select
                    value={member.role}
                    onValueChange={(v) => handleRoleChange(member.user.id, v as any)}
                  >
                    <SelectTrigger className="h-7 text-xs w-28">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EDITOR">Editor</SelectItem>
                      <SelectItem value="VIEWER">Viewer</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground capitalize">
                    {ROLE_ICONS[member.role]}
                    {member.role.toLowerCase()}
                  </span>
                )}
                {(isAdmin || member.user.id === session?.user?.id) && member.role !== "OWNER" && (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 text-destructive"
                    onClick={() => handleRemoveMember(member.user.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
