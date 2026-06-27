import Redis from 'ioredis';
import { env } from './env';

// ── In-Memory fallback ──────────────────────────────────────────────────────
class InMemoryRedis {
  readonly constructor_name = 'InMemoryRedis';
  readonly status = 'ready';

  private store: Map<string, string> = new Map();
  private expirations: Map<string, NodeJS.Timeout> = new Map();

  async get(key: string): Promise<string | null> {
    return this.store.get(key) ?? null;
  }

  async set(key: string, value: string, expiryMode?: string, time?: number): Promise<'OK'> {
    this.store.set(key, value);
    if (this.expirations.has(key)) {
      clearTimeout(this.expirations.get(key)!);
      this.expirations.delete(key);
    }
    if (expiryMode === 'EX' && time) {
      const t = setTimeout(() => { this.store.delete(key); this.expirations.delete(key); }, time * 1000);
      this.expirations.set(key, t);
    }
    return 'OK';
  }

  async del(key: string): Promise<number> {
    if (this.expirations.has(key)) { clearTimeout(this.expirations.get(key)!); this.expirations.delete(key); }
    return this.store.delete(key) ? 1 : 0;
  }

  async incr(key: string): Promise<number> {
    const parsed = parseInt(this.store.get(key) ?? '0', 10);
    if (isNaN(parsed)) throw new Error('value is not an integer');
    const next = parsed + 1;
    this.store.set(key, String(next));
    return next;
  }

  async expire(key: string, seconds: number): Promise<number> {
    if (!this.store.has(key)) return 0;
    if (this.expirations.has(key)) { clearTimeout(this.expirations.get(key)!); this.expirations.delete(key); }
    const t = setTimeout(() => { this.store.delete(key); this.expirations.delete(key); }, seconds * 1000);
    this.expirations.set(key, t);
    return 1;
  }

  // Stub so rate-limit-redis never calls on a missing method
  async call(..._args: any[]): Promise<any> { return null; }

  // no-op event emitter stub
  on(_event: string, _cb: (...args: any[]) => void): this { return this; }
}

// ── Singleton ───────────────────────────────────────────────────────────────
let redisClient: Redis | InMemoryRedis;

if (env.REDIS_URL) {
  try {
    const client = new Redis(env.REDIS_URL, {
      maxRetriesPerRequest: null,   // never throw MaxRetriesPerRequestError
      enableOfflineQueue: false,    // drop commands when disconnected — don't buffer
      lazyConnect: true,            // don't auto-connect at construction time
      retryStrategy: (times) => {
        if (times > 3) {
          console.warn('⚠️  Redis unreachable after 3 retries. Switching to InMemory fallback.');
          return null; // stop retrying
        }
        return Math.min(times * 500, 2000);
      },
    });

    client.on('error', (err: Error) => {
      if ((redisClient as any).constructor_name !== 'InMemoryRedis') {
        console.warn('⚠️  Redis error — switching to InMemory fallback:', err.message);
        redisClient = new InMemoryRedis();
      }
    });

    client.on('connect', () => {
      console.log('✅  Redis connected successfully.');
    });

    // Kick off the connection — errors are handled above
    client.connect().catch(() => {
      console.warn('⚠️  Redis connect() failed — using InMemory fallback.');
      redisClient = new InMemoryRedis();
    });

    redisClient = client;
  } catch (e) {
    console.warn('⚠️  Redis init exception — using InMemory fallback.');
    redisClient = new InMemoryRedis();
  }
} else {
  console.log('ℹ️  No REDIS_URL configured. Using InMemory storage.');
  redisClient = new InMemoryRedis();
}

export { redisClient };
export default redisClient;
