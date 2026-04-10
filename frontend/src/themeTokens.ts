import type { ThemeConfig, SpacingTokens, SemanticTokens } from "@arpit194/themeforge";

export const theme: Partial<ThemeConfig> = {
  accent: "#818CF8",   // soft indigo — interactive elements, focus rings
  surface: "#0F1117",  // near-black with cool blue undertone — dark surfaces
  ink: "#E2E8F0",      // slate-200 — base for text scale (near-white at low shades)
};

export const spacing: Partial<SpacingTokens> = {
  panel: "1.5rem",
};

// Light mode semantic tokens (fallback; app runs in dark mode)
export const semantic: Partial<SemanticTokens> = {
  "bg-base":          { scale: "surface", shade: 100 },
  "bg-editor":        { scale: "surface", shade: 50  },
  "bg-panel":         { scale: "surface", shade: 200 },
  "bg-overlay":       { scale: "surface", shade: 50  },
  "bg-action":        { scale: "accent",  shade: 400 },
  "bg-action-hover":  { scale: "accent",  shade: 500 },
  "bg-action-active": { scale: "accent",  shade: 600 },
  "bg-action-subtle": { scale: "accent",  shade: 50  },
  "text-base":        { scale: "surface", shade: 900 },
  "text-muted":       { scale: "surface", shade: 600 },
  "text-faint":       { scale: "surface", shade: 400 },
  "text-on-action":   { scale: "surface", shade: 50  },
  "text-accent":      { scale: "accent",  shade: 500 },
  "border-ui":        { scale: "surface", shade: 200 },
  "border-ui-strong": { scale: "surface", shade: 300 },
  "border-focus":     { scale: "accent",  shade: 400 },
  "text-stdout":      { scale: "surface", shade: 800 },
  "text-stderr":      { scale: "error",   shade: 600 },
};

// Dark mode — applied when colorScheme="dark"
// ThemeForge scale: shade 50=L0.97, 300=L0.74, 500=L0.49, 700=L0.32, 900=L0.16, 950=L0.11
//
// surface (#0F1117, L≈7%) → anchor 950
//   surface/950 ≈ #0F1117, surface/900 ≈ #1E1E2C, surface/800 ≈ #2F2F3E, surface/700 ≈ #404050
//
// ink (#E2E8F0, L≈91%) → anchor 100
//   ink/50 ≈ near-white, ink/100 ≈ #E2E8F0, ink/300 ≈ mid-blue-grey, ink/500 ≈ darker
//
// accent (#818CF8, L≈74%) → anchor 300
//   accent/300 ≈ #818CF8, accent/400 ≈ deeper indigo, accent/200 ≈ lavender
export const semanticDark: Partial<SemanticTokens> = {
  // Backgrounds
  "bg-base":          { scale: "surface", shade: 950 },  // near-black app shell
  "bg-editor":        { scale: "surface", shade: 950 },  // editor (Monaco sets its own bg)
  "bg-panel":         { scale: "surface", shade: 900 },  // output panel, slightly lighter
  "bg-overlay":       { scale: "surface", shade: 900 },
  "bg-action":        { scale: "accent",  shade: 400 },  // indigo run button
  "bg-action-hover":  { scale: "accent",  shade: 300 },  // lighter indigo on hover
  "bg-action-active": { scale: "accent",  shade: 500 },  // deeper on press
  "bg-action-subtle": { scale: "surface", shade: 800 },  // ghost hover bg

  // Text
  "text-base":        { scale: "ink",     shade: 50  },  // near-white
  "text-muted":       { scale: "ink",     shade: 300 },  // medium blue-grey
  "text-faint":       { scale: "ink",     shade: 400 },  // dimmer
  "text-on-action":   { scale: "ink",     shade: 50  },  // near-white on indigo button
  "text-accent":      { scale: "accent",  shade: 300 },  // indigo accent text

  // Borders
  "border-ui":        { scale: "surface", shade: 800 },  // subtle separator
  "border-ui-strong": { scale: "surface", shade: 700 },  // stronger divider
  "border-focus":     { scale: "accent",  shade: 300 },  // indigo focus ring

  // Output panel
  "text-stdout":      { scale: "ink",     shade: 100 },  // bright output text
  "text-stderr":      { scale: "error",   shade: 400 },  // soft red on dark
};
