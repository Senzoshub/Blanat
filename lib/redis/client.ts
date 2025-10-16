import { Redis } from '@upstash/redis'

type RedisLike = {
  set: (key: string, value: unknown, options?: { ex?: number }) => Promise<unknown>
  get: (key: string) => Promise<unknown>
  del: (...keys: string[]) => Promise<number>
}

const redisUrl = process.env.REDIS_URL
const isPlaceholder = !redisUrl || redisUrl === 'YOUR_UPSTASH_REDIS_REST_URL'

function createInMemoryRedis(): RedisLike {
  type Entry = { value: unknown; expiresAt: number | null }
  const store = new Map<string, Entry>()

  const now = () => Date.now()

  const set: RedisLike['set'] = async (key, value, options) => {
    const ttlSeconds = options?.ex
    const expiresAt = typeof ttlSeconds === 'number' ? now() + ttlSeconds * 1000 : null
    store.set(key, { value, expiresAt })
    return 'OK'
  }

  const get: RedisLike['get'] = async (key) => {
    const entry = store.get(key)
    if (!entry) return null
    if (entry.expiresAt !== null && entry.expiresAt < now()) {
      store.delete(key)
      return null
    }
    return entry.value
  }

  const del: RedisLike['del'] = async (...keys) => {
    let removed = 0
    for (const key of keys) {
      if (store.delete(key)) removed += 1
    }
    return removed
  }

  return { set, get, del }
}

export const redis: RedisLike = isPlaceholder
  ? createInMemoryRedis()
  : new Redis({ url: redisUrl })
