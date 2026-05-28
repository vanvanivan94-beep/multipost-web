'use client';
import { useState, useEffect } from 'react';
import type { TokenConfig } from '@/lib/platforms';

const STORAGE_KEY = 'multipost_tokens';

const EMPTY: TokenConfig = {
  anthropicKey: '', tgToken: '', tgChannel: '',
  vkToken: '', vkGroupId: '', maxToken: '', maxChatId: '',
};

export function useTokens() {
  const [tokens, setTokens] = useState<TokenConfig>(EMPTY);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setTokens({ ...EMPTY, ...JSON.parse(raw) });
    } catch {}
    setLoaded(true);
  }, []);

  const save = (next: TokenConfig) => {
    setTokens(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
  };

  return { tokens, save, loaded };
}
