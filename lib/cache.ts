interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

export class MemoryCache {
  private static cacheMap = new Map<string, CacheEntry<any>>();

  /**
   * Sets a value in the cache with a specified TTL in milliseconds
   */
  public static set<T>(key: string, value: T, ttlMs: number): void {
    const expiresAt = Date.now() + ttlMs;
    this.cacheMap.set(key, { value, expiresAt });
  }

  /**
   * Gets a value from the cache if it exists and has not expired
   */
  public static get<T>(key: string): T | null {
    const entry = this.cacheMap.get(key);
    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
      this.cacheMap.delete(key);
      return null;
    }

    return entry.value as T;
  }

  /**
   * Clears a specific key or the entire cache
   */
  public static delete(key: string): void {
    this.cacheMap.delete(key);
  }

  public static clear(): void {
    this.cacheMap.clear();
  }

  /**
   * Diagnostic method returning all cached keys and their remaining lifetime
   */
  public static getDiagnostics() {
    const now = Date.now();
    const list: Array<{ key: string; expiresInMs: number; isExpired: boolean }> = [];
    
    this.cacheMap.forEach((entry, key) => {
      list.push({
        key,
        expiresInMs: entry.expiresAt - now,
        isExpired: now > entry.expiresAt
      });
    });
    
    return list;
  }
}
