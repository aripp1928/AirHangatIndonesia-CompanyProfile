/**
 * Repository port (contract) for content persistence.
 * Infrastructure adapters must implement this interface.
 */
export class ContentRepository {
  /** @returns {object} complete content state */
  load() {
    throw new Error('ContentRepository.load() must be implemented');
  }

  /** @param {object} _state */
  // eslint-disable-next-line no-unused-vars
  save(_state) {
    throw new Error('ContentRepository.save() must be implemented');
  }

  reset() {
    throw new Error('ContentRepository.reset() must be implemented');
  }
}
