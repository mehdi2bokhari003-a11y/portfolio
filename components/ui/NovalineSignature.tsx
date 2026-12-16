/**
 * "Made by NOVALINE STUDIO": the studio's signature at the bottom of every site it builds.
 * Self-contained (own CSS, no theme colour needed), so the same file is copied as is in each project:
 * portfolio demos, les-voiles, kinedoc-frontend, uft-main. Keep the copies identical.
 *
 * Electric lime pill, readable on light and dark footers; a light sweeps across it every few seconds
 * (not with reduced motion), and the arrow moves on hover.
 */
const css = `
.nova-sign{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px 12px;margin:10px 0 0;font-size:12px;line-height:1.4;text-transform:uppercase}
.nova-sign a{position:relative;display:inline-flex;align-items:center;gap:9px;min-height:44px;padding:0 18px;overflow:hidden;border-radius:999px;background:#c6ff2e;color:#0b0b0b;font-size:13px;font-weight:800;letter-spacing:.1em;text-decoration:none;white-space:nowrap;box-shadow:0 0 0 1px rgba(11,11,11,.14),0 8px 28px -8px rgba(160,230,0,.6);transition:transform .25s ease,box-shadow .25s ease}
.nova-sign a::before{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 38%,rgba(255,255,255,.95) 50%,transparent 62%);transform:translateX(-100%);animation:nova-sweep 4.5s ease-in-out infinite}
.nova-sign a>*{position:relative}
.nova-sign svg{width:14px;height:14px;transition:transform .25s ease}
.nova-sign a:hover{transform:translateY(-2px) scale(1.03);box-shadow:0 0 0 1px rgba(11,11,11,.14),0 12px 34px -6px rgba(160,230,0,.85)}
.nova-sign a:hover svg{transform:translate(3px,-3px)}
.nova-sign a:focus-visible{outline:2px solid currentColor;outline-offset:3px}
@keyframes nova-sweep{0%,55%{transform:translateX(-100%)}85%,100%{transform:translateX(100%)}}
@media (prefers-reduced-motion:reduce){.nova-sign a::before{animation:none}.nova-sign a,.nova-sign svg{transition:none}}
`;

type Props = {
  /** "Réalisé par", "Made by"… in the site's language. */
  label: string;
  /** Default: the studio's site, in a new tab. The portfolio's own demos pass a path (same tab). */
  href?: string;
};

export function NovalineSignature({ label, href = "https://novaline-studio.vercel.app" }: Props) {
  const external = href.startsWith("http");
  return (
    <div className="nova-sign">
      <style href="nova-sign" precedence="default">
        {css}
      </style>
      <span>{label}</span>
      <a href={href} dir="ltr" {...(external && { target: "_blank", rel: "noopener" })}>
        <span>Novaline Studio</span>
        <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2.5 11.5 11 3M4.5 2.5h7v7" />
        </svg>
      </a>
    </div>
  );
}
