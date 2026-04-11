import '@arpit194/themeforge'

declare module '@arpit194/themeforge' {
  // ── Primitive color scales ────────────────────────────────────────────────
  // ThemeForge generates --tf-color-<key>-50 through -950 for each
  interface CustomColorKeys {
    primary:   string  // indigo  #4F46E5 — brand, interactive
    secondary: string  // cyan    #06B6D4 — secondary actions
    neutral:   string  // gray    #6B7280 — surfaces, text, borders
    success:   string  // emerald #10B981
    warning:   string  // amber   #F59E0B
    error:     string  // red     #EF4444
    info:      string  // blue    #3B82F6
  }

  interface CustomSpacingKeys {
    panel: string
  }

  interface CustomSemanticKeys {

    // ── PRIMARY ──────────────────────────────────────────────────────────────
    'bg-primary':            SemanticColorRef
    'bg-primary-hover':      SemanticColorRef
    'bg-primary-pressed':    SemanticColorRef
    'bg-primary-disabled':   SemanticColorRef
    'bg-primary-subtle':     SemanticColorRef
    'text-primary':          SemanticColorRef
    'text-primary-hover':    SemanticColorRef
    'text-primary-pressed':  SemanticColorRef
    'text-primary-disabled': SemanticColorRef
    'text-primary-subtle':   SemanticColorRef
    'icon-primary':          SemanticColorRef
    'icon-primary-hover':    SemanticColorRef
    'icon-primary-pressed':  SemanticColorRef
    'icon-primary-disabled': SemanticColorRef
    'border-primary':          SemanticColorRef
    'border-primary-hover':    SemanticColorRef
    'border-primary-pressed':  SemanticColorRef
    'border-primary-disabled': SemanticColorRef
    'border-primary-strong':   SemanticColorRef

    // ── SECONDARY ────────────────────────────────────────────────────────────
    'bg-secondary':            SemanticColorRef
    'bg-secondary-hover':      SemanticColorRef
    'bg-secondary-pressed':    SemanticColorRef
    'bg-secondary-disabled':   SemanticColorRef
    'bg-secondary-subtle':     SemanticColorRef
    'text-secondary':          SemanticColorRef
    'text-secondary-hover':    SemanticColorRef
    'text-secondary-pressed':  SemanticColorRef
    'text-secondary-disabled': SemanticColorRef
    'text-secondary-subtle':   SemanticColorRef
    'icon-secondary':          SemanticColorRef
    'icon-secondary-hover':    SemanticColorRef
    'icon-secondary-pressed':  SemanticColorRef
    'icon-secondary-disabled': SemanticColorRef
    'border-secondary':          SemanticColorRef
    'border-secondary-hover':    SemanticColorRef
    'border-secondary-pressed':  SemanticColorRef
    'border-secondary-disabled': SemanticColorRef
    'border-secondary-strong':   SemanticColorRef

    // ── NEUTRAL ──────────────────────────────────────────────────────────────
    'bg-neutral':          SemanticColorRef
    'bg-neutral-hover':    SemanticColorRef
    'bg-neutral-pressed':  SemanticColorRef
    'bg-neutral-disabled': SemanticColorRef
    'bg-neutral-subtle':   SemanticColorRef
    'bg-neutral-inverse':  SemanticColorRef
    'text-neutral':          SemanticColorRef
    'text-neutral-hover':    SemanticColorRef
    'text-neutral-pressed':  SemanticColorRef
    'text-neutral-disabled': SemanticColorRef
    'text-neutral-subtle':   SemanticColorRef
    'text-neutral-inverse':  SemanticColorRef
    'icon-neutral':          SemanticColorRef
    'icon-neutral-hover':    SemanticColorRef
    'icon-neutral-pressed':  SemanticColorRef
    'icon-neutral-disabled': SemanticColorRef
    'icon-neutral-inverse':  SemanticColorRef
    'border-neutral':          SemanticColorRef
    'border-neutral-hover':    SemanticColorRef
    'border-neutral-pressed':  SemanticColorRef
    'border-neutral-disabled': SemanticColorRef
    'border-neutral-strong':   SemanticColorRef

    // ── SUCCESS ──────────────────────────────────────────────────────────────
    'bg-success':            SemanticColorRef
    'bg-success-hover':      SemanticColorRef
    'bg-success-pressed':    SemanticColorRef
    'bg-success-disabled':   SemanticColorRef
    'bg-success-subtle':     SemanticColorRef
    'text-success':          SemanticColorRef
    'text-success-hover':    SemanticColorRef
    'text-success-pressed':  SemanticColorRef
    'text-success-disabled': SemanticColorRef
    'icon-success':          SemanticColorRef
    'icon-success-hover':    SemanticColorRef
    'icon-success-pressed':  SemanticColorRef
    'icon-success-disabled': SemanticColorRef
    'border-success':          SemanticColorRef
    'border-success-hover':    SemanticColorRef
    'border-success-pressed':  SemanticColorRef
    'border-success-disabled': SemanticColorRef

    // ── WARNING ──────────────────────────────────────────────────────────────
    'bg-warning':            SemanticColorRef
    'bg-warning-hover':      SemanticColorRef
    'bg-warning-pressed':    SemanticColorRef
    'bg-warning-disabled':   SemanticColorRef
    'bg-warning-subtle':     SemanticColorRef
    'text-warning':          SemanticColorRef
    'text-warning-hover':    SemanticColorRef
    'text-warning-pressed':  SemanticColorRef
    'text-warning-disabled': SemanticColorRef
    'icon-warning':          SemanticColorRef
    'icon-warning-hover':    SemanticColorRef
    'icon-warning-pressed':  SemanticColorRef
    'icon-warning-disabled': SemanticColorRef
    'border-warning':          SemanticColorRef
    'border-warning-hover':    SemanticColorRef
    'border-warning-pressed':  SemanticColorRef
    'border-warning-disabled': SemanticColorRef

    // ── ERROR ────────────────────────────────────────────────────────────────
    'bg-error':            SemanticColorRef
    'bg-error-hover':      SemanticColorRef
    'bg-error-pressed':    SemanticColorRef
    'bg-error-disabled':   SemanticColorRef
    'bg-error-subtle':     SemanticColorRef
    'text-error':          SemanticColorRef
    'text-error-hover':    SemanticColorRef
    'text-error-pressed':  SemanticColorRef
    'text-error-disabled': SemanticColorRef
    'icon-error':          SemanticColorRef
    'icon-error-hover':    SemanticColorRef
    'icon-error-pressed':  SemanticColorRef
    'icon-error-disabled': SemanticColorRef
    'border-error':          SemanticColorRef
    'border-error-hover':    SemanticColorRef
    'border-error-pressed':  SemanticColorRef
    'border-error-disabled': SemanticColorRef

    // ── INFO ─────────────────────────────────────────────────────────────────
    'bg-info':            SemanticColorRef
    'bg-info-hover':      SemanticColorRef
    'bg-info-pressed':    SemanticColorRef
    'bg-info-disabled':   SemanticColorRef
    'bg-info-subtle':     SemanticColorRef
    'text-info':          SemanticColorRef
    'text-info-hover':    SemanticColorRef
    'text-info-pressed':  SemanticColorRef
    'text-info-disabled': SemanticColorRef
    'icon-info':          SemanticColorRef
    'icon-info-hover':    SemanticColorRef
    'icon-info-pressed':  SemanticColorRef
    'icon-info-disabled': SemanticColorRef
    'border-info':          SemanticColorRef
    'border-info-hover':    SemanticColorRef
    'border-info-pressed':  SemanticColorRef
    'border-info-disabled': SemanticColorRef

    // ── SURFACE / LAYOUT ─────────────────────────────────────────────────────
    'bg-surface':         SemanticColorRef
    'bg-surface-hover':   SemanticColorRef
    'bg-surface-raised':  SemanticColorRef
    'bg-surface-overlay': SemanticColorRef
    'bg-container':       SemanticColorRef
    'bg-container-hover': SemanticColorRef
    'bg-card':            SemanticColorRef
    'bg-card-hover':      SemanticColorRef
    'bg-navbar':          SemanticColorRef
    'bg-navbar-hover':    SemanticColorRef

    // ── ON-COLOR ─────────────────────────────────────────────────────────────
    'text-on-primary':   SemanticColorRef
    'text-on-secondary': SemanticColorRef
    'text-on-success':   SemanticColorRef
    'text-on-warning':   SemanticColorRef  // warning900 — amber needs dark text
    'text-on-error':     SemanticColorRef
    'text-on-info':      SemanticColorRef
    'icon-on-primary':   SemanticColorRef
    'icon-on-secondary': SemanticColorRef
    'icon-on-success':   SemanticColorRef
    'icon-on-warning':   SemanticColorRef
    'icon-on-error':     SemanticColorRef
    'icon-on-info':      SemanticColorRef

    // ── FOCUS & LINKS ─────────────────────────────────────────────────────────
    'border-focus':    SemanticColorRef
    'text-link':       SemanticColorRef
    'text-link-hover': SemanticColorRef
  }
}
