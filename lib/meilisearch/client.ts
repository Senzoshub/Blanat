import { MeiliSearch } from "meilisearch";

function getEnv(name: string) {
  const v = process.env[name];
  return v && v.trim().length ? v.trim() : undefined;
}

/**
 * Retourne une instance MeiliSearch, ou null si désactivé (envs manquantes).
 * Ne JAMAIS initialiser au top-level : on crée le client dans une fonction.
 */
export function getMeiliClient() {
  const isDev = process.env.NODE_ENV !== "production";
  const host = getEnv("MEILISEARCH_HOST") ?? (isDev ? "http://127.0.0.1:7700" : undefined);
  const apiKey = getEnv("MEILISEARCH_KEY") ?? (isDev ? "masterKey" : undefined);

  if (!host) {
    if (isDev) {
      console.warn("[meili] disabled: MEILISEARCH_HOST is not set");
      return null;
    }
    throw new Error("MEILISEARCH_HOST is not set");
  }

  try {
    return new MeiliSearch({ host, apiKey });
  } catch (e) {
    if (isDev) {
      console.warn("[meili] failed to init:", e);
      return null;
    }
    throw e;
  }
}

export async function safeIndex(name: string) {
  const client = getMeiliClient();
  if (!client) return null;
  return client.index(name);
}

export const DEALS_INDEX = 'deals'

// Initialize Meilisearch index with settings (safe version)
export async function initializeMeilisearch() {
  const index = await safeIndex(DEALS_INDEX);
  if (!index) {
    console.warn("[meili] skip initialization: client not available");
    return null;
  }
  
  try {
    await index.updateSettings({
      searchableAttributes: [
        'title',
        'description',
        'merchant',
        'category'
      ],
      filterableAttributes: [
        'categoryId',
        'status',
        'temperature',
        'createdAt',
        'userId'
      ],
      sortableAttributes: [
        'temperature',
        'createdAt',
        'price'
      ],
      rankingRules: [
        'words',
        'typo',
        'proximity',
        'attribute',
        'sort',
        'exactness',
        'temperature:desc'
      ],
    });
    
    return index;
  } catch (e) {
    console.warn("[meili] failed to update settings:", e);
    return index;
  }
}

