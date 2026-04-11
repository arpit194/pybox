import { createContext, useContext } from "react";

export type ColorScheme = "light" | "dark" | "system";

export type ColorSchemeContextValue = {
  colorScheme: ColorScheme;
  toggleColorScheme: () => void;
};

export const ColorSchemeContext = createContext<ColorSchemeContextValue>({
  colorScheme: "system",
  toggleColorScheme: () => {},
});

export function useColorScheme() {
  return useContext(ColorSchemeContext);
}
