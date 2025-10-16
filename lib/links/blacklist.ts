// Blacklisted domains and patterns for content safety
export const BLACKLISTED_DOMAINS = [
  // Phishing and scam sites
  'bit.ly',
  'tinyurl.com',
  'shorturl.at',
  'is.gd',
  't.co',
  'goo.gl',
  
  // Adult content
  'pornhub.com',
  'xvideos.com',
  'redtube.com',
  'youporn.com',
  
  // Gambling
  'bet365.com',
  '1xbet.com',
  'casino.com',
  '888.com',
  
  // Cryptocurrency scams
  'coinbase-scam.com',
  'fake-crypto.com',
  
  // Generic suspicious patterns
  'fake-',
  'scam-',
  'phishing-',
  'malware-',
];

// Suspicious URL patterns
export const BLACKLISTED_PATTERNS = [
  // Phishing patterns
  /bit\.ly\/[a-zA-Z0-9]+/i,
  /tinyurl\.com\/[a-zA-Z0-9]+/i,
  /shorturl\.at\/[a-zA-Z0-9]+/i,
  /is\.gd\/[a-zA-Z0-9]+/i,
  /t\.co\/[a-zA-Z0-9]+/i,
  /goo\.gl\/[a-zA-Z0-9]+/i,
  
  // Suspicious redirect patterns
  /redirect\.php\?url=/i,
  /redirect\.asp\?url=/i,
  /jump\.php\?url=/i,
  
  // Suspicious query parameters
  /\?utm_source=.*&utm_medium=.*&utm_campaign=/i,
  /\?ref=.*&affiliate=/i,
  
  // IP addresses (often suspicious)
  /https?:\/\/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/i,
  
  // Suspicious file extensions
  /\.exe$/i,
  /\.scr$/i,
  /\.bat$/i,
  /\.cmd$/i,
  /\.com$/i,
];

// Suspicious keywords in URLs
export const BLACKLISTED_KEYWORDS = [
  'phishing',
  'scam',
  'fake',
  'malware',
  'virus',
  'trojan',
  'spyware',
  'adware',
  'gambling',
  'casino',
  'bet',
  'porn',
  'adult',
  'sex',
  'xxx',
  'nude',
  'naked',
];

/**
 * Check if a URL is blacklisted
 */
export function isUrlBlacklisted(url: string): boolean {
  try {
    const urlObj = new URL(url);
    const domain = urlObj.hostname.toLowerCase();
    const fullUrl = url.toLowerCase();
    
    // Check blacklisted domains
    for (const blacklistedDomain of BLACKLISTED_DOMAINS) {
      if (domain.includes(blacklistedDomain.toLowerCase())) {
        return true;
      }
    }
    
    // Check blacklisted patterns
    for (const pattern of BLACKLISTED_PATTERNS) {
      if (pattern.test(fullUrl)) {
        return true;
      }
    }
    
    // Check blacklisted keywords
    for (const keyword of BLACKLISTED_KEYWORDS) {
      if (fullUrl.includes(keyword.toLowerCase())) {
        return true;
      }
    }
    
    return false;
  } catch (error) {
    // Invalid URL format
    console.warn('Invalid URL format:', url);
    return true; // Treat invalid URLs as suspicious
  }
}

/**
 * Check if a domain is blacklisted
 */
export function isDomainBlacklisted(domain: string): boolean {
  const normalizedDomain = domain.toLowerCase();
  
  // Check blacklisted domains
  for (const blacklistedDomain of BLACKLISTED_DOMAINS) {
    if (normalizedDomain.includes(blacklistedDomain.toLowerCase())) {
      return true;
    }
  }
  
  return false;
}

/**
 * Get reason for blacklisting (for logging/debugging)
 */
export function getBlacklistReason(url: string): string | null {
  try {
    const urlObj = new URL(url);
    const domain = urlObj.hostname.toLowerCase();
    const fullUrl = url.toLowerCase();
    
    // Check blacklisted domains
    for (const blacklistedDomain of BLACKLISTED_DOMAINS) {
      if (domain.includes(blacklistedDomain.toLowerCase())) {
        return `Domain blacklisted: ${blacklistedDomain}`;
      }
    }
    
    // Check blacklisted patterns
    for (const pattern of BLACKLISTED_PATTERNS) {
      if (pattern.test(fullUrl)) {
        return `URL pattern blacklisted: ${pattern}`;
      }
    }
    
    // Check blacklisted keywords
    for (const keyword of BLACKLISTED_KEYWORDS) {
      if (fullUrl.includes(keyword.toLowerCase())) {
        return `Suspicious keyword: ${keyword}`;
      }
    }
    
    return null;
  } catch (error) {
    return 'Invalid URL format';
  }
}

/**
 * Validate URL for content safety
 */
export function validateUrlSafety(url: string): {
  isSafe: boolean;
  reason?: string;
} {
  if (isUrlBlacklisted(url)) {
    return {
      isSafe: false,
      reason: getBlacklistReason(url)
    };
  }
  
  return { isSafe: true };
}
