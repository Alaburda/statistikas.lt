import { useState } from "react";
import type { ReactNode } from "react";
import { DEMOS } from "../data/demos";
import { getTest } from "../stats/tests";
import { PROJECT_EXT } from "../project";

export const UPLOAD_ACCEPT = `.csv,text/csv,.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,.sav,${PROJECT_EXT}`;

const SAMPLE = DEMOS[0];

/** "Naujagimio svoris ~ Rūkė nėštumo metu" style summary of one seeded comparison. */
function seedLine(picks: Record<string, string>): string {
  const label = (key: string) => SAMPLE.dataset.variables.find((v) => v.key === key)?.label ?? key;
  return Object.values(picks)
    .flatMap((v) => v.split(","))
    .map(label)
    .join(" · ");
}

/**
 * First screen: upload your own file, or open the sample (with a walkthrough).
 * `notice` carries the "continue autosaved work" / "shared link opened" banners.
 */
export function StartScreen({
  onFile,
  onSample,
  onDemo,
  notice,
}: {
  onFile: (file: File) => void;
  onSample: () => void;
  onDemo: (id: string) => void;
  notice?: ReactNode;
}) {
  const [over, setOver] = useState(false);
  return (
    <section className="start" aria-labelledby="start-title">
      <h2 id="start-title" className="start-title">
        Nuo ko pradėsite?
      </h2>
      <p className="start-lead">
        Testai, diagramos ir rezultatų aprašymas be programų diegimo. Duomenys lieka jūsų naršyklėje ir
        niekur nesiunčiami.
      </p>

      {notice}

      <div className="start-grid">
        <label
          className={`start-card start-upload${over ? " is-over" : ""}`}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            const f = e.dataTransfer.files?.[0];
            if (f) onFile(f);
          }}
        >
          <span className="start-card-title">Įkelti savo duomenis</span>
          <span className="start-card-text">
            CSV, Excel (.xlsx), SPSS (.sav) arba anksčiau išsaugotas projektas ({PROJECT_EXT}).
          </span>
          <span className="drop-zone">
            <span className="drop-icon" aria-hidden="true">↑</span>
            <span>
              Nutempkite failą čia arba <span className="drop-pick">pasirinkite kompiuteryje</span>
            </span>
          </span>
          <input
            type="file"
            accept={UPLOAD_ACCEPT}
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onFile(f);
              e.target.value = "";
            }}
          />
        </label>

        <div className="start-card start-sample">
          <span className="start-card-title">Peržiūrėti pavyzdį</span>
          <span className="start-card-text">
            {SAMPLE.dataset.rows.length} naujagimių duomenys (MASS::birthwt) su paruoštais palyginimais.
            Žingsnis po žingsnio parodysime, kaip viskas veikia.
          </span>
          <ul className="start-seed">
            {SAMPLE.seed.map((c, n) => (
              <li key={n}>
                <span className="start-seed-test">{getTest(c.testId).name}</span>
                <span className="start-seed-vars" title={seedLine(c.picks)}>{seedLine(c.picks)}</span>
              </li>
            ))}
          </ul>
          <div className="start-sample-actions">
            <button className="primary-btn" onClick={onSample}>
              Peržiūrėti pavyzdį →
            </button>
            <span className="start-more">
              Kiti:{" "}
              {DEMOS.slice(1).map((d, n) => (
                <span key={d.id}>
                  {n > 0 && " · "}
                  <button className="link-btn" onClick={() => onDemo(d.id)}>
                    {d.label}
                  </button>
                </span>
              ))}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
