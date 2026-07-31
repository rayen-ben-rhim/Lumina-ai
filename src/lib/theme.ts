/** Apply or remove the `dark` class on <html> from the user preference. */
export function applyDarkMode(enabled: boolean) {
  document.documentElement.classList.toggle("dark", enabled);
}
