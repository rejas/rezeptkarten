"use client";
import { useEffect, useMemo, useState } from "react";
import { link } from "../_basis.ts";
import { bereinige, filterAusUrl, filterZuUrl } from "../../src/filterurl.ts";
import { filtere, type Eintrag } from "../../src/suche.ts";

const CSS = `
.ue h1{margin:0 0 4px;font-family:'Bitter',Georgia,serif;font-size:34px;font-weight:800}
.ue header{background:#5A3A22;color:#FBF6EE;padding:28px 32px 22px}
.ue header p{margin:0;color:#F3E6D5}
.ue .leiste{position:sticky;top:0;z-index:5;background:#FBF6EE;border-bottom:1px solid #D9C7AE;padding:14px 32px;display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.ue input{flex:1 1 260px;max-width:420px;padding:10px 14px;font:inherit;border:2px solid #5A3A22;border-radius:8px;background:#fff}
.ue .chips{display:flex;flex-wrap:wrap;gap:8px}
.ue .chip{border:1px solid #B4531C;background:#fff;color:#B4531C;border-radius:999px;padding:5px 13px;font:inherit;font-size:14px;cursor:pointer}
.ue .chip[aria-pressed=true]{background:#B4531C;color:#fff}
.ue .tagchip{border-style:dashed}
.ue main{padding:24px 32px 48px}
.ue .raster{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px}
.ue .kachel{display:block;padding:14px 16px;background:#fff;border:1px solid #D9C7AE;border-left:6px solid #E9B77E;border-radius:8px;color:inherit;text-decoration:none}
.ue .kachel:hover{border-left-color:#B4531C}
.ue .kachel h2{margin:0 0 4px;font-family:'Bitter',Georgia,serif;font-size:19px}
.ue .kachel span{font-size:13px;color:#B4531C;font-weight:600;letter-spacing:.5px;text-transform:uppercase}
.ue .kachel em{display:inline-block;margin:4px 6px 0 0;padding:1px 8px;border:1px solid #B4531C;border-radius:999px;font-size:12px;font-style:normal;color:#B4531C}
.ue .leer{color:#5A3A22}
`;

export function Uebersicht({ eintraege }: { eintraege: Eintrag[] }) {
  const [suche, setSuche] = useState("");
  const [kategorie, setKategorie] = useState<string | null>(null);
  const [tag, setTag] = useState<string | null>(null);
  const [bereit, setBereit] = useState(false);
  // Filter aus der Adresse lesen (nach dem Laden, damit Server- und Client-HTML übereinstimmen) …
  // Absichtlich im Effect: Server-HTML (statischer Export) und erster Client-Render müssen übereinstimmen.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const f = bereinige(
      filterAusUrl(window.location.search),
      eintraege.map((e) => e.cat),
      eintraege.flatMap((e) => e.tags),
    );
    setSuche(f.suche);
    setKategorie(f.kategorie);
    setTag(f.tag);
    setBereit(true);
  }, [eintraege]);
  /* eslint-enable react-hooks/set-state-in-effect */
  // … und bei jeder Änderung dort ablegen, damit Zurück/Vor ihn wiederherstellt.
  useEffect(() => {
    if (!bereit) return;
    const s = filterZuUrl({ suche, kategorie, tag });
    window.history.replaceState(window.history.state, "", window.location.pathname + (s ? "?" + s : ""));
  }, [bereit, suche, kategorie, tag]);
  const kategorien = useMemo(() => {
    const zaehler = new Map<string, number>();
    for (const e of eintraege) zaehler.set(e.cat, (zaehler.get(e.cat) ?? 0) + 1);
    return [...zaehler].sort((a, b) => a[0].localeCompare(b[0], "de"));
  }, [eintraege]);
  const tags = useMemo(() => {
    const zaehler = new Map<string, number>();
    for (const e of eintraege) for (const t of e.tags) zaehler.set(t, (zaehler.get(t) ?? 0) + 1);
    return [...zaehler].sort((a, b) => a[0].localeCompare(b[0], "de"));
  }, [eintraege]);
  const treffer = useMemo(() => filtere(eintraege, suche, kategorie, tag), [eintraege, suche, kategorie, tag]);

  return (
    <div className="ue">
      <style>{CSS}</style>
      <header>
        <h1>Rezeptkarten</h1>
        <p>{eintraege.length} Rezepte</p>
      </header>
      <div className="leiste">
        <input
          type="search"
          value={suche}
          placeholder="Suchen: Titel, Kategorie oder Zutat"
          aria-label="Suchen"
          onChange={(e) => setSuche(e.target.value)}
        />
        <div className="chips">
          <button type="button" className="chip" aria-pressed={kategorie === null} onClick={() => setKategorie(null)}>
            Alle ({eintraege.length})
          </button>
          {kategorien.map(([name, anzahl]) => (
            <button
              type="button"
              className="chip"
              key={name}
              aria-pressed={kategorie === name}
              onClick={() => setKategorie(kategorie === name ? null : name)}
            >
              {name} ({anzahl})
            </button>
          ))}
        </div>
        {tags.length ? (
          <div className="chips" aria-label="Tags">
            {tags.map(([name, anzahl]) => (
              <button
                type="button"
                className="chip tagchip"
                key={name}
                aria-pressed={tag === name}
                onClick={() => setTag(tag === name ? null : name)}
              >
                {name} ({anzahl})
              </button>
            ))}
          </div>
        ) : null}
      </div>
      <main>
        {treffer.length ? (
          <div className="raster">
            {treffer.map((e) => (
              <a className="kachel" key={e.slug} href={link(`/rezept/${e.slug}/`)}>
                <span>{e.cat}</span>
                <h2>{e.title}</h2>
                {e.tags.map((t) => (
                  <em key={t}>{t}</em>
                ))}
              </a>
            ))}
          </div>
        ) : (
          <p className="leer">Keine Rezepte gefunden.</p>
        )}
      </main>
    </div>
  );
}
