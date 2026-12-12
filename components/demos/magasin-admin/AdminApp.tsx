"use client";
/**
 * Admin of the shop (separate site at /demos/magasin-admin): login with a code, then the sections
 * (hash routes, so it works as an installed app). Two roles: the owner sees everything; the manager
 * has no turnover, no promos, no home page or settings.
 *
 * DEMO MODE: the data lives in this browser (lib/demos/magasin/store.ts) and the shop follows it live.
 */
import { createContext, useCallback, useContext, useEffect, useState, useSyncExternalStore } from "react";
import { type Account, type Data, load, subscribe, update as storeUpdate } from "@/lib/demos/magasin/store";
import { Customers } from "./Customers";
import { Dashboard } from "./Dashboard";
import { HomeEditor } from "./HomeEditor";
import { Orders } from "./Orders";
import { Pos } from "./Pos";
import { ProductEditor, Products } from "./Products";
import { Promos } from "./Promos";
import { Settings } from "./Settings";
import { Stock } from "./Stock";
import { Button } from "./ui";

const SESSION_KEY = "magasin-admin-session";
/**
 * Login screen (account + code). Off for now: the admin opens directly as the owner.
 * Set to true to bring back the login and the owner / manager roles.
 */
const LOGIN = false;

export type Section = "tableau" | "commandes" | "produits" | "stock" | "caisse" | "clients" | "promos" | "accueil" | "reglages";
const NAV: { id: Section; label: string; icon: string; ownerOnly?: boolean }[] = [
  { id: "tableau", label: "Tableau de bord", icon: "M4 13h6V4H4zM14 20h6v-9h-6zM14 4v5h6V4zM4 20h6v-3H4z" },
  { id: "commandes", label: "Commandes", icon: "M6 7h12l-1 13H7zM9 7a3 3 0 0 1 6 0" },
  { id: "produits", label: "Produits", icon: "M8 4 4 7l2 3 2-1v11h8V9l2 1 2-3-4-3a4 4 0 0 1-8 0z" },
  { id: "stock", label: "Stock", icon: "M3 8l9-4 9 4-9 4zM3 8v8l9 4 9-4V8M12 12v8" },
  { id: "caisse", label: "Caisse", icon: "M4 9h16v11H4zM7 9V4h10v5M8 13h2M8 16h2M12 13h4" },
  { id: "clients", label: "Clients", icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20a8 8 0 0 1 16 0" },
  { id: "promos", label: "Promos", icon: "M20 12 12 20 4 12V4h8zM8 8h.01", ownerOnly: true },
  { id: "accueil", label: "Page d'accueil", icon: "M3 11 12 4l9 7M5 10v10h14V10", ownerOnly: true },
  { id: "reglages", label: "Réglages", icon: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12l2-1-2-4-2 1-2-2V4h-4v2L9 8 7 7l-2 4 2 1v0l-2 1 2 4 2-1 2 2v2h4v-2l2-2 2 1 2-4z", ownerOnly: true },
];
const MOBILE_MAIN: Section[] = ["tableau", "commandes", "produits", "stock"];

type Ctx = {
  data: Data;
  me: Account;
  owner: boolean;
  /** Change the data (copy → fn → save). Shows the error if the browser storage is full. */
  update: (fn: (d: Data) => void, done?: string) => boolean;
  toast: (msg: string) => void;
  go: (path: string) => void;
};
const AdminContext = createContext<Ctx | null>(null);
export function useAdmin() {
  const c = useContext(AdminContext);
  if (!c) throw new Error("useAdmin outside <AdminApp>");
  return c;
}

const getHash = () => (typeof window === "undefined" ? "" : window.location.hash.replace(/^#\/?/, ""));
function useHash() {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener("hashchange", cb);
      return () => window.removeEventListener("hashchange", cb);
    },
    getHash,
    () => "",
  );
}

export function AdminApp() {
  const data = useSyncExternalStore(subscribe, load, () => null);
  const [meId, setMeId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [msg, setMsg] = useState<{ text: string; key: number } | null>(null);
  const hash = useHash();

  useEffect(() => {
    queueMicrotask(() => {
      try {
        setMeId(sessionStorage.getItem(SESSION_KEY));
      } catch {}
      setReady(true);
    });
  }, []);

  const toast = useCallback((text: string) => setMsg({ text, key: Date.now() }), []);
  useEffect(() => {
    if (!msg) return;
    const id = window.setTimeout(() => setMsg(null), 2600);
    return () => window.clearTimeout(id);
  }, [msg]);

  if (!data || !ready) return null;
  const me = LOGIN ? (data.accounts.find((a) => a.id === meId) ?? null) : (data.accounts.find((a) => a.role === "proprietaire") ?? data.accounts[0]);
  if (!me) return <Login data={data} onIn={(id) => (sessionStorage.setItem(SESSION_KEY, id), setMeId(id))} />;

  const owner = me.role === "proprietaire";
  const [section, ...rest] = hash.split("/") as [Section, ...string[]];
  const allowed = NAV.filter((n) => owner || !n.ownerOnly);
  const current: Section = allowed.some((n) => n.id === section) ? section : "tableau";
  const param = rest.join("/");

  const ctx: Ctx = {
    data,
    me,
    owner,
    toast,
    go: (path) => {
      window.location.hash = `/${path}`;
      window.scrollTo(0, 0);
    },
    update: (fn, done) => {
      try {
        storeUpdate(fn);
        if (done) toast(done);
        return true;
      } catch (e) {
        toast(e instanceof Error ? e.message : "Enregistrement impossible.");
        return false;
      }
    },
  };
  const logout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setMeId(null);
  };
  const newOrders = data.orders.filter((o) => o.status === "nouvelle").length;

  return (
    <AdminContext.Provider value={ctx}>
      <div className="md:grid md:min-h-svh md:grid-cols-[232px_1fr]">
        {/* Desktop sidebar */}
        <aside className="sticky top-0 hidden h-svh flex-col bg-ad-ink text-white md:flex">
          <div className="px-5 pt-6 pb-5">
            <Logo />
            <p className="m-0 mt-2 text-[11px] tracking-[0.2em] text-white/50 uppercase">Admin</p>
          </div>
          <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3">
            {allowed.map((n) => (
              <a
                key={n.id}
                href={`#/${n.id}`}
                aria-current={current === n.id ? "page" : undefined}
                className={`mb-0.5 flex min-h-10 items-center gap-3 rounded-lg px-3 text-[13px] no-underline ${current === n.id ? "bg-white text-ad-ink" : "text-white/75 hover:bg-white/10 hover:text-white"}`}
              >
                <Icon d={n.icon} />
                <span className="flex-1">{n.label}</span>
                {n.id === "commandes" && newOrders > 0 && <span className="rounded-full bg-[#e8eefb] px-1.5 text-[11px] font-semibold text-ad-info">{newOrders}</span>}
              </a>
            ))}
          </nav>
          <div className="border-t border-white/10 p-4 text-xs">
            <a href="/demos/magasin" target="_blank" rel="noopener" className="flex min-h-9 items-center gap-2 text-white no-underline hover:underline">
              Voir le site ↗
            </a>
            <div className="mt-2 flex items-center justify-between gap-2 text-white/60">
              <span>
                {me.name} · {owner ? "propriétaire" : "gérant"}
              </span>
              {LOGIN && (
                <button type="button" onClick={logout} className="min-h-9 text-white underline underline-offset-2">
                  Sortir
                </button>
              )}
            </div>
          </div>
        </aside>

        {/* Mobile top bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between bg-ad-ink px-4 py-2 text-white md:hidden">
          <Logo small />
          <div className="flex items-center gap-1 text-xs">
            <a href="/demos/magasin" target="_blank" rel="noopener" className="inline-flex min-h-10 items-center px-2 text-white no-underline">
              Site ↗
            </a>
            {LOGIN && (
              <button type="button" onClick={logout} className="min-h-10 px-2 text-white/80 underline underline-offset-2">
                Sortir
              </button>
            )}
          </div>
        </header>

        <main className="min-w-0 px-4 pt-5 pb-28 md:px-8 md:pt-8 md:pb-12">
          <p className="m-0 mb-4 rounded-lg bg-[#fff6e5] px-3 py-2 text-xs text-ad-warn">
            Mode démo : les données sont gardées dans ce navigateur, le site <a href="/demos/magasin" target="_blank" rel="noopener" className="text-ad-warn">/demos/magasin</a> les suit en direct.
          </p>
          {current === "tableau" && <Dashboard />}
          {current === "commandes" && <Orders id={param} />}
          {current === "produits" && (param ? <ProductEditor slug={param} /> : <Products />)}
          {current === "stock" && <Stock />}
          {current === "caisse" && <Pos />}
          {current === "clients" && <Customers phone={decodeURIComponent(param)} />}
          {current === "promos" && <Promos />}
          {current === "accueil" && <HomeEditor />}
          {current === "reglages" && <Settings />}
        </main>

        {/* Mobile bottom bar */}
        <MobileNav current={current} allowed={allowed} newOrders={newOrders} />
      </div>
      {msg && (
        <div key={msg.key} role="status" className="ad-toast fixed inset-x-0 bottom-20 z-50 flex justify-center px-4 md:bottom-6">
          <p className="m-0 rounded-full bg-ad-ink px-4 py-2.5 text-[13px] text-white shadow-lg">{msg.text}</p>
        </div>
      )}
    </AdminContext.Provider>
  );
}

function MobileNav({ current, allowed, newOrders }: { current: Section; allowed: typeof NAV; newOrders: number }) {
  const [more, setMore] = useState(false);
  const main = allowed.filter((n) => MOBILE_MAIN.includes(n.id));
  const others = allowed.filter((n) => !MOBILE_MAIN.includes(n.id));
  return (
    <>
      {more && (
        <div className="fixed inset-x-3 bottom-[76px] z-30 rounded-2xl border border-ad-line bg-white p-2 shadow-xl md:hidden">
          {others.map((n) => (
            <a key={n.id} href={`#/${n.id}`} onClick={() => setMore(false)} className={`flex min-h-12 items-center gap-3 rounded-lg px-3 text-[14px] no-underline ${current === n.id ? "bg-ad-soft font-medium text-ad-ink" : "text-ad-ink"}`}>
              <Icon d={n.icon} />
              {n.label}
            </a>
          ))}
        </div>
      )}
      <nav aria-label="Admin" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-ad-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
        {main.map((n) => (
          <a
            key={n.id}
            href={`#/${n.id}`}
            onClick={() => setMore(false)}
            aria-current={current === n.id ? "page" : undefined}
            className={`relative flex min-h-[60px] flex-col items-center justify-center gap-1 text-[10px] no-underline ${current === n.id ? "text-ad-ink" : "text-ad-mute"}`}
          >
            <Icon d={n.icon} />
            {n.id === "tableau" ? "Accueil" : n.label}
            {n.id === "commandes" && newOrders > 0 && <span className="absolute top-2 right-[calc(50%-18px)] rounded-full bg-ad-info px-1.5 text-[10px] text-white">{newOrders}</span>}
          </a>
        ))}
        <button type="button" aria-expanded={more} onClick={() => setMore((v) => !v)} className={`flex min-h-[60px] flex-col items-center justify-center gap-1 text-[10px] ${more || !MOBILE_MAIN.includes(current) ? "text-ad-ink" : "text-ad-mute"}`}>
          <Icon d="M5 12h.01M12 12h.01M19 12h.01" />
          Plus
        </button>
      </nav>
    </>
  );
}

function Icon({ d }: { d: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function Logo({ small }: { small?: boolean }) {
  const { settings } = load();
  return settings.logo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={settings.logo} alt={settings.name || "Logo"} className={`w-auto invert ${small ? "h-8" : "h-11"}`} />
  ) : (
    <span className="font-ad-display text-xl uppercase">{settings.name || "Boutique"}</span>
  );
}

function Login({ data, onIn }: { data: Data; onIn: (id: string) => void }) {
  const [who, setWho] = useState(data.accounts[0]?.id ?? "");
  const [pin, setPin] = useState("");
  const [err, setErr] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const a = data.accounts.find((x) => x.id === who);
    if (a && a.pin === pin) onIn(a.id);
    else {
      setErr("Code incorrect.");
      setPin("");
    }
  };
  return (
    <main className="grid min-h-svh place-items-center bg-ad-ink px-4">
      <form onSubmit={submit} className="w-full max-w-[380px] rounded-2xl bg-white p-6">
        <div className="flex justify-center rounded-xl bg-ad-ink py-5">
          <Logo />
        </div>
        <h1 className="m-0 mt-5 text-center font-ad-display text-2xl uppercase">Espace gestion</h1>
        <p className="m-0 mt-1 text-center text-[13px] text-ad-mute">Site, stock et commandes du magasin.</p>
        <fieldset className="m-0 mt-5 grid grid-cols-2 gap-2 border-0 p-0">
          <legend className="mb-2 text-xs font-medium text-ad-mute">Qui êtes-vous ?</legend>
          {data.accounts.map((a) => (
            <button
              key={a.id}
              type="button"
              aria-pressed={who === a.id}
              onClick={() => setWho(a.id)}
              className={`min-h-14 rounded-xl border px-3 text-left text-[13px] ${who === a.id ? "border-ad-ink bg-ad-ink text-white" : "border-ad-line"}`}
            >
              <span className="block font-medium">{a.name}</span>
              <span className={`block text-[11px] ${who === a.id ? "text-white/70" : "text-ad-mute"}`}>{a.role === "proprietaire" ? "Propriétaire" : "Gérant"}</span>
            </button>
          ))}
        </fieldset>
        <label className="mt-4 block text-xs font-medium text-ad-mute">
          Code
          <input
            value={pin}
            onChange={(e) => (setPin(e.target.value.replace(/\D/g, "").slice(0, 8)), setErr(""))}
            inputMode="numeric"
            type="password"
            autoComplete="current-password"
            aria-invalid={!!err}
            className="mt-1 block min-h-12 w-full rounded-lg border border-ad-line px-3 text-center text-xl tracking-[0.5em]"
          />
        </label>
        {err && (
          <p role="alert" className="m-0 mt-2 text-xs text-ad-bad">
            {err}
          </p>
        )}
        <Button type="submit" className="mt-4 w-full" disabled={pin.length < 4}>
          Entrer
        </Button>
        <p className="m-0 mt-4 text-center text-[11px] text-ad-mute">Démo : les codes de départ sont donnés avec la proposition.</p>
      </form>
    </main>
  );
}
