// Public ECDSA P-256 verification key for offline CIQ1 voucher validation.
// Safe to ship in static PWA and APK builds. Private key stays offline in secrets/.
export const CIQ1_PUBLIC_JWK: JsonWebKey = {
  "kty": "EC",
  "crv": "P-256",
  "x": "6g_FjjgZwVwr2gFiPbnw3n-49sURAWvaMNUjb943-ZU",
  "y": "09bkG4UsJUWg3cTjlGP0Gw-2q9zscYvw6mJe4VfGifo",
  "ext": true
};
