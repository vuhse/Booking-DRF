import { useEffect, useState } from "react";
export function useTheme() {
  const [theme, setTheme] = useState(
    () =>
      localStorage.getItem("booking_theme") ||
      (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"),
  );
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("booking_theme", theme);
  }, [theme]);
  return [theme, () => setTheme((t) => (t === "light" ? "dark" : "light"))];
}
