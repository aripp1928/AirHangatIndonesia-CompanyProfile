import { ContentService } from '../application/ContentService.js';
import { AuthService } from '../application/AuthService.js';
import { LocalStorageAuthRepository } from './LocalStorageAuthRepository.js';
import { LocalStorageContentRepository } from './LocalStorageContentRepository.js';

/** Composition root: wire infrastructure adapters into application services. */
export const authService = new AuthService(new LocalStorageAuthRepository());
export const contentService = new ContentService(new LocalStorageContentRepository(), {
  getActor: () => authService.getCurrentUser(),
});
authService.setActivitySink((entry) => contentService.recordActivity(entry));
