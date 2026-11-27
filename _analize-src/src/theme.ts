/** Colours used when drawing plots (also baked into Word PNG exports). */
export interface PlotTheme {
  palette: string[];
  axis: string;
  grid: string;
  text: string;
  plotBg: string;
}

/** The site palette: cobalt, vermilion, sun, mint, then navy and grey (statistikas.lt, 2026-11). */
export const PLOT_THEME: PlotTheme = {
  palette: ["#2747D9", "#F2553D", "#FFC62E", "#2BB59A", "#0E2235", "#66778A"],
  axis: "#46586B",
  grid: "#DCE3EA",
  text: "#0E2235",
  plotBg: "#ffffff",
};
