import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

const PROFILE_CACHE_KEY = 'unidesk_profile_cache';

export interface Profile {
  id: string;
  user_id: string;
  first_name: string | null;
  last_name: string | null;
  avatar_url: string | null;
  date_of_birth: string | null;
  university: string | null;
  student_number: string | null;
  course: string | null;
  academic_year: number | null;
  current_semester: number | null;
  theme: string;
  language: string;
  email_notifications: boolean;
  push_notifications: boolean;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

// Helper to get cached profile
function getCachedProfile(userId: string): Profile | null {
  try {
    const cached = localStorage.getItem(PROFILE_CACHE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached);
      // Only return if it's for the same user
      if (parsed.user_id === userId) {
        return parsed;
      }
    }
  } catch {
    // Ignore cache errors
  }
  return null;
}

// Helper to set cached profile
function setCachedProfile(profile: Profile): void {
  try {
    localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore cache errors
  }
}

// Helper to clear cached profile
function clearCachedProfile(): void {
  try {
    localStorage.removeItem(PROFILE_CACHE_KEY);
  } catch {
    // Ignore cache errors
  }
}

export function useProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(() => {
    // Initialize from cache if available
    if (user?.id) {
      return getCachedProfile(user.id);
    }
    return null;
  });
  const [loading, setLoading] = useState(() => {
    // If we have cached data, don't show loading
    if (user?.id && getCachedProfile(user.id)) {
      return false;
    }
    return true;
  });

  useEffect(() => {
    if (user) {
      // Check cache first
      const cached = getCachedProfile(user.id);
      if (cached) {
        setProfile(cached);
        setLoading(false);
      }
      // Always fetch fresh data
      fetchProfile();
    } else {
      setProfile(null);
      setLoading(false);
      clearCachedProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;

    // Only show loading if we don't have cached data
    if (!profile) {
      setLoading(true);
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (!error && data) {
      const profileData = data as Profile;
      setProfile(profileData);
      setCachedProfile(profileData);
    }
    setLoading(false);
  };

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!user) return { error: new Error('Not authenticated') };

    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('user_id', user.id);

    if (!error) {
      await fetchProfile();
    }
    return { error };
  };

  return { profile, loading, updateProfile, refetch: fetchProfile };
}
