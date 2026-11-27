# Renders the A/B test sample report and copies the published files next to the
# web page (../). Run from this folder:  Rscript render.R
# Needs the statistikas package (C:/Users/alabu/repos/statistikas) installed.
# The data are simulated: data/generate.R writes data/sesijos.csv.gz.
out <- statistikas::render_report("ab-testas.qmd", formats = c("docx", "pdf"))[[1]]
file.copy(out[["pdf"]], "../ab-testas-ataskaita.pdf", overwrite = TRUE)
file.copy(out[["docx"]], "../ab-testas-ataskaita.docx", overwrite = TRUE)
message("Copied to ../ab-testas-ataskaita.pdf and ../ab-testas-ataskaita.docx")
