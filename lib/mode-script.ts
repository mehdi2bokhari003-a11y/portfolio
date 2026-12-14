/** Client / recruiter view (see lib/mode.ts). Server-safe: no React import. */
/** Runs in <head> before the first paint: ?for=… else the last choice, else "client". */
export const MODE_SCRIPT = `try{var p=new URLSearchParams(location.search).get("for"),m=p==="recruiter"||p==="client"?p:localStorage.getItem("mode");if(p===m)localStorage.setItem("mode",m);document.documentElement.dataset.mode=m==="recruiter"?"recruiter":"client"}catch(e){document.documentElement.dataset.mode="client"}`;
