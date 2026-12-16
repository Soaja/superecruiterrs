import { siFacebook, siInstagram, siViber, siWhatsapp } from "simple-icons";

/**
 * Brand glyphs (simple-icons, CC0). lucide-react 1.x no longer ships brand
 * icons; LinkedIn was removed from simple-icons, so it's a minimal "in" mark.
 */
function Glyph({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
      <path d={path} />
    </svg>
  );
}

export const WhatsAppIcon = ({ className }: { className?: string }) => <Glyph path={siWhatsapp.path} className={className} />;
export const ViberIcon = ({ className }: { className?: string }) => <Glyph path={siViber.path} className={className} />;
export const InstagramIcon = ({ className }: { className?: string }) => <Glyph path={siInstagram.path} className={className} />;
export const FacebookIcon = ({ className }: { className?: string }) => <Glyph path={siFacebook.path} className={className} />;

export function LinkedInIcon({ className }: { className?: string }) {
  // "in" drawn as paths, not <text>: no font dependency and no stray text
  // content for assistive tech (the link carries aria-label="LinkedIn").
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <rect x="1.5" y="1.5" width="21" height="21" rx="4" fill="currentColor" />
      <g fill="var(--ink)">
        <circle cx="7.4" cy="7.4" r="1.6" />
        <rect x="6.1" y="9.8" width="2.6" height="8.2" />
        <path d="M10.6 9.8h2.5v1.2c.5-.9 1.6-1.4 2.8-1.4 2.2 0 3.3 1.4 3.3 3.8V18h-2.6v-4.2c0-1.1-.4-1.9-1.5-1.9s-1.9.8-1.9 2V18h-2.6z" />
      </g>
    </svg>
  );
}
