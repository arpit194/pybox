import '@arpit194/themeforge'

declare module '@arpit194/themeforge' {
  // Custom primitive color scales
  // ThemeForge generates --tf-color-<key>-50 through -950 for each
  interface CustomColorKeys {
    accent: string   // interactive — run button, focus rings, links
    surface: string  // editor and panel backgrounds
    ink: string      // text and icon colours
  }

  // Custom spacing tokens
  interface CustomSpacingKeys {
    panel: string    // gutter between editor and output panel
  }

  // Custom semantic tokens — point at our custom scales above
  // ThemeForge generates --tf-color-<key> for each, resolved at runtime
  interface CustomSemanticKeys {
    // Backgrounds
    'bg-base':          SemanticColorRef   // app shell background
    'bg-editor':        SemanticColorRef   // monaco editor pane
    'bg-panel':         SemanticColorRef   // output / terminal panel
    'bg-overlay':       SemanticColorRef   // modals, dropdowns
    'bg-action':        SemanticColorRef   // run button bg
    'bg-action-hover':  SemanticColorRef   // run button hover
    'bg-action-active': SemanticColorRef   // run button active/pressed
    'bg-action-subtle': SemanticColorRef   // ghost element hover tint

    // Text
    'text-base':        SemanticColorRef   // primary readable text
    'text-muted':       SemanticColorRef   // labels, secondary text
    'text-faint':       SemanticColorRef   // placeholders, disabled
    'text-on-action':   SemanticColorRef   // text sitting on accent bg

    // Borders
    'border-ui':        SemanticColorRef   // default panel/input border
    'border-ui-strong': SemanticColorRef   // stronger dividers
    'border-focus':     SemanticColorRef   // focus ring colour

    // Output panel
    'text-stdout':      SemanticColorRef   // normal output text
    'text-stderr':      SemanticColorRef   // error output text

    // Accent text (brand, active indicators)
    'text-accent':      SemanticColorRef   // accent-coloured text on any bg
  }
}
