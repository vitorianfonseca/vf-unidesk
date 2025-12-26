import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

type AppRole = 'admin' | 'user';

// Cache role globally to prevent flashing on navigation
let cachedRole: AppRole | null = null;
let cachedUserId: string | null = null;

export function useRole() {
  const { user } = useAuth();
  
  const hasCache = user && cachedUserId === user.id && cachedRole !== null;
  
  const [role, setRole] = useState<AppRole | null>(hasCache ? cachedRole : null);
  const [loading, setLoading] = useState(!hasCache);

  useEffect(() => {
    if (!user) {
      setRole(null);
      cachedRole = null;
      cachedUserId = null;
      setLoading(false);
      return;
    }

    // If we already have cached data for this user, use it
    if (cachedUserId === user.id && cachedRole !== null) {
      setRole(cachedRole);
      setLoading(false);
      return;
    }

    async function fetchRole() {
      try {
        const { data, error } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', user!.id)
          .single();

        const newRole = error ? 'user' : (data.role as AppRole);
        
        // Update cache
        cachedRole = newRole;
        cachedUserId = user!.id;
        
        setRole(newRole);
      } catch {
        cachedRole = 'user';
        cachedUserId = user!.id;
        setRole('user');
      } finally {
        setLoading(false);
      }
    }

    fetchRole();
  }, [user]);

  const isAdmin = role === 'admin';

  return { role, isAdmin, loading };
}
