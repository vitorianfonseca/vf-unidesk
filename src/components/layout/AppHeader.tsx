import { useState } from "react";
import { Link } from "react-router-dom";
import { Search, User, LogOut } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";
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
}

export function AppHeader({ showSearch = true, showNotifications = true }: AppHeaderProps) {
  const { user, signOut } = useAuth();
  const { profile } = useProfile();
  const { t } = useLanguage();
  const [searchOpen, setSearchOpen] = useState(false);
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

  const displayName = profile?.first_name
    ? `${profile.first_name} ${profile.last_name || ''}`.trim()
    : 'Utilizador';

  const initials = [profile?.first_name, profile?.last_name]
    .map((part) => part?.trim()?.[0] ?? '')
    .join('')
    .toUpperCase();

  // Use Google avatar as fallback if no custom avatar is set
  const googleAvatarUrl = user?.user_metadata?.avatar_url || user?.user_metadata?.picture;
  const avatarUrl = profile?.avatar_url || googleAvatarUrl;

  return (
    <header className="sticky top-0 z-20 h-14 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="flex h-full items-center justify-between gap-3 px-4 md:px-8">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {/* No telemóvel não há barra lateral: a marca vive aqui. */}
          <Link to="/" className="font-display text-[20px] font-semibold text-foreground md:hidden">
            Unidesk
          </Link>

          {showSearch && (
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden h-9 w-full max-w-sm items-center gap-2 rounded-md border border-transparent bg-secondary px-3 text-sm text-muted-foreground transition-colors duration-150 hover:border-input hover:text-foreground md:flex"
            >
              <Search className="h-4 w-4" />
              <span>{t('nav.search')}</span>
              <kbd className="pointer-events-none ml-auto inline-flex h-5 select-none items-center gap-0.5 rounded border border-border bg-card px-1.5 text-[11px] font-medium text-muted-foreground">
                <span>{isMac ? '⌘' : 'Ctrl'}</span>K
              </kbd>
            </button>
          )}
        </div>

        {/* Right side: notifications + avatar */}
        <div className="flex items-center gap-1">
          {showSearch && (
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={t('nav.search')}
              className="flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground md:hidden"
            >
              <Search className="h-5 w-5" strokeWidth={1.75} />
            </button>
          )}
          {showNotifications && <NotificationsDropdown />}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                aria-label={displayName}
                className="ml-1 overflow-hidden rounded-full ring-offset-2 ring-offset-background transition-shadow hover:ring-2 hover:ring-border md:ml-2"
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={displayName}
                    className="h-9 w-9 rounded-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-foreground text-[13px] font-semibold text-background">
                    {initials || <User className="h-4 w-4" strokeWidth={1.75} />}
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
                <Link to="/definicoes" className="">
                  <User className="h-4 w-4 mr-2" />
                  Definições
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={signOut} className="text-destructive">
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
