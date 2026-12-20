# Melbourne CBD preview

This local map extension adds Melbourne CBD to Map → Main courses. The existing default stays Manhattan. Melbourne loads its own geometry only when selected. The course starts on Rialto and follows Collins Street east through nine checkpoints. Reset returns to the start.

## Regenerate and test

With the upstream dependencies installed, run `node tools/melbourne/check.mjs`. This checks selection, geometry, rooftop support, clear checkpoint centres and one forward grip search per checkpoint. It also checks tram collision alignment, samples car and pedestrian routes for obstructions, and runs the player motor in open water and on six bridges. It uses a basic material and a stand-in for the renderer context. The upstream game still needs its normal character and scene assets.

To rebuild the committed blocks, download the [GeoJSON export](https://data.melbourne.vic.gov.au/api/explore/v2.1/catalog/datasets/2023-building-footprints/exports/geojson) and run `node tools/melbourne/build.mjs /path/to/export.geojson`. The live dataset may change.

For the river and Southbank streets, download the [Vicmap water polygons](https://vicmap.land.vic.gov.au/agsgis/rest/services/vicmap/Vicmap_Hydro/MapServer/1/query?objectIds=267132%2C188651&outSR=4326&f=geojson&outFields=name%2Cid) and [road polygons](https://data.melbourne.vic.gov.au/api/explore/v2.1/catalog/datasets/road-segment/exports/geojson). Run `node tools/melbourne/river.mjs /path/to/yarra.geojson /path/to/roads.geojson`. The generated map stores the two banks at five-metre intervals and projected street outlines. All datasets are bundled locally for offline play.

## How the map works

`life.js` builds left-hand circuits for the island traffic solver and supplies the shared fleet and sidewalk renderers. Walking routes split around obstacles. `yarra.js` uses the same bank samples for the quays and swimming boundary. The island river shader reflects Melbourne building silhouettes. Bridge decks provide a solid floor over the water.

## Attribution

The river and roads are adapted from [Vicmap Hydro](https://discover.data.vic.gov.au/dataset/vicmap-hydro-water-polygon), State of Victoria, and [Road Segment](https://data.melbourne.vic.gov.au/explore/dataset/road-segment/), City of Melbourne, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

[2023 Building Footprints](https://data.melbourne.vic.gov.au/explore/dataset/2023-building-footprints/), City of Melbourne, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The derived blocks retain that attribution. The tool crops, rotates and projects footprints into local metres, flattens terrain, subtracts structure base elevations and approximates outlines with oriented rectangular solids. Small features are omitted. Each row stores x, z, width, depth, height and yaw in radians. Art direction, track positions and the course are illustrative. Code follows the repository MIT licence.

Street trees are adapted from the [City of Melbourne Urban Forest](https://data.melbourne.vic.gov.au/explore/dataset/trees-with-species-and-dimensions-urban-forest/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The map keeps street locations and estimates crown radii using trunk diameters. Download the [bounded JSON extract](https://data.melbourne.vic.gov.au/api/explore/v2.1/catalog/datasets/trees-with-species-and-dimensions-urban-forest/exports/json?select=longitude%2Clatitude%2Cdiameter_breast_height%2Ccommon_name%2Clocated_in&where=longitude%3E144.94%20AND%20longitude%3C144.99%20AND%20latitude%3E%20-37.83%20AND%20latitude%3C%20-37.8) and run `node tools/melbourne/trees.mjs /path/to/trees.json`. The Hoddle Grid, station, stops and eight articulated trams are stylised. The tram timetable is fictional.

## Scope

This is a single-player preview. The map supports local course links. Multiplayer rooms, online boards, community publication and mobile performance still need review. The station is a landmark approximation. Streets use flat terrain, and the tracks, awnings, trees and shelters are decorative. Coverage includes a two-kilometre stretch of the Yarra and part of Southbank. Bridges, traffic routes and pedestrian densities are illustrative.

## Southbank landmarks

`src/melbourne/landmarks.js` replaces the upper survey slices at Eureka Tower and Australia 108 while retaining their low podiums. It uses the Manhattan landmark kit for façade edges, bands and fins. The towers have simplified stepped collision volumes, roof landings and mirror silhouettes. Edit the local geometry there, keeping the atlas coordinates in sync. The map checks exercise both roof landings.

The [Melbourne Skydeck guide](https://media.journeybeyond.com.au/wp-content/uploads/2022/02/00133MS-Skydeck-Experience-Guide-IN-HOUSE-PRINT.pdf) and [Multiplex project description and photos](https://www.multiplex.global/au/projects/australia-108/) informed the designs. No photography is bundled. The gold façades, starburst and glass room are stylised. Kiosks along the south bank are fictional, with solid kiosk bodies and roofs. Railings, furniture and lighting are decorative.
