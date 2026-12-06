/** Die Rezeptkarte als React-Komponente. Gleicher Aufbau wie `renderKarte` in src/karte.ts (Paritätstest: test/karte-react.test.tsx). */
import { blob } from "../../src/karte.ts";
import type { Rezept } from "../../src/typen.ts";

const GRUPPE = {
  fontWeight: 700,
  fontSize: 13,
  letterSpacing: "1px",
  textTransform: "uppercase",
  color: "#B4531C",
  marginTop: 4,
} as const;

export function Karte({ rezept: r }: { rezept: Rezept }) {
  const t = r.title;
  const n = t.length;
  const titelGroesse = n <= 20 ? 46 : n <= 30 ? 40 : n <= 44 ? 34 : 29;
  const ing = r.ing ?? [];
  const notizen = (r.notes ?? []).map((x, i) => (
    <div className="note" key={i}>
      {x}
    </div>
  ));
  let schritt = 0;

  return (
    <div className="page">
      <div className="hd">
        <div className="hl">
          <div className="eb">
            {r.cat ?? "Rezept"}
            {(r.tags ?? []).map((x, i) => (
              <span className="tag" key={i}>
                {x}
              </span>
            ))}
          </div>
          <div>
            <h1 style={{ fontSize: titelGroesse }}>{t}</h1>
            {r.sub ? <p className="sub">{r.sub}</p> : null}
          </div>
        </div>
        {r.bild ? (
          <div className="hr">
            <img src={r.bild} alt="" />
          </div>
        ) : (
          <div className="hr" dangerouslySetInnerHTML={{ __html: blob(t) }} />
        )}
      </div>
      {r.meta?.length ? (
        <div className="meta">
          {r.meta.map(([wert, label], i) => (
            <div key={i}>
              <b>{wert}</b>
              <span>{label}</span>
            </div>
          ))}
        </div>
      ) : null}
      <div className="body">
        <div className="bc">
          <div className="cols">
            {ing.length ? (
              <div className="left">
                <h2>Zutaten</h2>
                <div className="ing">
                  {ing.map((it, i) => {
                    if (it.startsWith("##")) {
                      return (
                        <div className="g" key={i}>
                          {it.slice(2).trim()}
                        </div>
                      );
                    }
                    const p = it.indexOf("|");
                    const menge = p >= 0 ? it.slice(0, p).trim() : "";
                    const name = p >= 0 ? it.slice(p + 1).trim() : it.trim();
                    return (
                      <div className="r" key={i}>
                        <span>{name}</span>
                        {menge ? <b>{menge}</b> : null}
                      </div>
                    );
                  })}
                </div>
                {notizen}
              </div>
            ) : null}
            <div className="right">
              <h2>Zubereitung</h2>
              <div className="steps">
                {(r.steps ?? []).map((s, i) => {
                  if (s.startsWith("##")) {
                    return (
                      <div style={GRUPPE} key={i}>
                        {s.slice(2).trim()}
                      </div>
                    );
                  }
                  schritt++;
                  const p = s.indexOf("|");
                  return (
                    <div className="st" key={i}>
                      <div className="n">{schritt}</div>
                      <p>
                        {p >= 0 ? (
                          <>
                            <b>{s.slice(0, p).trim()}</b> {s.slice(p + 1).trim()}
                          </>
                        ) : (
                          s
                        )}
                      </p>
                    </div>
                  );
                })}
              </div>
              {ing.length ? null : notizen}
            </div>
          </div>
        </div>
      </div>
      {r.nut?.length ? (
        <div className="nut">
          <div className="l">
            Nährwerte<small>{r.nutper ?? "pro Portion"}</small>
          </div>
          {r.nut.map(([wert, label], i) => (
            <div className="c" key={i}>
              <b>{wert}</b>
              <span>{label}</span>
            </div>
          ))}
        </div>
      ) : null}
      <div className="ft">
        <span>{r.foot ?? ""}</span>
        <span style={{ textAlign: "right" }}>{r.src ?? ""}</span>
      </div>
    </div>
  );
}
