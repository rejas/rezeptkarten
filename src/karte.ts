/**
 * Karten-Renderer: Rezept -> HTML im Rezeptkarten-Design (A4, 794 x 1123 px).
 * Läuft unverändert im Browser (HTML-Vorlage) und in Node (PDF, Vorschau).
 */
import type { Rezept } from "./typen.ts";

/** Seitenregeln für PDF und Einzelseite: Papiergröße und fester Seitenkörper. */
export const KARTE_SEITE = `
@page { size: 794px 1123px; margin: 0 }
html,body{margin:0;padding:0}
body{width:794px;height:1123px;background:#FBF6EE;color:#2B1B10;font-family:'Fira Sans','Inter',sans-serif}
`;

/** Regeln der Karte selbst (ab .page). Ohne feste Körpergröße, auch im Browser verwendbar. */
export const KARTE_BLATT = `
*{box-sizing:border-box}
.page{width:794px;height:1123px;display:flex;flex-direction:column;overflow:hidden}
.hd{display:flex;height:236px;background:#5A3A22;color:#FBF6EE;flex:none}
.hl{flex:1;padding:34px 24px 28px 48px;display:flex;flex-direction:column;justify-content:space-between;min-width:0}
.eb{font-size:13px;font-weight:700;letter-spacing:2px;color:#F2B880;text-transform:uppercase}
.tag{margin-left:10px;padding:2px 9px;border:1px solid #F2B880;border-radius:999px;font-size:11px;letter-spacing:1px;white-space:nowrap}
h1{margin:0;font-family:'Bitter','DejaVu Serif',serif;font-weight:800;line-height:1.08;text-wrap:balance}
.sub{margin:12px 0 0;font-size:16px;line-height:1.4;color:#F3E6D5}
.hr{width:268px;background:#E9B77E;position:relative;flex:none}
.hr img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.hr img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.hr .cat{position:absolute;left:0;right:0;bottom:16px;text-align:center;font-family:'Bitter','DejaVu Serif',serif;font-weight:800;font-size:17px;color:#5A3A22;letter-spacing:1px;text-transform:uppercase}
.meta{display:flex;background:#fff;border-bottom:2px solid #E3D3BE;flex:none}
.meta div{flex:1;padding:13px 6px;text-align:center;border-right:1px solid #E3D3BE}
.meta div:last-child{border-right:0}
.meta b{display:block;font-family:'Bitter','DejaVu Serif',serif;font-weight:800;font-size:22px;color:#B4531C;line-height:1.15}
.meta span{font-size:13px;font-weight:600;color:#5C4636}
.body{flex:1;min-height:0;overflow:hidden;padding:26px 48px 0}
.cols{display:flex;gap:34px;align-items:flex-start}
.left{width:262px;flex:none}
.right{flex:1;min-width:0}
h2{margin:0 0 10px;font-family:'Bitter','DejaVu Serif',serif;font-size:24px;color:#5A3A22;font-weight:700}
.ing{border-top:2px solid #5A3A22}
.ing .r{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid #D9C7AE;font-size:15px;line-height:1.3}
.ing .r b{white-space:nowrap;text-align:right;flex:none;max-width:48%;white-space:normal}
.ing .g{padding:10px 0 4px;font-weight:700;font-size:13px;letter-spacing:1px;text-transform:uppercase;color:#B4531C;border-bottom:1px solid #D9C7AE}
.steps{display:flex;flex-direction:column;gap:12px}
.st{display:flex;gap:13px;align-items:flex-start}
.n{flex:none;width:30px;height:30px;border-radius:50%;background:#B4531C;color:#fff;font-weight:800;font-size:15px;display:flex;align-items:center;justify-content:center}
.st p{margin:3px 0 0;font-size:15.5px;line-height:1.42}
.note{margin-top:16px;padding:12px 15px;background:#F6E7D2;font-size:14px;line-height:1.42;color:#3E2A1A}
.nut{margin:14px 48px 0;border:2px solid #5A3A22;display:flex;flex:none}
.nut .l{flex:none;width:130px;padding:10px 14px;background:#5A3A22;color:#FBF6EE;font-family:'Bitter','DejaVu Serif',serif;font-weight:800;font-size:17px;display:flex;flex-direction:column;justify-content:center}
.nut .l small{font-family:'Fira Sans',sans-serif;font-weight:400;font-size:12px;color:#F3E6D5}
.nut .c{flex:1;padding:9px 6px;text-align:center;border-right:1px solid #D9C7AE}
.nut .c:last-child{border-right:0}
.nut .c b{display:block;font-family:'Bitter','DejaVu Serif',serif;font-weight:800;font-size:20px}
.nut .c span{font-size:12.5px;font-weight:600;color:#5C4636}
.ft{padding:12px 48px 22px;display:flex;justify-content:space-between;gap:20px;font-size:12.5px;line-height:1.35;color:#5C4636;flex:none}
`;

export const KARTE_CSS = KARTE_SEITE + KARTE_BLATT;

/** Passt die Schriftgröße des Inhalts so an, dass er genau auf die Seite passt (50 % bis 130 %). */
export const FIT_JS = `(function(){var b=document.querySelector('.body'),c=document.querySelector('.bc');if(!b||!c)return;
var avail=function(){return b.clientHeight-34},h=function(){return c.getBoundingClientRect().height};
var z=1;c.style.zoom=z;
while(h()<avail()-70&&z<1.3){z+=0.02;c.style.zoom=z}
while(h()>avail()&&z>0.5){z-=0.02;c.style.zoom=z}
document.documentElement.setAttribute('data-fit',z.toFixed(2)+':'+(h()>avail()+1?'OVER':'ok'))})()`;

export function esc(s: unknown): string {
  return String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
}

/** Dateiname ohne Sonderzeichen (Buchstaben, Ziffern, Leerzeichen, . _ -). */
export function safe(name: string): string {
  return name.replace(/[^\p{L}\p{N}_\s.\-]/gu, "").replace(/\s+/g, " ").trim();
}

/** Dateiname (ohne Endung) für die Ausgabe eines Rezepts. */
export function dateiname(r: Rezept): string {
  return r.fname ?? safe(r.title);
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Dekorative Illustration (Kekse), abhängig vom Titel. Wird nur ohne `bild` verwendet. */
export function blob(title: string): string {
  const h = hash(title);
  const cols = ["#C98B4E", "#D69A5C", "#B4531C"];
  const sp: [number, number, number][] = [
    [70 + ((h >>> 3) % 50), 90 + ((h >>> 7) % 40), 54 + ((h >>> 11) % 18)],
    [170 + ((h >>> 13) % 40), 60 + ((h >>> 17) % 40), 40 + ((h >>> 19) % 16)],
    [150 + ((h >>> 23) % 50), 160 + ((h >>> 29) % 30), 34 + ((h >>> 31) % 14)],
  ];
  let o = "";
  sp.forEach(([x, y, r], k) => {
    o += `<circle cx="${x}" cy="${y}" r="${r}" fill="${cols[(h >>> (k * 5)) % 3]}"/>`;
    o += `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#A86A33" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>`;
    for (let j = 0; j < 4; j++) {
      const dx = ((h >>> (k * 7 + j * 3)) % 21) - 10;
      const dy = ((h >>> (k * 5 + j * 4 + 1)) % 21) - 10;
      o += `<circle cx="${x + Math.floor((dx * r) / 14)}" cy="${y + Math.floor((dy * r) / 14)}" r="4" fill="#7A4A25"/>`;
    }
  });
  return `<svg width="268" height="236" viewBox="0 0 268 236" aria-hidden="true" style="position:absolute;left:0;top:0">${o}</svg>`;
}

const GRUPPE = 'style="font-weight:700;font-size:13px;letter-spacing:1px;text-transform:uppercase;color:#B4531C;margin-top:4px"';

/** Das Seitenelement (<div class="page">) einer Karte. */
export function renderKarte(r: Rezept): string {
  const t = r.title;
  const n = t.length;
  const ts = n <= 20 ? 46 : n <= 30 ? 40 : n <= 44 ? 34 : 29;
  const ing = r.ing ?? [];
  const notes = (r.notes ?? []).map((x) => `<div class="note">${esc(x)}</div>`).join("");
  let h = `<div class="page"><div class="hd"><div class="hl"><div class="eb">${esc(r.cat ?? "Rezept")}${(r.tags ?? []).map((x) => `<span class="tag">${esc(x)}</span>`).join("")}</div><div>`;
  h += `<h1 style="font-size:${ts}px">${esc(t)}</h1>${r.sub ? `<p class="sub">${esc(r.sub)}</p>` : ""}</div></div>`;
  h += `<div class="hr">${r.bild ? `<img src="${esc(r.bild)}" alt="">` : blob(t)}</div></div>`;
  if (r.meta?.length) {
    h += '<div class="meta">' + r.meta.map(([a, b]) => `<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join("") + "</div>";
  }
  h += '<div class="body"><div class="bc"><div class="cols">';
  if (ing.length) {
    h += '<div class="left"><h2>Zutaten</h2><div class="ing">';
    for (const it of ing) {
      if (it.startsWith("##")) {
        h += `<div class="g">${esc(it.slice(2).trim())}</div>`;
      } else if (it.includes("|")) {
        const i = it.indexOf("|");
        const menge = it.slice(0, i).trim();
        const name = it.slice(i + 1).trim();
        h += menge ? `<div class="r"><span>${esc(name)}</span><b>${esc(menge)}</b></div>` : `<div class="r"><span>${esc(name)}</span></div>`;
      } else {
        h += `<div class="r"><span>${esc(it.trim())}</span></div>`;
      }
    }
    h += "</div>" + notes + "</div>";
  }
  h += '<div class="right"><h2>Zubereitung</h2><div class="steps">';
  let k = 0;
  for (const s of r.steps ?? []) {
    if (s.startsWith("##")) {
      h += `<div ${GRUPPE}>${esc(s.slice(2).trim())}</div>`;
      continue;
    }
    k++;
    let txt: string;
    if (s.includes("|")) {
      const i = s.indexOf("|");
      txt = `<b>${esc(s.slice(0, i).trim())}</b> ${esc(s.slice(i + 1).trim())}`;
    } else {
      txt = esc(s);
    }
    h += `<div class="st"><div class="n">${k}</div><p>${txt}</p></div>`;
  }
  h += "</div>" + (ing.length ? "" : notes) + "</div></div></div></div>";
  if (r.nut?.length) {
    h += `<div class="nut"><div class="l">Nährwerte<small>${esc(r.nutper ?? "pro Portion")}</small></div>`;
    h += r.nut.map(([a, b]) => `<div class="c"><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join("") + "</div>";
  }
  h += `<div class="ft"><span>${esc(r.foot ?? "")}</span><span style="text-align:right">${esc(r.src ?? "")}</span></div></div>`;
  return h;
}

export const SCHRIFTEN_LINK =
  "https://fonts.googleapis.com/css2?family=Bitter:wght@600;700;800&family=Fira+Sans:wght@400;600;700;800&display=swap";

/** Vollständige HTML-Seite einer Karte (für PDF und Vorschau). */
export function karteHtml(r: Rezept, opts: { webfonts?: boolean } = {}): string {
  const link = opts.webfonts ? `<link rel="stylesheet" href="${SCHRIFTEN_LINK}">` : "";
  return (
    `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>${esc(r.title)}</title>${link}` +
    `<style>${KARTE_CSS}</style></head><body>${renderKarte(r)}<script>${FIT_JS}</script></body></html>`
  );
}
