import { useState } from "react";
import { Link } from "react-router-dom";
import { Search, User, LogOut, Menu } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { GlobalSearch } from "./GlobalSearch";
import { NotificationsDropdown } from "./NotificationsDropdown";

interface AppHeaderProps {
  showSearch?: boolean;
  showNotifications?: boolean;
  onMenuClick?: () => void;
}

export function AppHeader({ showSearch = true, showNotifications = true, onMenuClick }: AppHeaderProps) {
  const { user, signOut } = useAuth();
  const { profile } = useProfile();
  const [searchOpen, setSearchOpen] = useState(false);

  const displayName = profile?.first_name
    ? `${profile.first_name} ${profile.last_name || ''}`.trim()
    : 'Utilizador';

  // Use Google avatar as fallback if no custom avatar is set
  const googleAvatarUrl = user?.user_metadata?.avatar_url || user?.user_metadata?.picture;
  const avatarUrl = profile?.avatar_url || googleAvatarUrl;

  return (
    <header className="h-16 border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
      <div className="h-full px-4 md:px-6 flex items-center justify-between gap-2">
        {/* Left side: hamburger (mobile) + search */}
        <div className="flex items-center gap-2 flex-1 min-w-0">
          {/* Hamburger - mobile only */}
          <button
            onClick={onMenuClick}
            className="md:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
          >
            <Menu className="h-5 w-5" strokeWidth={1.5} />
          </button>

          {showSearch && (
            <>
              {/* Desktop: full search bar */}
              <button
                onClick={() => setSearchOpen(true)}
                className="hidden md:flex relative w-80 items-center gap-2 px-3 py-2 rounded-md bg-secondary/50 text-muted-foreground text-sm hover:bg-secondary transition-colors"
              >
                <Search className="h-4 w-4" />
                <span>Pesquisar...</span>
                <kbd className="ml-auto pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border border-border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
                  <span className="text-xs">⌘</span>K
                </kbd>
              </button>

              {/* Mobile: search icon button */}
              <button
                onClick={() => setSearchOpen(true)}
                className="md:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              >
                <Search className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </>
          )}
        </div>

        {/* Right side: notifications + avatar */}
        <div className="flex items-center gap-1">
          {showNotifications && <NotificationsDropdown />}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="ml-1 md:ml-2 rounded-full overflow-hidden hover:ring-2 hover:ring-primary/20 transition-all">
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

      <GlobalSearch open={searchOpen} onOpenChange={setSearchOpen} />
    </header>
  );
}
