import { supabase } from '@/integrations/supabase/client';

export type AIProvider = 'gemini' | 'openai' | 'claude';

/** localStorage key for a provider's API key */
function storageKey(provider: AIProvider): string {
  return `ai_api_key_${provider}`;
}

/** Read the API key for a specific provider from localStorage. */
export function getApiKey(provider: AIProvider): string {
  return (
    localStorage.getItem(storageKey(provider)) ||
    // backward-compat: fall back to the old single-key slot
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

    // Per-provider keys
    for (const p of ['gemini', 'openai', 'claude'] as AIProvider[]) {
      const k = meta[`ai_api_key_${p}`] as string | undefined;
      if (k) localStorage.setItem(storageKey(p), k);
    }

    // Active provider
    const metaProvider = meta.ai_provider as string | undefined;
    if (metaProvider) localStorage.setItem('ai_provider', metaProvider);

    // Backward-compat: if cloud only has the old single key, import it for the stored provider
    const oldKey = meta.ai_api_key as string | undefined;
    if (oldKey && metaProvider) {
      const p = metaProvider as AIProvider;
      if (!localStorage.getItem(storageKey(p))) {
        localStorage.setItem(storageKey(p), oldKey);
      }
    }
  } catch {
    // Silently fail — localStorage fallback still works
  }
}

/**
 * Saves an API key for a specific provider to localStorage and Supabase user metadata.
 */
export async function saveAISettings(
  apiKey: string,
  provider: AIProvider,
): Promise<void> {
  localStorage.setItem(storageKey(provider), apiKey);
  localStorage.setItem('ai_provider', provider);

  try {
    await supabase.auth.updateUser({
      data: {
        [`ai_api_key_${provider}`]: apiKey,
        ai_provider: provider,
      },
    });
  } catch {
    // Silently fail — localStorage already saved
  }
}
