"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Loader2 } from "lucide-react";

interface User {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
}

interface MentionAutocompleteProps {
  query: string;
  onSelect: (username: string) => void;
  onClose: () => void;
}

export function MentionAutocomplete({
  query,
  onSelect,
  onClose,
}: MentionAutocompleteProps) {
  const { data: session } = useSession();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    fetchUsers();
  }, [query]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % users.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + users.length) % users.length);
      } else if (e.key === "Enter" && users.length > 0) {
        e.preventDefault();
        const selectedUser = users[selectedIndex];
        if (selectedUser?.name) {
          onSelect(selectedUser.name);
        }
      } else if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [users, selectedIndex, onSelect, onClose]);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      // In a real implementation, this would fetch team members or users
      // For now, we'll use a mock implementation
      // TODO: Create /api/users/search endpoint for team member search

      // Mock data - replace with actual API call
      const mockUsers: User[] = [
        {
          id: "1",
          name: "John Doe",
          email: "john@example.com",
          image: null,
        },
        {
          id: "2",
          name: "Jane Smith",
          email: "jane@example.com",
          image: null,
        },
      ].filter(
        (user) =>
          user.name?.toLowerCase().includes(query.toLowerCase()) &&
          user.id !== session?.user?.id
      );

      setUsers(mockUsers);
      setSelectedIndex(0);
    } catch (error) {
      console.error("Error fetching users:", error);
      setUsers([]);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="absolute z-50 mt-1 w-64 rounded-md border bg-popover p-2 shadow-md">
        <div className="flex items-center justify-center py-2">
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (users.length === 0) {
    return null;
  }

  return (
    <div className="absolute z-50 mt-1 w-64 rounded-md border bg-popover shadow-md">
      <div className="max-h-60 overflow-y-auto p-1">
        {users.map((user, index) => (
          <button
            key={user.id}
            type="button"
            className={`flex w-full items-center gap-2 rounded-sm px-2 py-2 text-sm transition-colors ${
              index === selectedIndex
                ? "bg-accent text-accent-foreground"
                : "hover:bg-accent hover:text-accent-foreground"
            }`}
            onClick={() => user.name && onSelect(user.name)}
            onMouseEnter={() => setSelectedIndex(index)}
          >
            <Avatar className="h-6 w-6">
              <AvatarImage src={user.image || undefined} alt={user.name || ""} />
              <AvatarFallback className="text-xs">
                {user.name?.charAt(0).toUpperCase() || "?"}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col items-start">
              <span className="font-medium">{user.name}</span>
              <span className="text-xs text-muted-foreground">{user.email}</span>
            </div>
          </button>
        ))}
      </div>
      <div className="border-t px-2 py-1 text-xs text-muted-foreground">
        ↑↓ to navigate • Enter to select • Esc to close
      </div>
    </div>
  );
}
