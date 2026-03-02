import { supabase } from '@/integrations/supabase/client';

const STORAGE_KEY = 'ai_api_key_claude';

/** Read the Claude API key from localStorage. */
export function getApiKey(): string {
  return (
    localStorage.getItem(STORAGE_KEY) ||
    // backward-compat: fall back to old per-provider key or single-key slot
    localStorage.getItem('ai_api_key_claude') ||
    localStorage.getItem('ai_api_key') ||
    ''
  );
}

/**
 * Syncs AI settings from Supabase user metadata → localStorage.
 * Called once on login so keys are available across devices/browsers.
 */
export async function syncAISettingsFromCloud(): Promise<void> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const meta = user.user_metadata ?? {};

    const key = meta['ai_api_key_claude'] as string | undefined;
    if (key) localStorage.setItem(STORAGE_KEY, key);
  } catch {
    // Silently fail — localStorage fallback still works
  }
}

/**
 * Saves the Claude API key to localStorage and Supabase user metadata.
 */
export async function saveAISettings(apiKey: string): Promise<void> {
  localStorage.setItem(STORAGE_KEY, apiKey);

  try {
    await supabase.auth.updateUser({
      data: {
        ai_api_key_claude: apiKey,
        ai_provider: 'claude',
      },
    });
  } catch {
    // Silently fail — localStorage already saved
  }
}
