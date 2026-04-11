import { create } from "zustand";

interface ThemeState {
  theme: "dark" | "light";
  fontSize: "small" | "medium" | "large";
  setTheme: (theme: "dark" | "light") => void;
  setFontSize: (size: "small" | "medium" | "large") => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  theme: "dark",
  fontSize: "medium",

  setTheme: (theme) => set({ theme }),
  setFontSize: (fontSize) => set({ fontSize }),
}));
