import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "@arpit194/themeforge";
import { theme, spacing, semantic, semanticDark } from "./themeTokens";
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

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider
      theme={theme}
      spacing={spacing}
      semantic={semantic}
      semanticDark={semanticDark}
      colorScheme="system"
    >
      <RouterProvider router={router} />
    </ThemeProvider>
  </StrictMode>,
);
