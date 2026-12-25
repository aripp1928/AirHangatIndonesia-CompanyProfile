import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { contentService } from '../../infrastructure/container.js';
import { useAuth } from '../hooks/useAuth.js';
import { ContentContext } from './ContentContext.js';

export default function ContentProvider({ children }) {
  const { user, initialized } = useAuth();
  const state = useSyncExternalStore(
    contentService.subscribe,
    contentService.getSnapshot,
    contentService.getSnapshot,
  );

  const viewerKey = user ? `${user.id}:${user.role}` : 'guest';

  useEffect(() => {
    if (!initialized) return;
    contentService.load();
  }, [initialized, viewerKey]);

  const value = useMemo(
    () => ({ state, service: contentService, reload: () => contentService.load() }),
    [state],
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}
