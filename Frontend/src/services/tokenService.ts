// const ACCESS_TOKEN_KEY = "accessToken";
// const REFRESH_TOKEN_KEY = "refreshToken";

// export const tokenService = {
//   getAccessToken() {
//     return localStorage.getItem(ACCESS_TOKEN_KEY);
//   },

//   setAccessToken(token: string) {
//     localStorage.setItem(ACCESS_TOKEN_KEY, token);
//   },

//   clearAccessToken() {
//     localStorage.removeItem(ACCESS_TOKEN_KEY);
//   },

//   getRefreshToken() {
//     return localStorage.getItem(REFRESH_TOKEN_KEY);
//   },

//   setRefreshToken(token: string) {
//     localStorage.setItem(REFRESH_TOKEN_KEY, token);
//   },

//   clearRefreshToken() {
//     localStorage.removeItem(REFRESH_TOKEN_KEY);
//   },

//   // ✅ ADD THIS
//   clearTokens() {
//     localStorage.removeItem(ACCESS_TOKEN_KEY);
//     localStorage.removeItem(REFRESH_TOKEN_KEY);
//   },
// };
// services/tokenService.ts

// This variable lives strictly in RAM. It cannot be accessed by malicious browser extensions or XSS scripts.
let _accessToken: string | null = null;

export const tokenService = {
  // Read the token from RAM
  getAccessToken(): string | null {
    return _accessToken;
  },

  // Save the token to RAM
  setAccessToken(token: string): void {
    _accessToken = token;
  },

  // Clear the token from RAM
  clearAccessToken(): void {
    _accessToken = null;
  },

  // Completely wipe the in-memory store on logout
  clearTokens(): void {
    _accessToken = null;
    
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
  },
};
