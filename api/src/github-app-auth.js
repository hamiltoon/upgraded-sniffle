/**
 * GitHub App Authentication
 * Generates installation access tokens for GitHub App authentication
 */

/**
 * Generate JWT for GitHub App authentication
 * @param {string} appId - GitHub App ID
 * @param {string} privateKey - GitHub App private key (PEM format)
 * @returns {string} JWT token
 */
function generateGitHubAppJWT(appId, privateKey) {
  // JWT header
  const header = {
    alg: 'RS256',
    typ: 'JWT',
  };

  // JWT payload
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    iat: now - 60, // Issued 60 seconds in the past to account for clock drift
    exp: now + 600, // Expires in 10 minutes (max allowed by GitHub)
    iss: appId,
  };

  // Base64url encode header and payload
  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));

  // Create signature
  const unsignedToken = `${encodedHeader}.${encodedPayload}`;
  const signature = signRS256(unsignedToken, privateKey);

  return `${unsignedToken}.${signature}`;
}

/**
 * Base64 URL encode (RFC 4648)
 */
function base64UrlEncode(str) {
  const base64 = btoa(str);
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

/**
 * Sign data using RS256 (RSA-SHA256)
 * Uses Web Crypto API (available in Cloudflare Workers)
 */
async function signRS256(data, privateKeyPem) {
  // Import the private key
  const pemHeader = '-----BEGIN RSA PRIVATE KEY-----';
  const pemFooter = '-----END RSA PRIVATE KEY-----';
  const pemContents = privateKeyPem
    .replace(pemHeader, '')
    .replace(pemFooter, '')
    .replace(/\s/g, '');

  const binaryKey = Uint8Array.from(atob(pemContents), (c) => c.charCodeAt(0));

  const cryptoKey = await crypto.subtle.importKey(
    'pkcs8',
    binaryKey,
    {
      name: 'RSASSA-PKCS1-v1_5',
      hash: 'SHA-256',
    },
    false,
    ['sign']
  );

  // Sign the data
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(data);
  const signatureBuffer = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    cryptoKey,
    dataBuffer
  );

  // Convert to base64url
  const signatureArray = Array.from(new Uint8Array(signatureBuffer));
  const signatureBase64 = btoa(String.fromCharCode(...signatureArray));
  return signatureBase64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

/**
 * Get installation access token for a GitHub App
 * @param {string} appId - GitHub App ID
 * @param {string} privateKey - GitHub App private key
 * @param {string} installationId - Installation ID
 * @returns {Promise<{token: string, expiresAt: string}>}
 */
export async function getGitHubAppInstallationToken(appId, privateKey, installationId) {
  // Generate JWT for authentication
  const jwt = await generateGitHubAppJWT(appId, privateKey);

  // Request installation access token
  const response = await fetch(
    `https://api.github.com/app/installations/${installationId}/access_tokens`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${jwt}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
      },
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to get installation token: ${response.status} ${error}`);
  }

  const data = await response.json();
  return {
    token: data.token,
    expiresAt: data.expires_at,
  };
}

/**
 * Simple in-memory cache for installation tokens
 */
class TokenCache {
  constructor() {
    this.cache = new Map();
  }

  get(key) {
    const cached = this.cache.get(key);
    if (!cached) return null;

    // Check if token is expired (with 5 minute buffer)
    const expiresAt = new Date(cached.expiresAt);
    const now = new Date();
    const bufferMs = 5 * 60 * 1000; // 5 minutes

    if (expiresAt.getTime() - now.getTime() < bufferMs) {
      this.cache.delete(key);
      return null;
    }

    return cached.token;
  }

  set(key, token, expiresAt) {
    this.cache.set(key, { token, expiresAt });
  }
}

const tokenCache = new TokenCache();

/**
 * Get cached or fresh installation token
 * @param {string} appId
 * @param {string} privateKey
 * @param {string} installationId
 * @returns {Promise<string>} Access token
 */
export async function getCachedInstallationToken(appId, privateKey, installationId) {
  const cacheKey = `${appId}:${installationId}`;
  const cachedToken = tokenCache.get(cacheKey);

  if (cachedToken) {
    return cachedToken;
  }

  const { token, expiresAt } = await getGitHubAppInstallationToken(
    appId,
    privateKey,
    installationId
  );

  tokenCache.set(cacheKey, token, expiresAt);
  return token;
}
