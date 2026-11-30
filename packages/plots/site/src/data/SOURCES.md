# Data sources

Small derived files for the plots docs demos. Each is made by the script of the same name in
`../../data-scripts/`, run as `node packages/plots/site/data-scripts/<name>.js`. The first four were
fetched on 2026-11-16, and us-electricity.json on 2026-11-21. Raw downloads are never committed.

## co2-monthly.json

- Mauna Loa monthly mean CO2, January 1990 to December 2025, in ppm: `mean_ppm` and
  `deseasonalized_ppm`.
- Source: https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_mm_mlo.csv (NOAA Global Monitoring
  Laboratory; Scripps Institution of Oceanography for the early record).
- Terms (the file's own header): "These data are made freely available to the public and the
  scientific community in the belief that their wide dissemination will lead to greater understanding
  and new scientific insights. To ensure that GML receives fair credit for their work please include
  relevant citation text in publications."
- Citation (https://gml.noaa.gov/ccgg/trends/data.html, "How to reference content from this page"):
  Dr. Xin Lan, NOAA/GML (gml.noaa.gov/ccgg/trends/) and Dr. Ralph Keeling, Scripps Institution of
  Oceanography (scrippsco2.ucsd.edu/).
- Note: Mauna Loa measurements were suspended from 29 November 2022 to July 2023 after the volcano's
  eruption; the file uses the Maunakea Observatories site for that gap.

## gistemp-monthly.json

- NASA GISTEMP v4 global land-ocean temperature anomaly, one row of 12 monthly values per year, 1950
  to 2025, in degrees C relative to 1951-1980. Missing months are null (none in this range).
- Source: https://data.giss.nasa.gov/gistemp/tabledata_v4/GLB.Ts+dSST.csv
- Terms: the GISTEMP page (https://data.giss.nasa.gov/gistemp/) states no data licence. It asks for
  credit: "Please credit 'NASA's Goddard Institute for Space Studies' or, if space is limited, 'NASA
  GISS/GISTEMP'." NASA GISS is a US government laboratory, so this is not confirmed as a formal
  licence; Rob may want to check NASA's media guidelines.
- Citation (same page): "When referencing the GISTEMP v4 data provided here, please cite both this
  webpage and also our most recent scholarly publication about the data. In citing the webpage, be sure
  to include the date of access."
  - GISTEMP Team, 2026: GISS Surface Temperature Analysis (GISTEMP), version 4. NASA Goddard Institute
    for Space Studies. Dataset accessed 2026-11-16 at https://data.giss.nasa.gov/gistemp/.
  - Lenssen, N., G.A. Schmidt, M. Hendrickson, P. Jacobs, M. Menne, and R. Ruedy, 2024: A NASA GISTEMP
    v4 Uncertainty Model. doi:10.1029/2023JD040179.

## penguins.json

- Palmer penguins: species, island, sex, `bill_length_mm`, `bill_depth_mm`, `flipper_length_mm`,
  `body_mass_g` and year, for the 333 penguins with every measurement present (11 of 344 rows dropped).
- Source: https://raw.githubusercontent.com/allisonhorst/palmerpenguins/main/inst/extdata/penguins.csv
- Licence: CC0 1.0 Universal (the package's `DESCRIPTION` says "License: CC0"; its `LICENSE.md` is
  the CC0 text).
- Citation (the package README): Horst AM, Hill AP, Gorman KB (2020). palmerpenguins: Palmer Archipelago
  (Antarctica) penguin data. R package version 0.1.0. https://allisonhorst.github.io/palmerpenguins/.
  doi: 10.5281/zenodo.3960218. The measurements are from Gorman, Williams and Fraser (2014), PLoS ONE
  9(3): e90081.

## central-park-tmax.json

- Daily maximum temperature at New York Central Park, GHCN-Daily station USW00094728, in degrees C.
  `p10_c`, `p25_c`, `p50_c`, `p75_c`, `p90_c` are percentiles over 1991-2020 for each of 365 days from
  1 January (29 February left out), and `recent_c` is 2025's values on the same days (null where
  missing; none missing). Values that failed a GHCN quality check are left out.
- Each day's percentiles pool the 15 days centred on it (7 either side, `window_days`, wrapping at
  the year's ends) over all 30 years, about 450 values a day, as daily climate normals usually do.
  Taken one day at a time, from 30 values each, they were jagged. `recent_c` stays daily.
- Source: https://www.ncei.noaa.gov/data/global-historical-climatology-network-daily/access/USW00094728.csv
  (streamed, 18 MB). The file stores TMAX in tenths of a degree C (for example `-17` on 1 January
  1869), so the script divides by 10.
- Terms: NCEI's metadata record (https://doi.org/10.7289/V5D21VHZ) states no licence and no
  restriction on use. Its "Access Constraints" only disclaim liability: "NOAA and NCEI make no warranty,
  expressed or implied, regarding these data." It asks for a citation under "Use Constraints". NOAA is a
  US government agency, so the data is public, but no explicit public-domain or open licence statement
  was found.
- Citation: Menne, M.J., I. Durre, B. Korzeniewski, S. McNeal, K. Thomas, X. Yin, S. Anthony, R. Ray,
  R.S. Vose, B.E. Gleason, and T.G. Houston, 2012: Global Historical Climatology Network - Daily
  (GHCN-Daily), Version 3. NOAA National Climatic Data Center. doi:10.7289/V5D21VHZ, accessed
  2026-11-16. Also: Menne, M.J., I. Durre, R.S. Vose, B.E. Gleason, and T.G. Houston, 2012: An overview
  of the Global Historical Climatology Network-Daily Database. Journal of Atmospheric and Oceanic
  Technology, 29, 897-910, doi:10.1175/JTECH-D-11-00103.1.

## us-electricity.json

- US electricity net generation by source, each year from 1990 to 2025, in TWh to 0.1:
  `coal_twh`, `gas_twh` (natural gas), `nuclear_twh`, `hydro_twh` (conventional hydroelectric),
  `wind_twh`, `solar_twh`, and `other_twh`, the sum of petroleum, other fossil gases, wood, waste and
  geothermal. Pumped storage, which uses more electricity than it makes, is left out. `years` lists
  the years.
- Source: the US Energy Information Administration's Monthly Energy Review, Table 7.2a,
  "Electricity Net Generation: Total (All Sectors)", as CSV:
  https://www.eia.gov/totalenergy/data/browser/csv.php?tbl=T07.02A. The table is in million kWh
  (GWh); the script keeps each year's total (the rows whose month is 13) and divides by 1,000.
- Licence: public domain. EIA's "Copyrights and Reuse" page
  (https://www.eia.gov/about/copyrights_reuse.php): "U.S. government publications are in the public
  domain and are not subject to copyright protection. You may use and/or distribute any of our data,
  files, databases, reports, graphs, charts, and other information products that are on our website".
- Citation (same page): "if you use or reproduce any of our information products, you should use an
  acknowledgment, which includes the publication date, such as: 'Source: U.S. Energy Information
  Administration (Oct 2008).'" Here: Source: U.S. Energy Information Administration, Monthly Energy
  Review, Table 7.2a (accessed 2026-11-21). The CSV carries no release date, so the access date stands
  in for it; Rob may want the issue's date from https://www.eia.gov/totalenergy/data/monthly/.
