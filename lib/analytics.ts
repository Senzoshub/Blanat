/**
 * Analytics service with Plausible integration
 * Provides pageview tracking and custom event tracking
 */

interface AnalyticsEvent {
  name: string;
  props?: Record<string, string | number>;
}

interface PageviewOptions {
  url?: string;
  referrer?: string;
}

/**
 * Track a pageview with Plausible
 * No-op in development, sends to Plausible in production
 */
export function pageview(options?: PageviewOptions): void {
  // Only track in production with Plausible domain set
  if (process.env.NODE_ENV !== 'production' || !process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN) {
    if (process.env.NODE_ENV === 'development') {
      console.log('📊 Analytics (dev mode):', {
        type: 'pageview',
        url: options?.url || window.location.href,
        referrer: options?.referrer || document.referrer
      });
    }
    return;
  }

  // Send to Plausible in production
  if (typeof window !== 'undefined' && window.plausible) {
    window.plausible('pageview', {
      u: options?.url || window.location.href,
      r: options?.referrer || document.referrer
    });
  }
}

/**
 * Track a custom event with Plausible
 * No-op in development, sends to Plausible in production
 */
export function track(event: AnalyticsEvent): void {
  // Only track in production with Plausible domain set
  if (process.env.NODE_ENV !== 'production' || !process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN) {
    if (process.env.NODE_ENV === 'development') {
      console.log('📊 Analytics (dev mode):', {
        type: 'event',
        name: event.name,
        props: event.props
      });
    }
    return;
  }

  // Send to Plausible in production
  if (typeof window !== 'undefined' && window.plausible) {
    window.plausible(event.name, {
      props: event.props
    });
  }
}

/**
 * Track deal-related events
 */
export const dealEvents = {
  view: (dealId: string, category: string, merchant?: string) => {
    track({
      name: 'Deal View',
      props: {
        deal_id: dealId,
        category: category,
        merchant: merchant || 'unknown'
      }
    });
  },

  vote: (dealId: string, delta: number, category: string) => {
    track({
      name: 'Deal Vote',
      props: {
        deal_id: dealId,
        vote_type: delta > 0 ? 'upvote' : 'downvote',
        category: category
      }
    });
  },

  bookmark: (dealId: string, action: 'add' | 'remove', category: string) => {
    track({
      name: 'Deal Bookmark',
      props: {
        deal_id: dealId,
        action: action,
        category: category
      }
    });
  },

  share: (dealId: string, method: string, category: string) => {
    track({
      name: 'Deal Share',
      props: {
        deal_id: dealId,
        method: method,
        category: category
      }
    });
  },

  submit: (category: string, merchant?: string) => {
    track({
      name: 'Deal Submit',
      props: {
        category: category,
        merchant: merchant || 'new'
      }
    });
  }
};

/**
 * Track user-related events
 */
export const userEvents = {
  login: (method: string) => {
    track({
      name: 'User Login',
      props: {
        method: method
      }
    });
  },

  register: (method: string) => {
    track({
      name: 'User Register',
      props: {
        method: method
      }
    });
  },

  comment: (dealId: string, isReply: boolean = false) => {
    track({
      name: 'Comment',
      props: {
        deal_id: dealId,
        type: isReply ? 'reply' : 'comment'
      }
    });
  },

  alertCreate: (query: string) => {
    track({
      name: 'Alert Create',
      props: {
        query: query.substring(0, 50) // Limit length for privacy
      }
    });
  }
};

/**
 * Track search-related events
 */
export const searchEvents = {
  query: (query: string, resultsCount: number, source: 'search_page' | 'navbar') => {
    track({
      name: 'Search',
      props: {
        query: query.substring(0, 50), // Limit length for privacy
        results_count: resultsCount,
        source: source
      }
    });
  },

  filter: (filters: Record<string, any>) => {
    const filterProps: Record<string, string> = {};
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        filterProps[`filter_${key}`] = String(value);
      }
    });

    track({
      name: 'Search Filter',
      props: filterProps
    });
  }
};

/**
 * Track navigation events
 */
export const navigationEvents = {
  categoryView: (category: string, dealsCount: number) => {
    track({
      name: 'Category View',
      props: {
        category: category,
        deals_count: dealsCount
      }
    });
  },

  merchantView: (merchant: string, dealsCount: number) => {
    track({
      name: 'Merchant View',
      props: {
        merchant: merchant,
        deals_count: dealsCount
      }
    });
  }
};

/**
 * Initialize analytics (called from layout)
 */
export function initAnalytics(): void {
  if (process.env.NODE_ENV === 'development') {
    console.log('📊 Analytics initialized in development mode');
    return;
  }

  if (!process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN) {
    console.warn('Plausible domain not configured');
    return;
  }

  // Plausible script is loaded via the script tag in layout
  // This function just confirms initialization
  console.log('📊 Analytics initialized for production');
}

// Type declaration for Plausible
declare global {
  interface Window {
    plausible?: (event: string, options?: { u?: string; r?: string; props?: Record<string, any> }) => void;
  }
}