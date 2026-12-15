'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_PROFILE,
  type ActivityLogRecord,
  type SavedLibraryItem,
  type SituationProgressRecord,
  type UserProfileRecord,
  type WeaknessRecord,
} from './db';
import {
  getOrCreateProfile,
  getTodayActivity,
  listAllSituationProgress,
  listSavedItems,
  listWeaknesses,
} from './repositories';

export const STORAGE_SYNC_EVENT = 'speaklife:storage-updated';

export function emitStorageSync(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(STORAGE_SYNC_EVENT));
  }
}

export function useUserProfile() {
  const [profile, setProfile] = useState<UserProfileRecord>(DEFAULT_PROFILE);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const p = await getOrCreateProfile();
      setProfile(p);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const handler = () => void refresh();
    window.addEventListener(STORAGE_SYNC_EVENT, handler);
    return () => window.removeEventListener(STORAGE_SYNC_EVENT, handler);
  }, [refresh]);

  return { profile, loading, refresh };
}

export function useSavedItems() {
  const [items, setItems] = useState<SavedLibraryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const list = await listSavedItems();
      setItems(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const handler = () => void refresh();
    window.addEventListener(STORAGE_SYNC_EVENT, handler);
    return () => window.removeEventListener(STORAGE_SYNC_EVENT, handler);
  }, [refresh]);

  return { items, loading, refresh };
}

export function useLearningSnapshot() {
  const [situationsProgress, setSituationsProgress] = useState<SituationProgressRecord[]>([]);
  const [weaknesses, setWeaknesses] = useState<WeaknessRecord[]>([]);
  const [todayActivity, setTodayActivity] = useState<ActivityLogRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const [sp, wk, act] = await Promise.all([
        listAllSituationProgress(),
        listWeaknesses(true),
        getTodayActivity(),
      ]);
      setSituationsProgress(sp);
      setWeaknesses(wk);
      setTodayActivity(act);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const handler = () => void refresh();
    window.addEventListener(STORAGE_SYNC_EVENT, handler);
    return () => window.removeEventListener(STORAGE_SYNC_EVENT, handler);
  }, [refresh]);

  return { situationsProgress, weaknesses, todayActivity, loading, refresh };
}
