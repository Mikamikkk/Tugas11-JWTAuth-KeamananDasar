// Access token disimpan HANYA di memori (variabel JS), BUKAN di localStorage.
// Tujuannya: lebih aman dari serangan XSS dibanding menyimpan JWT di localStorage.
let accessToken: string | null = null;

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function clearAccessToken(): void {
  accessToken = null;
}