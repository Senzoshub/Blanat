/**
 * URL normalization utilities for merchant links
 * Strips UTMs and prepares for affiliate integration
 */

/**
 * Remove UTM parameters from URL
 */
export function stripUTMs(url: string): string {
  try {
    const urlObj = new URL(url);
    
    // Remove UTM parameters
    const utmParams = [
      'utm_source',
      'utm_medium', 
      'utm_campaign',
      'utm_term',
      'utm_content',
      'utm_id',
      'utm_source_platform',
      'utm_creative_format',
      'utm_marketing_tactic'
    ];
    
    utmParams.forEach(param => {
      urlObj.searchParams.delete(param);
    });
    
    // Remove other tracking parameters
    const trackingParams = [
      'fbclid',
      'gclid',
      'msclkid',
      'ref',
      'source',
      'campaign',
      'affiliate'
    ];
    
    trackingParams.forEach(param => {
      urlObj.searchParams.delete(param);
    });
    
    return urlObj.toString();
  } catch (error) {
    // If URL parsing fails, return original
    return url;
  }
}

/**
 * Extract domain from URL
 */
export function extractDomain(url: string): string | null {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname;
  } catch (error) {
    return null;
  }
}

/**
 * Normalize merchant URL for storage and affiliate processing
 */
export function normalizeMerchantUrl(url: string): {
  normalized: string;
  domain: string | null;
} {
  const normalized = stripUTMs(url);
  const domain = extractDomain(normalized);
  
  return { normalized, domain };
}

/**
 * Check if URL is from a known Moroccan merchant
 */
export function isMoroccanMerchant(url: string): boolean {
  const domain = extractDomain(url);
  if (!domain) return false;
  
  const moroccanMerchants = [
    'jumia.ma',
    'electroplanet.ma',
    'ultra.ma',
    'marjane.ma',
    'auchan.ma',
    'carrefour.ma',
    'inwi.ma',
    'iam.ma',
    'orange.ma',
    'maroc-telecom.ma',
    'cih.ma',
    'attijariwafa.ma',
    'bmce.ma',
    'banquepopulaire.ma',
    'avito.ma',
    'mubawab.ma',
    'dubizzle.ma',
    'yallavente.ma',
    'hpshop.ma',
    'technodome.ma',
    'electroplanet.ma',
    'electroplanet.ma',
    'electroplanet.ma',
    'electroplanet.ma'
  ];
  
  return moroccanMerchants.some(merchant => 
    domain.includes(merchant) || domain.endsWith(`.${merchant}`)
  );
}

/**
 * Generate affiliate URL (placeholder for future implementation)
 */
export function generateAffiliateUrl(
  originalUrl: string,
  affiliateId?: string
): string {
  if (!affiliateId) {
    return originalUrl;
  }
  
  // Placeholder for affiliate URL generation
  // This would integrate with affiliate networks like:
  // - Amazon Associates
  // - CJ Affiliate
  // - Rakuten Advertising
  // - Local Moroccan affiliate programs
  
  try {
    const urlObj = new URL(originalUrl);
    urlObj.searchParams.set('affiliate_id', affiliateId);
    urlObj.searchParams.set('source', 'marodeals');
    
    return urlObj.toString();
  } catch (error) {
    return originalUrl;
  }
}

/**
 * Validate URL format
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Clean and validate deal URL
 */
export function cleanDealUrl(url: string): {
  isValid: boolean;
  cleaned: string;
  domain: string | null;
} {
  if (!isValidUrl(url)) {
    return { isValid: false, cleaned: url, domain: null };
  }
  
  const { normalized, domain } = normalizeMerchantUrl(url);
  
  return {
    isValid: true,
    cleaned: normalized,
    domain
  };
}
