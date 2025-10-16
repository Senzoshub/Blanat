// Basic markdown patterns that we allow
const ALLOWED_MARKDOWN_PATTERNS = [
  // Bold and italic
  /\*\*(.*?)\*\*/g,
  /\*(.*?)\*/g,
  /__(.*?)__/g,
  /_(.*?)_/g,
  
  // Links (basic format)
  /\[([^\]]+)\]\(([^)]+)\)/g,
  
  // Line breaks
  /\n/g,
  
  // Lists
  /^\s*[-*+]\s+/gm,
  /^\s*\d+\.\s+/gm,
  
  // Code (inline)
  /`([^`]+)`/g,
  
  // Strikethrough
  /~~(.*?)~~/g,
] as const;

// HTML tags that are allowed after sanitization
const ALLOWED_HTML_TAGS = [
  'p', 'br', 'strong', 'em', 'u', 's', 'strike',
  'a', 'code', 'pre', 'ul', 'ol', 'li', 'blockquote'
] as const;

// HTML attributes that are allowed
const ALLOWED_HTML_ATTRIBUTES = {
  'a': ['href', 'title', 'target', 'rel'],
  'code': ['class'],
  'pre': ['class']
} as const;

/**
 * Sanitize HTML content using DOMPurify
 */
function escapeHTML(html: string): string {
  return html
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeHTML(html: string): string {
  return escapeHTML(html);
}

/**
 * Convert basic markdown to HTML and sanitize
 */
export function processMarkdownToHTML(text: string): string {
  let html = text;
  
  // Convert markdown patterns to HTML
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
  html = html.replace(/__(.*?)__/g, '<strong>$1</strong>');
  html = html.replace(/_(.*?)_/g, '<em>$1</em>');
  html = html.replace(/~~(.*?)~~/g, '<s>$1</s>');
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  
  // Convert line breaks to <br> tags
  html = html.replace(/\n/g, '<br>');
  
  // Convert links (basic format)
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (match, text, url) => {
    // Validate URL
    try {
      new URL(url);
      return `<a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`;
    } catch {
      // Invalid URL, return as plain text
      return text;
    }
  });
  
  // Convert lists
  html = html.replace(/^\s*[-*+]\s+(.*)$/gm, '<li>$1</li>');
  html = html.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');
  
  html = html.replace(/^\s*\d+\.\s+(.*)$/gm, '<li>$1</li>');
  html = html.replace(/(<li>.*<\/li>)/s, '<ol>$1</ol>');
  
  return html;
}

/**
 * Validate and sanitize deal description
 */
export function validateDealContent(data: {
  title: string;
  description: string;
  link: string;
}): {
  isValid: boolean;
  sanitizedTitle: string;
  sanitizedDescription: string;
  errors: string[];
} {
  const errors: string[] = [];
  
  // Validate title
  if (!data.title || data.title.trim().length < 3) {
    errors.push('Title must be at least 3 characters long');
  }
  
  if (data.title && data.title.length > 200) {
    errors.push('Title must be less than 200 characters');
  }
  
  // Validate description
  if (!data.description || data.description.trim().length < 10) {
    errors.push('Description must be at least 10 characters long');
  }
  
  if (data.description && data.description.length > 2000) {
    errors.push('Description must be less than 2000 characters');
  }
  
  // Validate link
  if (!data.link || data.link.trim().length === 0) {
    errors.push('Link is required');
  }
  
  try {
    new URL(data.link);
  } catch {
    errors.push('Invalid URL format');
  }
  
  // Check for suspicious patterns
  const suspiciousPatterns = [
    /free money/i,
    /get rich quick/i,
    /guaranteed profit/i,
    /no risk/i,
    /click here/i,
    /congratulations/i,
    /you have won/i,
    /claim your/i,
    /act now/i,
    /limited time/i
  ];
  
  const fullText = `${data.title} ${data.description}`.toLowerCase();
  for (const pattern of suspiciousPatterns) {
    if (pattern.test(fullText)) {
      errors.push('Content contains suspicious patterns that may be spam');
      break;
    }
  }
  
  // Check for excessive capitalization
  if (data.title) {
    const capsRatio = (data.title.match(/[A-Z]/g) || []).length / data.title.length;
    if (capsRatio > 0.7) {
      errors.push('Title contains excessive capitalization');
    }
  }
  
  // Check for excessive exclamation marks
  if (data.title && (data.title.match(/!/g) || []).length > 3) {
    errors.push('Title contains too many exclamation marks');
  }
  
  // Sanitize content
  const sanitizedTitle = sanitizeHTML(data.title.trim());
  const sanitizedDescription = processMarkdownToHTML(data.description.trim());
  const finalSanitizedDescription = sanitizeHTML(sanitizedDescription);
  
  return {
    isValid: errors.length === 0,
    sanitizedTitle,
    sanitizedDescription: finalSanitizedDescription,
    errors
  };
}

/**
 * Validate and sanitize comment content
 */
export function validateComment(data: {
  body: string;
  parentId?: string;
}): {
  isValid: boolean;
  sanitizedBody: string;
  errors: string[];
} {
  const errors: string[] = [];
  
  // Validate body
  if (!data.body || data.body.trim().length < 3) {
    errors.push('Comment must be at least 3 characters long');
  }
  
  if (data.body && data.body.length > 1000) {
    errors.push('Comment must be less than 1000 characters');
  }
  
  // Check for spam patterns
  const spamPatterns = [
    /buy now/i,
    /click here/i,
    /free money/i,
    /guaranteed/i,
    /act now/i,
    /limited time/i
  ];
  
  for (const pattern of spamPatterns) {
    if (pattern.test(data.body)) {
      errors.push('Comment contains spam-like content');
      break;
    }
  }
  
  // Check for excessive links
  const linkCount = (data.body.match(/https?:\/\/[^\s]+/g) || []).length;
  if (linkCount > 2) {
    errors.push('Comment contains too many links');
  }
  
  // Check for repeated characters (like "!!!!" or "????")
  if (/(.)\1{4,}/.test(data.body)) {
    errors.push('Comment contains excessive repeated characters');
  }
  
  // Sanitize content
  const sanitizedBody = processMarkdownToHTML(data.body.trim());
  const finalSanitizedBody = sanitizeHTML(sanitizedBody);
  
  return {
    isValid: errors.length === 0,
    sanitizedBody: finalSanitizedBody,
    errors
  };
}

/**
 * Check if content contains inappropriate language
 */
export function containsInappropriateContent(text: string): boolean {
  // Basic profanity filter - in production, you'd use a more comprehensive list
  const inappropriateWords = [
    'spam', 'scam', 'fake', 'fraud',
    // Add more as needed
  ];
  
  const lowerText = text.toLowerCase();
  return inappropriateWords.some(word => lowerText.includes(word));
}

/**
 * Extract and validate URLs from text
 */
export function extractAndValidateUrls(text: string): {
  urls: string[];
  validUrls: string[];
  invalidUrls: string[];
} {
  const urlRegex = /https?:\/\/[^\s]+/g;
  const urls = text.match(urlRegex) || [];
  
  const validUrls: string[] = [];
  const invalidUrls: string[] = [];
  
  urls.forEach(url => {
    try {
      new URL(url);
      validUrls.push(url);
    } catch {
      invalidUrls.push(url);
    }
  });
  
  return { urls, validUrls, invalidUrls };
}
