import { NextRequest } from 'next/server';

/**
 * Get Turnstile token from request
 */
export function getTurnstileToken(request: NextRequest): string | null {
  // Try to get from request body first
  const body = request.body;
  if (body) {
    try {
      // This is a simplified version - in practice you'd need to parse the body
      // For now, we'll assume it's passed in headers or query params
    } catch (error) {
      // Ignore parsing errors
    }
  }

  // Try to get from headers
  const tokenFromHeader = request.headers.get('cf-turnstile-response');
  if (tokenFromHeader) {
    return tokenFromHeader;
  }

  // Try to get from query params (for GET requests)
  const url = new URL(request.url);
  const tokenFromQuery = url.searchParams.get('cf-turnstile-response');
  if (tokenFromQuery) {
    return tokenFromQuery;
  }

  return null;
}

/**
 * Get client IP address
 */
export function getClientIP(request: NextRequest): string {
  // Check various headers for real IP
  const forwardedFor = request.headers.get('x-forwarded-for');
  const realIP = request.headers.get('x-real-ip');
  const cfConnectingIP = request.headers.get('cf-connecting-ip');
  
  if (cfConnectingIP) {
    return cfConnectingIP;
  }
  
  if (forwardedFor) {
    // x-forwarded-for can contain multiple IPs, take the first one
    return forwardedFor.split(',')[0].trim();
  }
  
  if (realIP) {
    return realIP;
  }
  
  // Fallback to connection remote address
  return request.ip || '127.0.0.1';
}

/**
 * Verify Turnstile token with Cloudflare
 */
export async function verifyTurnstileToken(
  token: string, 
  ip?: string
): Promise<{ success: boolean; error?: string; challenge_ts?: string }> {
  // Skip verification if Turnstile is not configured
  if (!process.env.TURNSTILE_SECRET_KEY) {
    return { success: true };
  }

  try {
    const formData = new FormData();
    formData.append('secret', process.env.TURNSTILE_SECRET_KEY);
    formData.append('response', token);
    
    if (ip) {
      formData.append('remoteip', ip);
    }

    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: formData,
    });

    const result = await response.json();
    
    if (!result.success) {
      console.warn('Turnstile verification failed:', result['error-codes']);
      return {
        success: false,
        error: result['error-codes']?.join(', ') || 'Verification failed'
      };
    }

    return {
      success: true,
      challenge_ts: result.challenge_ts
    };
  } catch (error) {
    console.error('Error verifying Turnstile token:', error);
    return {
      success: false,
      error: 'Verification service unavailable'
    };
  }
}

/**
 * Check if Turnstile is configured and should be enforced
 */
export function isTurnstileEnabled(): boolean {
  return !!(
    process.env.TURNSTILE_SITE_KEY && 
    process.env.TURNSTILE_SECRET_KEY
  );
}

/**
 * Get Turnstile site key for client-side
 */
export function getTurnstileSiteKey(): string | null {
  return process.env.TURNSTILE_SITE_KEY || null;
}

/**
 * Middleware function to verify Turnstile token in API routes
 */
export async function verifyTurnstileMiddleware(request: NextRequest): Promise<{
  success: boolean;
  error?: string;
}> {
  // Skip if Turnstile is not configured
  if (!isTurnstileEnabled()) {
    return { success: true };
  }

  const token = getTurnstileToken(request);
  
  if (!token) {
    return {
      success: false,
      error: 'Turnstile token is required'
    };
  }

  const ip = getClientIP(request);
  const verification = await verifyTurnstileToken(token, ip);
  
  return verification;
}