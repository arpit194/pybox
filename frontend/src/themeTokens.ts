import type { ThemeConfig, SpacingTokens, SemanticTokens } from "@arpit194/themeforge";

export const theme: Partial<ThemeConfig> = {
  primary:   "#4F46E5",  // indigo  — brand, interactive
  secondary: "#06B6D4",  // cyan    — secondary actions
  neutral:   "#6B7280",  // gray    — surfaces, text, borders
  success:   "#10B981",  // emerald
  warning:   "#F59E0B",  // amber
  error:     "#EF4444",  // red
  info:      "#3B82F6",  // blue
};

export const spacing: Partial<SpacingTokens> = {
  panel: "1.5rem",
};

export const semantic: Partial<SemanticTokens> = {
  // PRIMARY
  "bg-primary":            { scale: "primary", shade: 500 },
  "bg-primary-hover":      { scale: "primary", shade: 600 },
  "bg-primary-pressed":    { scale: "primary", shade: 700 },
  "bg-primary-disabled":   { scale: "primary", shade: 300 },
  "bg-primary-subtle":     { scale: "primary", shade: 100 },
  "text-primary":          { scale: "primary", shade: 700 },
  "text-primary-hover":    { scale: "primary", shade: 800 },
  "text-primary-pressed":  { scale: "primary", shade: 900 },
  "text-primary-disabled": { scale: "primary", shade: 400 },
  "text-primary-subtle":   { scale: "primary", shade: 500 },
  "icon-primary":          { scale: "primary", shade: 600 },
  "icon-primary-hover":    { scale: "primary", shade: 700 },
  "icon-primary-pressed":  { scale: "primary", shade: 800 },
  "icon-primary-disabled": { scale: "primary", shade: 400 },
  "border-primary":          { scale: "primary", shade: 400 },
  "border-primary-hover":    { scale: "primary", shade: 500 },
  "border-primary-pressed":  { scale: "primary", shade: 600 },
  "border-primary-disabled": { scale: "primary", shade: 300 },
  "border-primary-strong":   { scale: "primary", shade: 700 },

  // SECONDARY
  "bg-secondary":            { scale: "secondary", shade: 500 },
  "bg-secondary-hover":      { scale: "secondary", shade: 600 },
  "bg-secondary-pressed":    { scale: "secondary", shade: 700 },
  "bg-secondary-disabled":   { scale: "secondary", shade: 300 },
  "bg-secondary-subtle":     { scale: "secondary", shade: 100 },
  "text-secondary":          { scale: "secondary", shade: 700 },
  "text-secondary-hover":    { scale: "secondary", shade: 800 },
  "text-secondary-pressed":  { scale: "secondary", shade: 900 },
  "text-secondary-disabled": { scale: "secondary", shade: 400 },
  "text-secondary-subtle":   { scale: "secondary", shade: 500 },
  "icon-secondary":          { scale: "secondary", shade: 600 },
  "icon-secondary-hover":    { scale: "secondary", shade: 700 },
  "icon-secondary-pressed":  { scale: "secondary", shade: 800 },
  "icon-secondary-disabled": { scale: "secondary", shade: 400 },
  "border-secondary":          { scale: "secondary", shade: 400 },
  "border-secondary-hover":    { scale: "secondary", shade: 500 },
  "border-secondary-pressed":  { scale: "secondary", shade: 600 },
  "border-secondary-disabled": { scale: "secondary", shade: 300 },
  "border-secondary-strong":   { scale: "secondary", shade: 700 },

  // NEUTRAL — fixed: bg-neutral-subtle uses 50 (not 100), bg-neutral-disabled uses 200
  "bg-neutral":          { scale: "neutral", shade: 50  },
  "bg-neutral-hover":    { scale: "neutral", shade: 100 },
  "bg-neutral-pressed":  { scale: "neutral", shade: 200 },
  "bg-neutral-disabled": { scale: "neutral", shade: 200 },
  "bg-neutral-subtle":   { scale: "neutral", shade: 50  },
  "bg-neutral-inverse":  { scale: "neutral", shade: 900 },
  "text-neutral":          { scale: "neutral", shade: 900 },
  "text-neutral-hover":    { scale: "neutral", shade: 800 },
  "text-neutral-pressed":  { scale: "neutral", shade: 700 },
  "text-neutral-disabled": { scale: "neutral", shade: 400 },
  "text-neutral-subtle":   { scale: "neutral", shade: 600 },
  "text-neutral-inverse":  { scale: "neutral", shade: 50  },
  "icon-neutral":          { scale: "neutral", shade: 700 },
  "icon-neutral-hover":    { scale: "neutral", shade: 800 },
  "icon-neutral-pressed":  { scale: "neutral", shade: 900 },
  "icon-neutral-disabled": { scale: "neutral", shade: 400 },
  "icon-neutral-inverse":  { scale: "neutral", shade: 100 },
  "border-neutral":          { scale: "neutral", shade: 300 },
  "border-neutral-hover":    { scale: "neutral", shade: 400 },
  "border-neutral-pressed":  { scale: "neutral", shade: 500 },
  "border-neutral-disabled": { scale: "neutral", shade: 200 },
  "border-neutral-strong":   { scale: "neutral", shade: 600 },

  // SUCCESS
  "bg-success":            { scale: "success", shade: 500 },
  "bg-success-hover":      { scale: "success", shade: 600 },
  "bg-success-pressed":    { scale: "success", shade: 700 },
  "bg-success-disabled":   { scale: "success", shade: 300 },
  "bg-success-subtle":     { scale: "success", shade: 100 },
  "text-success":          { scale: "success", shade: 700 },
  "text-success-hover":    { scale: "success", shade: 800 },
  "text-success-pressed":  { scale: "success", shade: 900 },
  "text-success-disabled": { scale: "success", shade: 400 },
  "icon-success":          { scale: "success", shade: 600 },
  "icon-success-hover":    { scale: "success", shade: 700 },
  "icon-success-pressed":  { scale: "success", shade: 800 },
  "icon-success-disabled": { scale: "success", shade: 400 },
  "border-success":          { scale: "success", shade: 400 },
  "border-success-hover":    { scale: "success", shade: 500 },
  "border-success-pressed":  { scale: "success", shade: 600 },
  "border-success-disabled": { scale: "success", shade: 300 },

  // WARNING
  "bg-warning":            { scale: "warning", shade: 500 },
  "bg-warning-hover":      { scale: "warning", shade: 600 },
  "bg-warning-pressed":    { scale: "warning", shade: 700 },
  "bg-warning-disabled":   { scale: "warning", shade: 300 },
  "bg-warning-subtle":     { scale: "warning", shade: 100 },
  "text-warning":          { scale: "warning", shade: 700 },
  "text-warning-hover":    { scale: "warning", shade: 800 },
  "text-warning-pressed":  { scale: "warning", shade: 900 },
  "text-warning-disabled": { scale: "warning", shade: 400 },
  "icon-warning":          { scale: "warning", shade: 600 },
  "icon-warning-hover":    { scale: "warning", shade: 700 },
  "icon-warning-pressed":  { scale: "warning", shade: 800 },
  "icon-warning-disabled": { scale: "warning", shade: 400 },
  "border-warning":          { scale: "warning", shade: 400 },
  "border-warning-hover":    { scale: "warning", shade: 500 },
  "border-warning-pressed":  { scale: "warning", shade: 600 },
  "border-warning-disabled": { scale: "warning", shade: 300 },

  // ERROR
  "bg-error":            { scale: "error", shade: 500 },
  "bg-error-hover":      { scale: "error", shade: 600 },
  "bg-error-pressed":    { scale: "error", shade: 700 },
  "bg-error-disabled":   { scale: "error", shade: 300 },
  "bg-error-subtle":     { scale: "error", shade: 100 },
  "text-error":          { scale: "error", shade: 700 },
  "text-error-hover":    { scale: "error", shade: 800 },
  "text-error-pressed":  { scale: "error", shade: 900 },
  "text-error-disabled": { scale: "error", shade: 400 },
  "icon-error":          { scale: "error", shade: 600 },
  "icon-error-hover":    { scale: "error", shade: 700 },
  "icon-error-pressed":  { scale: "error", shade: 800 },
  "icon-error-disabled": { scale: "error", shade: 400 },
  "border-error":          { scale: "error", shade: 400 },
  "border-error-hover":    { scale: "error", shade: 500 },
  "border-error-pressed":  { scale: "error", shade: 600 },
  "border-error-disabled": { scale: "error", shade: 300 },

  // INFO
  "bg-info":            { scale: "info", shade: 500 },
  "bg-info-hover":      { scale: "info", shade: 600 },
  "bg-info-pressed":    { scale: "info", shade: 700 },
  "bg-info-disabled":   { scale: "info", shade: 300 },
  "bg-info-subtle":     { scale: "info", shade: 100 },
  "text-info":          { scale: "info", shade: 700 },
  "text-info-hover":    { scale: "info", shade: 800 },
  "text-info-pressed":  { scale: "info", shade: 900 },
  "text-info-disabled": { scale: "info", shade: 400 },
  "icon-info":          { scale: "info", shade: 600 },
  "icon-info-hover":    { scale: "info", shade: 700 },
  "icon-info-pressed":  { scale: "info", shade: 800 },
  "icon-info-disabled": { scale: "info", shade: 400 },
  "border-info":          { scale: "info", shade: 400 },
  "border-info-hover":    { scale: "info", shade: 500 },
  "border-info-pressed":  { scale: "info", shade: 600 },
  "border-info-disabled": { scale: "info", shade: 300 },

  // SURFACE / LAYOUT
  "bg-surface":         { scale: "neutral", shade: 50  },
  "bg-surface-hover":   { scale: "neutral", shade: 100 },
  "bg-surface-raised":  { scale: "neutral", shade: 100 },
  "bg-surface-overlay": { scale: "neutral", shade: 200 },
  "bg-container":       { scale: "neutral", shade: 100 },
  "bg-container-hover": { scale: "neutral", shade: 200 },
  "bg-card":            { scale: "neutral", shade: 50  },
  "bg-card-hover":      { scale: "neutral", shade: 100 },
  "bg-navbar":          { scale: "neutral", shade: 50  },
  "bg-navbar-hover":    { scale: "neutral", shade: 100 },

  // ON-COLOR
  "text-on-primary":   { scale: "primary",   shade: 50  },
  "text-on-secondary": { scale: "secondary", shade: 50  },
  "text-on-success":   { scale: "success",   shade: 50  },
  "text-on-warning":   { scale: "warning",   shade: 900 },
  "text-on-error":     { scale: "error",     shade: 50  },
  "text-on-info":      { scale: "info",      shade: 50  },
  "icon-on-primary":   { scale: "primary",   shade: 50  },
  "icon-on-secondary": { scale: "secondary", shade: 50  },
  "icon-on-success":   { scale: "success",   shade: 50  },
  "icon-on-warning":   { scale: "warning",   shade: 900 },
  "icon-on-error":     { scale: "error",     shade: 50  },
  "icon-on-info":      { scale: "info",      shade: 50  },

  // FOCUS & LINKS
  "border-focus":    { scale: "primary", shade: 500 },
  "text-link":       { scale: "primary", shade: 600 },
  "text-link-hover": { scale: "primary", shade: 800 },
};

export const semanticDark: Partial<SemanticTokens> = {
  // PRIMARY (lighter for dark bg readability)
  "bg-primary":         { scale: "primary", shade: 400 },
  "bg-primary-hover":   { scale: "primary", shade: 300 },
  "bg-primary-pressed": { scale: "primary", shade: 500 },
  "bg-primary-subtle":  { scale: "primary", shade: 950 },
  "text-primary":       { scale: "primary", shade: 300 },
  "text-primary-hover": { scale: "primary", shade: 200 },
  "icon-primary":       { scale: "primary", shade: 400 },
  "border-primary":     { scale: "primary", shade: 600 },
  "border-focus":       { scale: "primary", shade: 400 },

  // SECONDARY
  "bg-secondary":         { scale: "secondary", shade: 400 },
  "bg-secondary-hover":   { scale: "secondary", shade: 300 },
  "bg-secondary-subtle":  { scale: "secondary", shade: 950 },
  "text-secondary":       { scale: "secondary", shade: 300 },
  "icon-secondary":       { scale: "secondary", shade: 400 },

  // NEUTRAL
  "bg-neutral":          { scale: "neutral", shade: 900 },
  "bg-neutral-hover":    { scale: "neutral", shade: 800 },
  "bg-neutral-pressed":  { scale: "neutral", shade: 700 },
  "bg-neutral-disabled": { scale: "neutral", shade: 800 },
  "bg-neutral-subtle":   { scale: "neutral", shade: 950 },
  "bg-neutral-inverse":  { scale: "neutral", shade: 50  },
  "text-neutral":          { scale: "neutral", shade: 50  },
  "text-neutral-hover":    { scale: "neutral", shade: 100 },
  "text-neutral-pressed":  { scale: "neutral", shade: 200 },
  "text-neutral-disabled": { scale: "neutral", shade: 600 },
  "text-neutral-subtle":   { scale: "neutral", shade: 300 },
  "text-neutral-inverse":  { scale: "neutral", shade: 900 },
  "icon-neutral":          { scale: "neutral", shade: 300 },
  "icon-neutral-hover":    { scale: "neutral", shade: 200 },
  "icon-neutral-disabled": { scale: "neutral", shade: 600 },
  "icon-neutral-inverse":  { scale: "neutral", shade: 900 },
  "border-neutral":          { scale: "neutral", shade: 700 },
  "border-neutral-hover":    { scale: "neutral", shade: 600 },
  "border-neutral-disabled": { scale: "neutral", shade: 800 },
  "border-neutral-strong":   { scale: "neutral", shade: 500 },

  // SUCCESS
  "bg-success":        { scale: "success", shade: 400 },
  "bg-success-subtle": { scale: "success", shade: 950 },
  "text-success":      { scale: "success", shade: 300 },
  "icon-success":      { scale: "success", shade: 400 },
  "border-success":    { scale: "success", shade: 600 },

  // WARNING
  "bg-warning":        { scale: "warning", shade: 400 },
  "bg-warning-subtle": { scale: "warning", shade: 950 },
  "text-warning":      { scale: "warning", shade: 300 },
  "icon-warning":      { scale: "warning", shade: 400 },
  "border-warning":    { scale: "warning", shade: 600 },

  // ERROR
  "bg-error":        { scale: "error", shade: 400 },
  "bg-error-subtle": { scale: "error", shade: 950 },
  "text-error":      { scale: "error", shade: 300 },
  "icon-error":      { scale: "error", shade: 400 },
  "border-error":    { scale: "error", shade: 600 },

  // INFO
  "bg-info":        { scale: "info", shade: 400 },
  "bg-info-subtle": { scale: "info", shade: 950 },
  "text-info":      { scale: "info", shade: 300 },
  "icon-info":      { scale: "info", shade: 400 },
  "border-info":    { scale: "info", shade: 600 },

  // SURFACE / LAYOUT
  "bg-surface":         { scale: "neutral", shade: 950 },
  "bg-surface-hover":   { scale: "neutral", shade: 900 },
  "bg-surface-raised":  { scale: "neutral", shade: 800 },
  "bg-surface-overlay": { scale: "neutral", shade: 800 },
  "bg-container":       { scale: "neutral", shade: 900 },
  "bg-container-hover": { scale: "neutral", shade: 800 },
  "bg-card":            { scale: "neutral", shade: 900 },
  "bg-card-hover":      { scale: "neutral", shade: 800 },
  "bg-navbar":          { scale: "neutral", shade: 950 },
  "bg-navbar-hover":    { scale: "neutral", shade: 900 },

  // LINKS
  "text-link":       { scale: "primary", shade: 300 },
  "text-link-hover": { scale: "primary", shade: 200 },
};
