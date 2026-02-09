import { Link } from "react-router-dom";
import { Search, MessageSquare, Bell, User, LogOut } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface AppHeaderProps {
  showSearch?: boolean;
  showNotifications?: boolean;
}

export function AppHeader({ showSearch = true, showNotifications = true }: AppHeaderProps) {
  const { user, signOut } = useAuth();
  const { profile } = useProfile();

  const displayName = profile?.first_name
    ? `${profile.first_name} ${profile.last_name || ''}`.trim()
    : 'Utilizador';

  // Use Google avatar as fallback if no custom avatar is set
  const googleAvatarUrl = user?.user_metadata?.avatar_url || user?.user_metadata?.picture;
  const avatarUrl = profile?.avatar_url || googleAvatarUrl;

  return (
    <header className="h-16 border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
      <div className="h-full px-6 flex items-center justify-between">
        {/* Search */}
        {showSearch ? (
          <div className="relative w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Pesquisar..."
              className="pl-10 bg-secondary/50 border-0 focus-visible:ring-1 focus-visible:ring-primary/20"
            />
          </div>
        ) : (
          <div />
        )}

        {/* Actions */}
        <div className="flex items-center gap-1">
          {showNotifications && (
            <>
              <button className="relative p-2.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-secondary transition-all">
                <MessageSquare className="h-5 w-5" strokeWidth={1.5} />
                <span className="absolute top-2 right-2 h-2.5 w-2.5 bg-primary rounded-full border-2 border-card" />
              </button>
              <button className="relative p-2.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-secondary transition-all">
                <Bell className="h-5 w-5" strokeWidth={1.5} />
                <span className="absolute top-2 right-2 h-2.5 w-2.5 bg-primary rounded-full border-2 border-card" />
              </button>
            </>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="ml-2 rounded-full overflow-hidden hover:ring-2 hover:ring-primary/20 transition-all">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={displayName}
                    className="h-9 w-9 rounded-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="h-9 w-9 rounded-full bg-secondary flex items-center justify-center">
                    <User className="h-5 w-5 text-muted-foreground" strokeWidth={1.5} />
                  </div>
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <div className="px-2 py-1.5">
                <p className="text-sm font-medium text-foreground">{displayName}</p>
                <p className="text-xs text-muted-foreground">{profile?.course || 'Estudante'}</p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/definicoes" className="cursor-pointer">
                  <User className="h-4 w-4 mr-2" />
                  Definições
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={signOut} className="text-destructive cursor-pointer">
                <LogOut className="h-4 w-4 mr-2" />
                Terminar sessão
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
