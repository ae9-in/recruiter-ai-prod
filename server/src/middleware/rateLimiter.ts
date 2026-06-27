import rateLimit, { Store, Options, ClientRateLimitInfo, MemoryStore } from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { redisClient } from '../config/redis';

/**
 * HybridStore lazy-initializes RedisStore if Redis is connected,
 * otherwise falls back to express-rate-limit's built-in MemoryStore.
 */
class HybridStore implements Store {
  private localStore = new MemoryStore();
  private redisStore?: RedisStore;
  private useRedis = false;
  private options?: Options;

  init(options: Options): void {
    this.options = options;
    this.localStore.init(options);
  }

  private tryInitRedis(): boolean {
    if (this.useRedis && this.redisStore) return true;

    const isRealRedis = redisClient.constructor.name !== 'InMemoryRedis';
    // Only attempt to initialize rate-limit-redis if we have a real Redis client and it's ready
    if (isRealRedis && redisClient.status === 'ready') {
      try {
        this.redisStore = new RedisStore({
          sendCommand: async (...args: string[]) => {
            // @ts-ignore
            return await redisClient.call(args[0], ...args.slice(1));
          },
        });
        if (this.options) {
          this.redisStore.init(this.options);
        }
        this.useRedis = true;
        console.log('📶 rate-limit-redis successfully connected and initialized.');
        return true;
      } catch (err) {
        console.warn('⚠️ Failed to initialize RedisStore fallback to local MemoryStore:', err);
        this.useRedis = false;
      }
    }
    return false;
  }

  async increment(key: string): Promise<ClientRateLimitInfo> {
    if (this.tryInitRedis() && this.redisStore) {
      try {
        return await this.redisStore.increment(key);
      } catch (err) {
        return this.localStore.increment(key);
      }
    }
    return this.localStore.increment(key);
  }

  async decrement(key: string): Promise<void> {
    if (this.tryInitRedis() && this.redisStore) {
      try {
        await this.redisStore.decrement(key);
        return;
      } catch (err) {
        // Fallback
      }
    }
    await this.localStore.decrement(key);
  }

  async resetKey(key: string): Promise<void> {
    if (this.tryInitRedis() && this.redisStore) {
      try {
        await this.redisStore.resetKey(key);
        return;
      } catch (err) {
        // Fallback
      }
    }
    await this.localStore.resetKey(key);
  }
}

// General API rate limiter
export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // Limit each IP to 200 requests per 15 minutes
  standardHeaders: true,
  legacyHeaders: false,
  store: new HybridStore(),
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes.',
  },
});

// Authentication rate limiter (brute-force protection)
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 authentication requests per 15 minutes
  standardHeaders: true,
  legacyHeaders: false,
  store: new HybridStore(),
  message: {
    success: false,
    message: 'Too many authentication attempts from this IP, please try again after 15 minutes.',
  },
});
