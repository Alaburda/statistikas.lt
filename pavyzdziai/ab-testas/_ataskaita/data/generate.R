# Sugeneruoti A/B testo duomenys pavyzdinei ataskaitai.
# Elektroninė parduotuvė 6 savaites (2026-09-07 – 2026-10-18) pusę lankytojų
# nukreipė į naują krepšelio ir apmokėjimo puslapį (B), pusę – į seną (A).
# Vienas įrašas – viena sesija. Paleisti iš šio aplanko: Rscript generate.R
set.seed(20261019)

days <- seq(as.Date("2026-09-07"), as.Date("2026-10-18"), by = "day")
# Daugiau lankytojų savaitgaliais; 5-ą savaitę (2026-10-05 – 10-11) vyko
# rudens akcija, kuri padidino ir srautą, ir konversiją abiejose grupėse
promo <- days >= as.Date("2026-10-05") & days <= as.Date("2026-10-11")
weekend <- format(days, "%u") %in% c("6", "7")
n_day <- rpois(length(days), 3800 * ifelse(weekend, 1.25, 1) * ifelse(promo, 1.45, 1))

d <- data.frame(data = rep(days, n_day))
n <- nrow(d)
d$sesija <- sprintf("S%06d", seq_len(n))
d$grupe <- sample(c("A", "B"), n, replace = TRUE)
d$irenginys <- sample(c("Telefonas", "Kompiuteris", "Planšetė"), n, replace = TRUE,
                      prob = c(0.62, 0.32, 0.06))
d$lankytojas <- sample(c("Naujas", "Grįžtantis"), n, replace = TRUE, prob = c(0.68, 0.32))
d$saltinis <- sample(c("Paieška", "Reklama", "Naujienlaiškis", "Tiesioginis"), n, replace = TRUE,
                     prob = c(0.38, 0.30, 0.12, 0.20))

# Konversijos tikimybė (logit skalėje)
promo_s <- d$data >= as.Date("2026-10-05") & d$data <= as.Date("2026-10-11")
eta <- qlogis(0.024) +
  c(Telefonas = -0.25, Kompiuteris = 0.42, Planšetė = 0.05)[d$irenginys] +
  ifelse(d$lankytojas == "Grįžtantis", 0.50, 0) +
  c(Paieška = 0, Reklama = -0.22, Naujienlaiškis = 0.40, Tiesioginis = 0.18)[d$saltinis] +
  ifelse(promo_s, 0.30, 0)
# Naujas krepšelis: telefonuose apmokėjimas tapo trumpesnis, kompiuteriuose beveik nieko nepakeitė
eta <- eta + ifelse(d$grupe == "B",
                    c(Telefonas = 0.15, Kompiuteris = 0.02, Planšetė = 0.08)[d$irenginys], 0)
d$pirko <- rbinom(n, 1, plogis(eta))

# Krepšelio vertė, EUR: dešinėn pasvirusi; B grupėje kiek daugiau mažų pirkinių
mu <- log(52) + ifelse(d$irenginys == "Kompiuteris", 0.15, 0) +
  ifelse(d$lankytojas == "Grįžtantis", 0.08, 0) + ifelse(promo_s, -0.10, 0) +
  ifelse(d$grupe == "B", -0.02, 0)
d$pajamos <- ifelse(d$pirko == 1, round(rlnorm(n, mu, 0.62), 2), 0)

write.csv(d[, c("sesija", "data", "grupe", "irenginys", "lankytojas", "saltinis", "pirko", "pajamos")],
          gzfile("sesijos.csv.gz"), row.names = FALSE)
message(n, " sesijų įrašyta į sesijos.csv.gz")
