import { ContentService } from '../application/ContentService.js';
import { AuthService } from '../application/AuthService.js';
import { LocalStorageAuthRepository } from './LocalStorageAuthRepository.js';
import { LazyLocalContentRepository } from './LazyLocalContentRepository.js';
import { SupabaseAuthRepository } from './SupabaseAuthRepository.js';
import { SupabaseContentRepository } from './SupabaseContentRepository.js';
import { LocalMediaStorage, SupabaseMediaStorage } from './mediaStorage.js';
import { supabase, supabaseConfigured } from './supabaseClient.js';

/**
 * Composition root: pilih adapter produksi (Supabase Auth/Postgres/Storage)
 * bila environment terkonfigurasi, atau adapter demo localStorage bila tidak.
 * Service role key tidak pernah dipakai di bundle frontend.
 */
const useSupabase = supabaseConfigured && Boolean(supabase);

const authRepository = useSupabase
  ? new SupabaseAuthRepository()
  : new LocalStorageAuthRepository();

const contentRepository = useSupabase
  ? new SupabaseContentRepository(supabase)
  : new LazyLocalContentRepository();

const mediaStorage = useSupabase ? new SupabaseMediaStorage(supabase, 'media') : new LocalMediaStorage();

export const runtimeMode = useSupabase ? 'supabase' : 'demo';

export const authService = new AuthService(authRepository);
export const contentService = new ContentService(contentRepository, {
  getActor: () => authService.getCurrentUser(),
  mediaStorage,
});
authService.setActivitySink((entry) => contentService.recordActivity(entry));
