export function redirectToLogin(): void {
  localStorage.removeItem('access_token')
  window.location.assign('/login')
}
