import { useMemo, useSyncExternalStore } from 'react';
import { contentService } from '../../infrastructure/container.js';
import { ContentContext } from './ContentContext.js';

export default function ContentProvider({ children }) {
  const state = useSyncExternalStore(
    contentService.subscribe,
    contentService.getSnapshot,
    contentService.getSnapshot,
  );

  const value = useMemo(() => ({ state, service: contentService }), [state]);

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}
