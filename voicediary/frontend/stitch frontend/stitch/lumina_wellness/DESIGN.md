# Design System Strategy: AI-Powered Wellness Editorial

## 1. Overview & Creative North Star

**Creative North Star: "The Luminous Sanctuary"**
This design system moves away from the clinical, rigid structures of traditional health apps toward a space that feels like a digital sanctuary. It leverages the precision of AI through an editorial lens—utilizing high-contrast typography, ethereal layering, and intentional asymmetry to guide the user. 

We reject the "boxed-in" template look. Instead, we create an experience that feels fluid and organic. By combining the authoritative weight of editorial layouts with the soft, innovative tech of glassmorphism and pastel gradients, we establish a brand that is simultaneously trustworthy and cutting-edge. The layout is not a grid to be filled; it is a canvas where information is curated with breathing room and tonal depth.

---

## 2. Colors

The palette is designed to evoke calm and sophistication, using purples and blues to represent AI intelligence and pinks to represent human vitality.

### Palette Highlights
- **Primary Highlights:** Use `primary` (#90009f) and `secondary` (#0042c7) for critical actions.
- **The Surface Tonal Scale:** Utilize `surface_container_lowest` (#ffffff) through `surface_container_highest` (#e7e0eb) to define information hierarchy.

### The "No-Line" Rule
**Explicit Instruction:** Designers are prohibited from using 1px solid borders for sectioning or containment. Boundaries must be defined solely through:
- **Background Color Shifts:** Placing a `surface_container_low` card on a `surface` background.
- **Tonal Transitions:** Using soft gradients to separate the header from the body.
- **Negative Space:** Relying on the spacing scale to group related elements.

### The "Glass & Gradient" Rule
To elevate the UI beyond a standard flat design, use **Glassmorphism** for floating elements (like navigation bars or quick-action modals). 
- **Recipe:** Combine a semi-transparent `surface` color with a `backdrop-blur` (10px–20px).
- **Signature Textures:** Apply linear gradients (e.g., `primary` to `primary_container`) to hero backgrounds and main CTAs. This adds a "visual soul" that mimics natural light and professional editorial finishes.

---

## 3. Typography

The typographic system utilizes a sophisticated trio of typefaces to establish an editorial hierarchy that feels both professional and accessible.

- **The Display & Headline Scale (`plusJakartaSans`):** This is our "Editorial Voice." Large-scale, bold headings provide an authoritative yet modern feel. Use these to anchor pages and lead the user's eye.
- **The Body Scale (`inter`):** Used for all functional reading. It is highly legible and provides a neutral balance to the expressive headlines.
- **The Label Scale (`manrope`):** Reserved for technical data, metadata, and AI-generated insights. The distinct geometry of Manrope signals "Information" to the user.

**Editorial Tip:** Use intentional asymmetry by pairing a `display-lg` headline with a significant amount of white space on one side, allowing the `body-md` text to sit slightly offset below it.

---

## 4. Elevation & Depth

We convey hierarchy through **Tonal Layering** rather than traditional drop shadows or structural lines.

- **The Layering Principle:** Treat the UI as stacked sheets of frosted glass. Place a `surface_container_lowest` card on top of a `surface_container_low` section to create a "soft lift." The higher the importance, the lighter/brighter the surface tier should be.
- **Ambient Shadows:** For elements that must "float" (e.g., FABs or Modals), use extra-diffused shadows.
    - **Specs:** Blur 20px–40px, Opacity 4%–8%.
    - **Color:** Use a tinted version of `on_surface` (deep purple-grey) instead of pure black to maintain a soft, natural aesthetic.
- **The "Ghost Border" Fallback:** If a container needs more definition for accessibility, use the `outline_variant` at **10% opacity**. Never use 100% opaque borders.
- **Glassmorphism Integration:** Use semi-transparent layers to allow background gradients (pinks/purples) to bleed through the UI components, ensuring the app feels like a singular, integrated environment.

---

## 5. Components

### Buttons
- **Primary:** High-gloss gradient (`primary` to `primary_container`) with `xl` (3rem) roundedness. 
- **Secondary:** `surface_container_high` background with `primary` colored text. No border.
- **Tertiary:** Pure text using `secondary` color, paired with a small, high-quality icon.

### Cards & Lists
- **Rule:** **Forbid the use of divider lines.**
- Use `vertical white space` from the spacing scale to separate list items.
- For cards, use `surface_container_low` backgrounds. If multiple cards are grouped, use subtle background shifts to differentiate them.

### Input Fields
- **Styling:** Soft `md` rounded corners with a `surface_container_highest` background.
- **State:** On focus, use a "Ghost Border" of `primary` at 20% opacity and a very subtle ambient shadow to lift the field.

### Signature AI Components
- **Insight Cards:** Use a glassmorphic background with a `primary_fixed_dim` tint to signify AI-generated content.
- **Progress Orbs:** Instead of flat progress bars, use soft, glowing circular gradients to represent health metrics (e.g., sleep, hydration).

---

## 6. Do's and Don'ts

### Do
- **Do** embrace white space. If a layout feels "crowded," remove an element rather than shrinking it.
- **Do** use `xl` (3rem) or `full` roundedness for buttons and chips to maintain the "Soft Modern" aesthetic.
- **Do** ensure text on pastel gradients meets WCAG AA contrast ratios by using `on_surface` or `primary` for text.
- **Do** use high-quality, thin-stroke iconography that matches the weight of the `label-md` typography.

### Don't
- **Don't** use 1px solid borders to separate sections. It breaks the "Luminous Sanctuary" illusion.
- **Don't** use pure black (#000000) for text; use `on_surface` (#1d1a22) for a more sophisticated, high-end feel.
- **Don't** use standard "Material Design" shadows. Keep shadows airy, diffused, and almost imperceptible.
- **Don't** over-complicate the glassmorphism. Use it sparingly for navigation and high-level overlays to maintain performance and clarity.