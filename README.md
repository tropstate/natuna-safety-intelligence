# NATUNA Safety Intelligence

An academic WebGIS dashboard prototype for ocean–atmosphere monitoring and preliminary maritime / aviation route-risk assessment in the Natuna study domain.

## Deploy with GitHub Pages

1. Open **Settings → Pages**.
2. Under **Build and deployment**, select **Deploy from a branch**.
3. Choose branch `main` and folder `/ (root)`, then click **Save**.
4. After GitHub finishes deployment, the dashboard should be available at:

   https://tropstate.github.io/natuna-safety-intelligence/

## Scientific notes

- The study domain uses the group-provided extent: 3–4.5° N and 107.5–109° E. The rectangle is an approximate study extent, not a maritime boundary.
- Current map extent and route placeholders are illustrative. They are not validated shipping lanes, flight paths, or operational recommendations.
- ERA5 10 m wind alone is insufficient for flight-level aviation risk assessment. Upper-air meteorological data and operational constraints are required.
- Define and justify separate maritime and aviation thresholds before producing any risk index.
- Add processed outputs using GeoJSON, GeoTIFF, or suitable raster/vector services. Avoid publishing large raw hourly datasets directly in this static repository.
