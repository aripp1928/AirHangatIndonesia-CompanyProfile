/** Port for authentication persistence (users, login attempts, session). */
export class AuthRepository {
  loadState() {
    throw new Error('AuthRepository.loadState() tidak diimplementasikan.');
  }

  saveState() {
    throw new Error('AuthRepository.saveState() tidak diimplementasikan.');
  }

  loadSession() {
    throw new Error('AuthRepository.loadSession() tidak diimplementasikan.');
  }

  saveSession() {
    throw new Error('AuthRepository.saveSession() tidak diimplementasikan.');
  }

  clearSession() {
    throw new Error('AuthRepository.clearSession() tidak diimplementasikan.');
  }
}
