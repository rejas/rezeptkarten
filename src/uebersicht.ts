/** Übersichtsseite (index.html): alle Rezepte mit Vorschau, Suche und Kategorien. */
import { dateiname, esc } from "./karte.ts";
import { splitZutat } from "./exporte.ts";
import type { Rezept } from "./typen.ts";

export interface UebersichtOptionen {
  /** Ordner (relativ zur index.html, mit abschließendem /) bzw. "" für denselben Ordner. undefined = kein Link. */
  pdf?: string;
  vorschau?: string;
  cooklang?: string;
  schema?: string;
  titel?: string;
}

interface Eintrag {
  t: string;
  c: string;
  f: string;
  g: string[];
  s: string;
}

const CSS = `
*{box-sizing:border-box}
body{margin:0;background:#FBF6EE;color:#2B1B10;font-family:'Fira Sans',system-ui,sans-serif}
header{background:#5A3A22;color:#FBF6EE;padding:28px 32px 22px}
h1{margin:0 0 4px;font-family:'Bitter',Georgia,serif;font-size:34px;font-weight:800}
header p{margin:0;color:#F3E6D5}
.bar{position:sticky;top:0;z-index:5;background:#FBF6EE;border-bottom:1px solid #D9C7AE;padding:14px 32px;display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.bar input{flex:1 1 260px;max-width:420px;padding:10px 14px;font:inherit;border:2px solid #5A3A22;border-radius:8px;background:#fff}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.chip{border:1px solid #B4531C;background:#fff;color:#B4531C;border-radius:999px;padding:5px 13px;font:inherit;font-size:14px;cursor:pointer}
.chip[aria-pressed=true]{background:#B4531C;color:#fff}
.chip small{opacity:.7}
#tg .chip{border-style:dashed}
main{padding:24px 32px 48px}
#zahl{margin:0 0 16px;color:#5C4636}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:22px}
.k{background:#fff;border:1px solid #E3D3BE;border-radius:8px;overflow:hidden;display:flex;flex-direction:column}
.k a.bild{display:block;aspect-ratio:794/1123;background:#F6E7D2}
.k img{display:block;width:100%;height:100%;object-fit:cover}
.k .t{padding:10px 12px 12px}
.k h2{margin:0 0 2px;font-family:'Bitter',Georgia,serif;font-size:16px;line-height:1.25;color:#5A3A22}
.k .c{font-size:12px;color:#5C4636}
.k .l{margin-top:7px;display:flex;gap:10px;font-size:13px}
.k .l a{color:#B4531C}
.leer{color:#5C4636;display:none}
`;

const JS = `
const D=JSON.parse(document.getElementById('d').textContent),O=JSON.parse(document.getElementById('o').textContent);
const q=document.getElementById('q'),g=document.getElementById('g'),z=document.getElementById('zahl'),ch=document.getElementById('ch'),leer=document.getElementById('leer'),tg=document.getElementById('tg');
let kat='',tag='';
const enc=s=>encodeURIComponent(s);
const E=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const kats=[...new Set(D.map(r=>r.c))].sort((a,b)=>a.localeCompare(b,'de'));
ch.innerHTML=['',...kats].map(k=>'<button class="chip" data-k="'+E(k)+'" aria-pressed="'+(k===''?'true':'false')+'">'+(k||'Alle')+' <small>'+(k?D.filter(r=>r.c===k).length:D.length)+'</small></button>').join('');
const tags=[...new Set(D.flatMap(r=>r.g))].sort((a,b)=>a.localeCompare(b,'de'));
tg.innerHTML=tags.map(t=>'<button class="chip" data-t="'+E(t)+'" aria-pressed="false">'+E(t)+' <small>'+D.filter(r=>r.g.includes(t)).length+'</small></button>').join('');
function zeige(){
  const w=q.value.trim().toLowerCase().split(/\\s+/).filter(Boolean);
  const l=D.filter(r=>(!kat||r.c===kat)&&(!tag||r.g.includes(tag))&&w.every(x=>r.s.includes(x)));
  g.innerHTML=l.map(r=>{
    const links=[O.pdf!=null?'<a href="'+O.pdf+enc(r.f)+'.pdf">PDF</a>':'',O.cooklang!=null?'<a href="'+O.cooklang+enc(r.f)+'.cook">Cooklang</a>':'',O.schema!=null?'<a href="'+O.schema+enc(r.f)+'.json">JSON-LD</a>':''].join('');
    const href=O.pdf!=null?O.pdf+enc(r.f)+'.pdf':'#';
    return '<article class="k"><a class="bild" href="'+href+'"><img loading="lazy" alt="" src="'+O.vorschau+enc(r.f)+'.jpg"></a><div class="t"><h2>'+E(r.t)+'</h2><div class="c">'+E(r.c)+'</div><div class="l">'+links+'</div></div></article>';
  }).join('');
  z.textContent=l.length+(l.length===1?' Rezept':' Rezepte');
  leer.style.display=l.length?'none':'block';
  speichere();
}
q.addEventListener('input',zeige);
tg.addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;tag=tag===b.dataset.t?'':b.dataset.t;tg.querySelectorAll('.chip').forEach(x=>x.setAttribute('aria-pressed',x.dataset.t===tag?'true':'false'));zeige()});
ch.addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;kat=b.dataset.k;ch.querySelectorAll('.chip').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));zeige()});
function speichere(){try{const p=new URLSearchParams();if(q.value.trim())p.set('q',q.value.trim());if(kat)p.set('kat',kat);if(tag)p.set('tag',tag);const s=p.toString();history.replaceState(null,'',location.pathname+location.search+(s?'#'+s:''))}catch(e){}}
(function(){const p=new URLSearchParams(location.hash.replace(/^#/,''));q.value=p.get('q')||'';const k=p.get('kat')||'',t=p.get('tag')||'';
if(kats.includes(k)){kat=k;ch.querySelectorAll('.chip').forEach(x=>x.setAttribute('aria-pressed',x.dataset.k===kat?'true':'false'))}
if(tags.includes(t)){tag=t;tg.querySelectorAll('.chip').forEach(x=>x.setAttribute('aria-pressed',x.dataset.t===tag?'true':'false'))}})();
zeige();
`;

const jsonImHtml = (x: unknown) => JSON.stringify(x).replace(/</g, "\\u003c");

export function uebersichtHtml(rezepte: Rezept[], opt: UebersichtOptionen = {}): string {
  const o = { pdf: "pdf/", vorschau: "vorschau/", ...opt };
  const daten: Eintrag[] = rezepte
    .map((r) => ({
      t: r.title,
      c: r.cat ?? "Ohne Kategorie",
      f: dateiname(r),
      g: r.tags ?? [],
      s: [r.title, r.cat ?? "", ...(r.tags ?? []), ...(r.ing ?? []).filter((z) => !z.startsWith("##")).map((z) => splitZutat(z)[1])].join(" ").toLowerCase(),
    }))
    .sort((a, b) => a.t.localeCompare(b.t, "de"));
  const titel = o.titel ?? "Rezepte";
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titel)}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bitter:wght@700;800&family=Fira+Sans:wght@400;600&display=swap">
<style>${CSS}</style></head><body>
<header><h1>${esc(titel)}</h1><p>Rezeptkarten zum Ansehen und Drucken</p></header>
<div class="bar"><input id="q" type="search" placeholder="Suchen: Titel, Kategorie oder Zutat" autofocus><div class="chips" id="ch"></div><div class="chips" id="tg"></div></div>
<main><p id="zahl"></p><div class="grid" id="g"></div><p class="leer" id="leer">Nichts gefunden.</p></main>
<script id="d" type="application/json">${jsonImHtml(daten)}</script>
<script id="o" type="application/json">${jsonImHtml({ pdf: o.pdf ?? null, vorschau: o.vorschau, cooklang: o.cooklang ?? null, schema: o.schema ?? null })}</script>
<script>${JS}</script></body></html>
`;
}
