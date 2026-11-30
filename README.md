# Climate Drivers and Vegetation-Induced Cooling Across Latitudes

[![Journal](https://img.shields.io/badge/Sustainable%20Cities%20and%20Society-Vol.%20130%20(2025)-blue)](https://doi.org/10.1016/j.scs.2025.106513)
[![DOI](https://img.shields.io/badge/DOI-10.1016%2Fj.scs.2025.106513-informational)](https://doi.org/10.1016/j.scs.2025.106513)
[![License](https://img.shields.io/badge/License-Apache--2.0-green.svg)](LICENSE)

<img width="3167" height="717" alt="image" src="https://github.com/user-attachments/assets/db62c2be-a282-49de-ba3e-6e2e939b239f" />

Code, notebooks, and geospatial workflows investigating how urban green spaces (**trees** vs. **grassland**) cool cities differently across a European latitudinal gradient (`40°N` to `53°N`), integrating **10 m downscaled Land Surface Temperature (LST)**, **Contribution Index (CI)**, **De Martonne Aridity Index**, and **Random Forest / Generalized Additive Models (GAM)**.

---

## Paper Citation

If you use this repository, notebooks, or methodology in your research, please cite:

> Rao, P., Torreggiani, D., Tassinari, P., Rötzer, T., Pauleit, S., & Rahman, M. A. (2025). Do urban green spaces cool cities differently across latitudes? Spatial variability and climatic drivers of vegetation-induced cooling. *Sustainable Cities and Society*, 130, 106513. https://doi.org/10.1016/j.scs.2025.106513

---

## Overview

Urban green spaces mitigate Urban Heat Islands (UHIs) through evapotranspiration, shading, and surface albedo, yet their cooling effectiveness varies substantially across climate regimes and urban morphologies. This repository implements the analytical workflow from the study to:

1. **Downscale Satellite LST (`30 m` → `10 m`):** Fuse Landsat-derived Land Surface Temperature (`30 m`) with Sentinel-derived land-use/land-cover indices using **Gradient Tree Boosting (GTB) regression** to resolve fine-scale urban thermal patterns.
2. **Quantify Vegetation Cooling Across Cities:** Evaluate daytime cooling performance ($\Delta\text{LST}$) and the thermal **Contribution Index (CI)** for **urban trees** and **grassland** relative to built-up surfaces across nine European cities spanning Temperate to Mediterranean climates.
3. **Assess Climatic & Aridity Drivers:** Integrate the **De Martonne Aridity Index** and apply **Random Forest (RF)** and **Generalized Additive Models (GAM)** to identify how **vapor pressure deficit (VPD)**, **precipitation**, and **solar radiation** govern vegetation-induced cooling across latitudes.

---

## Data Sources & Study Area

- **Study Area:** **Nine European cities** along a latitudinal gradient from **40°N to 53°N** (Temperate to Mediterranean climates):
  1. **Hamburg**, Germany (`53°N`)
  2. **Hannover**, Germany (`52°N`)
  3. **Würzburg**, Germany (`49°N`)
  4. **Munich**, Germany (`48°N`)
  5. **Budapest**, Hungary (`47°N`)
  6. **Szeged**, Hungary (`46°N`)
  7. **Milan**, Italy (`45°N`)
  8. **Imola**, Italy (`44°N`)
  9. **Naples**, Italy (`40°N`)
- **Remote Sensing & Spatial Data:**
  - **Landsat LST (`30 m`) & Sentinel-2 Optical/LULC Indices (`10 m`):** Fused via Gradient Tree Boosting regression to produce **10 m** high-resolution LST maps.
  - **Land Cover Classes:** Urban tree cover, grassland, built-up/impervious surfaces, and other urban categories.
  - **Climatic & Meteorological Variables:** Vapor Pressure Deficit (**VPD**), precipitation, solar radiation, air temperature, and the **De Martonne Aridity Index**.
- **Target Variable:** Vegetation-induced cooling intensity ($\Delta\text{LST}$ between built-up areas and tree/grassland cover) and **Contribution Index (CI)**.
- **Predictor Variables:** Vapor Pressure Deficit (**VPD**), precipitation, solar radiation, latitude/aridity regime, and urban land-cover composition.

---

```text
Climate-Drivers-and-Vegetation-Induced-Cooling/
├── downscaling.js          # Downscaling algorithm
├── GeneralizedAdditiveModel.ipynb   # Delta-LST & Contribution Index (CI) calculation, Explainability
├── DeMartonneIndex.ipynb   # De Martonne Aridity Index, Random Forest & GAM climate driver analysis
├── LICENSE                            # Apache License 2.0
└── README.md
