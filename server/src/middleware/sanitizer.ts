import mongoSanitize from 'express-mongo-sanitize';

/**
 * Express middleware to prevent NoSQL Query Injection by stripping characters starting with $ and .
 */
export const mongoSanitizer = () => {
  return mongoSanitize({
    replaceWith: '_',
    dryRun: false,
  });
};

/**
 * Backend utility to strip script tags and basic XSS vectors from HTML inputs
 */
export const sanitizeHtmlText = (text: string): string => {
  if (!text) return '';
  // Basic tag removal/replacement to prevent XSS payloads in input fields
  return text
    .replace(/<script[^>]*>([\s\S]*?)<\/script>/gi, '')
    .replace(/on\w+="[^"]*"/g, '')
    .replace(/javascript:/gi, '');
};
