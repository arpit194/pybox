import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "@arpit194/themeforge";
import { theme, spacing, semantic, semanticDark } from "./themeTokens";
import { ColorSchemeContext, type ColorScheme } from "./colorScheme";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import "./index.css";
import { RouterProvider, createRouter } from "@tanstack/react-router";

// Import the generated route tree
import { routeTree } from "./routeTree.gen";

// Create a new router instance
const router = createRouter({ routeTree });

// Register the router instance for type safety
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

function App() {
  const [colorScheme, setColorScheme] = useState<ColorScheme>("system");

  function toggleColorScheme() {
    setColorScheme(prev => prev === "dark" ? "light" : "dark");
  }

  return (
    <ColorSchemeContext value={{ colorScheme, toggleColorScheme }}>
      <ThemeProvider
        theme={theme}
        spacing={spacing}
        semantic={semantic}
        semanticDark={semanticDark}
        colorScheme={colorScheme}
      >
        <TooltipProvider>
          <RouterProvider router={router} />
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </ColorSchemeContext>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
