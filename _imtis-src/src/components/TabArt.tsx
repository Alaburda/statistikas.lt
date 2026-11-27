// Faded figures behind the three study cards, in the site's figure style: two to
// four overprinting shapes, the service shape largest. Surveys are circles (a
// sample from a population), comparisons two circles of different groups, and
// bioequivalence the clinical plus.

import type { Tab } from "../url";

const common = {
  viewBox: "0 0 200 120",
  "aria-hidden": true,
  focusable: false,
  className: "choose-art",
};

/** Sample size: a population and the samples drawn from it. */
function Survey() {
  return (
    <svg {...common}>
      <circle className="mx" cx="132" cy="58" r="46" fill="#2747D9" />
      <circle className="mx" cx="96" cy="74" r="32" fill="#FFC62E" />
      <circle className="mx" cx="70" cy="88" r="20" fill="#2BB59A" />
    </svg>
  );
}

/** Two groups that overlap, and the difference between them. */
function Groups() {
  return (
    <svg {...common}>
      <circle className="mx" cx="84" cy="66" r="42" fill="#FFC62E" />
      <circle className="mx" cx="130" cy="60" r="42" fill="#F2553D" />
      <rect className="mx" x="96" y="12" width="22" height="22" rx="4" fill="#2747D9" />
    </svg>
  );
}

/** Clinical plus, a capsule and a dose. */
function Clinical() {
  return (
    <svg {...common}>
      <path className="mx" d="M108 14 h26 v26 h26 v26 h-26 v26 h-26 v-26 h-26 v-26 h26 Z" fill="#2747D9" />
      <rect className="mx" x="56" y="58" width="84" height="26" rx="13" fill="#F2553D" />
      <circle className="mx" cx="82" cy="40" r="20" fill="#2BB59A" />
    </svg>
  );
}

export function TabArt({ tab }: { tab: Tab }) {
  return tab === "apklausa" ? <Survey /> : tab === "grupes" ? <Groups /> : <Clinical />;
}
