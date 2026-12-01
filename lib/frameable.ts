/**
 * Server-side check (run while the page is prerendered): may `url` be shown in an <iframe>
 * on `embedder` (the portfolio's origin)? Reads the response headers:
 * - Content-Security-Policy `frame-ancestors` (wins over X-Frame-Options when present)
 * - X-Frame-Options DENY / SAMEORIGIN
 * A browser cannot read these headers from a cross-origin page, hence the check here.
 * Network error or timeout → true: the interactive window still has "Open in new tab".
 */
export async function canEmbed(url: string, embedder: string): Promise<boolean> {
  if (url.startsWith("/")) return true; // demo hosted by the portfolio itself (same origin)
  let res: Response;
  try {
    res = await fetch(url, { cache: "force-cache", redirect: "follow", signal: AbortSignal.timeout(5000) });
  } catch {
    console.warn(`⚠ canEmbed: could not reach ${url}, assuming it can be embedded`);
    return true;
  }
  const framed = new URL(res.url || url);
  const from = new URL(embedder);

  const csp = res.headers.get("content-security-policy");
  if (csp) {
    // Several policies may be comma-joined: every one must allow the embedder
    const lists = csp
      .split(",")
      .map((policy) => policy.split(";").map((d) => d.trim().split(/\s+/)))
      .map((directives) => directives.find(([name]) => name.toLowerCase() === "frame-ancestors")?.slice(1))
      .filter((list): list is string[] => list !== undefined);
    if (lists.length) return lists.every((sources) => sources.some((s) => matches(s, from, framed)));
  }

  const xfo = res.headers.get("x-frame-options")?.toLowerCase().trim();
  if (xfo === "deny") return false;
  if (xfo === "sameorigin") return from.origin === framed.origin;
  return true;
}

/** One CSP source expression against the embedder's origin. */
function matches(source: string, from: URL, framed: URL): boolean {
  const s = source.toLowerCase();
  if (s === "*") return true;
  if (s === "'none'") return false;
  if (s === "'self'") return from.origin === framed.origin;
  if (/^[a-z][a-z0-9+.-]*:$/.test(s)) return from.protocol === s; // scheme only, e.g. "https:"

  const m = s.match(/^(?:([a-z][a-z0-9+.-]*):\/\/)?(\*\.)?([^:/]+)(?::(\d+|\*))?/);
  if (!m) return false;
  const [, scheme, wildcard, host, port] = m;
  if (scheme && `${scheme}:` !== from.protocol) return false;
  if (wildcard ? !from.hostname.endsWith(`.${host}`) : from.hostname !== host) return false;
  if (port && port !== "*" && port !== (from.port || (from.protocol === "https:" ? "443" : "80"))) return false;
  return true;
}
