import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

/** One walkthrough step: a CSS selector to spotlight and what to say about it. */
interface TourStep {
  target: string;
  title: string;
  body: string;
}

const STEPS: TourStep[] = [
  {
    target: ".dataset-bar",
    title: "Duomenys",
    body:
      "Čia matote, kokie duomenys įkelti. Kintamuosius galite pervadinti, nurodyti jų tipą ir peržiūrėti lentelę. Savo failą įkelsite mygtuku „Įkelti failą“.",
  },
  {
    target: ".prep-panel",
    title: "Paruošimas",
    body:
      "Jei reikia, atrinkite atvejus, perkoduokite reikšmes ar suskaičiuokite skalių balus. Pakeitimai iš karto taikomi visoms analizėms.",
  },
  {
    target: ".chunk .chunk-head",
    title: "Testas",
    body:
      "Kiekvienas analizės blokas – vienas testas. Pasirinkite jį iš sąrašo arba spauskite „Padėkite pasirinkti“: po 2–3 klausimų pasiūlysime tinkamą.",
  },
  {
    target: ".chunk .picks",
    title: "Kintamieji",
    body:
      "Nurodykite, ką lyginate. Rezultatai persiskaičiuoja iš karto – jokio „Vykdyti“ mygtuko nėra.",
  },
  {
    target: ".chunk .result",
    title: "Rezultatai",
    body:
      "Aprašymas, kurį galima įklijuoti į darbą, diagrama ir lentelės. Jei testo prielaidos pažeistos, įspėsime ir pasiūlysime alternatyvą.",
  },
  {
    target: ".add-chunk",
    title: "Daugiau analizių",
    body: "Pridėkite tiek blokų, kiek reikia. Tempdami bloką už rankenėlės pakeisite jų tvarką.",
  },
  {
    target: ".topbar .primary-btn",
    title: "Ataskaita",
    body:
      "Visi rezultatai – viename Word dokumente. „Išsaugoti“ atsiunčia projekto failą: vėliau jį įkėlę tęsite ten, kur baigėte.",
  },
];

const GAP = 12;
const EDGE = 16;
const PAD = 6;

const reducedMotion = () =>
  typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Space the sticky top bar covers (none on phones, where it scrolls away). */
const topbarHeight = () => {
  const bar = document.querySelector<HTMLElement>(".topbar");
  return bar && getComputedStyle(bar).position === "sticky" ? bar.getBoundingClientRect().height : 0;
};

/**
 * Step-by-step walkthrough: dims the page, spotlights one element at a time and
 * explains it in a small card ("2 / 7", Atgal / Toliau). The page stays usable
 * underneath; Esc or "Praleisti" closes it.
 */
export function Tour({ onClose }: { onClose: (finished: boolean) => void }) {
  // Only steps whose element is on the page (e.g. no result yet on fresh data).
  const [steps, setSteps] = useState<TourStep[]>([]);
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [card, setCard] = useState({ w: 340, h: 190 });
  const cardRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    setSteps(STEPS.filter((s) => document.querySelector(s.target)));
  }, []);

  const step = steps[i];
  const target = useCallback(
    () => (step ? document.querySelector<HTMLElement>(step.target) : null),
    [step]
  );

  // Bring the step into view: centred if it fits with the card, otherwise just under the top bar.
  useEffect(() => {
    const el = target();
    if (!el) return;
    if (!el.closest(".topbar")) {
      const r = el.getBoundingClientRect();
      const top = topbarHeight();
      const room = window.innerHeight - top;
      const block = r.height + GAP + card.h;
      const y = block + 2 * EDGE < room ? top + (room - block) / 2 : top + EDGE + PAD;
      window.scrollTo({ top: window.scrollY + r.top - y, behavior: reducedMotion() ? "auto" : "smooth" });
    }
    setRect(el.getBoundingClientRect());
    nextRef.current?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  // Follow the element while the page scrolls or resizes.
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const el = target();
        if (el) setRect(el.getBoundingClientRect());
      });
    };
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [target]);

  useLayoutEffect(() => {
    const c = cardRef.current;
    if (c) {
      const w = c.offsetWidth;
      const h = c.offsetHeight;
      if (w !== card.w || h !== card.h) setCard({ w, h });
    }
  });

  const last = i === steps.length - 1;
  const next = () => (last ? onClose(true) : setI((n) => n + 1));
  const back = () => setI((n) => Math.max(0, n - 1));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose(false);
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!step || !rect) return null;

  // Card below the element, else above it, else pinned to the bottom of the screen.
  const vh = window.innerHeight;
  const vw = window.innerWidth;
  const below = rect.bottom + PAD + GAP;
  const above = rect.top - PAD - GAP - card.h;
  const top =
    below + card.h <= vh - EDGE
      ? below
      : above >= topbarHeight() + EDGE / 2
        ? above
        : vh - card.h - EDGE;
  const left = Math.min(Math.max(EDGE, rect.left), Math.max(EDGE, vw - card.w - EDGE));

  return (
    <div className="tour" aria-live="polite">
      <div
        className="tour-spot"
        style={{
          top: rect.top - PAD,
          left: rect.left - PAD,
          width: rect.width + 2 * PAD,
          height: rect.height + 2 * PAD,
        }}
        aria-hidden="true"
      />
      <div
        ref={cardRef}
        className="tour-card"
        role="dialog"
        aria-labelledby="tour-title"
        aria-describedby="tour-body"
        style={{ top, left }}
      >
        <div className="tour-meta">
          <span className="tour-count">
            {i + 1} / {steps.length}
          </span>
          <span className="tour-dots" aria-hidden="true">
            {steps.map((s, n) => (
              <span key={s.target} className={n === i ? "on" : n < i ? "done" : ""} />
            ))}
          </span>
        </div>
        <h2 id="tour-title" className="tour-title">
          {step.title}
        </h2>
        <p id="tour-body" className="tour-body">
          {step.body}
        </p>
        <div className="tour-actions">
          <button className="link-btn tour-skip" onClick={() => onClose(false)}>
            {last ? "Uždaryti" : "Praleisti"}
          </button>
          {i > 0 && (
            <button className="ghost-btn" onClick={back}>
              ← Atgal
            </button>
          )}
          <button ref={nextRef} className="primary-btn" onClick={next}>
            {last ? "Pradėti darbą" : "Toliau →"}
          </button>
        </div>
      </div>
    </div>
  );
}
