# Melbourne CBD preview

This local map extension adds Melbourne CBD to Map → Main courses. The existing default stays Manhattan. Melbourne loads its own geometry only when selected. The course starts on Rialto and follows Collins Street east through nine checkpoints. Reset returns to the start.

## Regenerate and test

With the upstream dependencies installed, run `node tools/melbourne/check.mjs`. This checks selection, geometry, rooftop support, clear checkpoint centres and one forward grip search per checkpoint and tram collision alignment at five times. It uses a basic material and a stand-in for the renderer context. The upstream game still needs its normal character and scene assets.

To rebuild the committed blocks, download the [GeoJSON export](https://data.melbourne.vic.gov.au/api/explore/v2.1/catalog/datasets/2023-building-footprints/exports/geojson) and run `node tools/melbourne/build.mjs /path/to/export.geojson`. The live dataset may change.

## Attribution

[2023 Building Footprints](https://data.melbourne.vic.gov.au/explore/dataset/2023-building-footprints/), City of Melbourne, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The derived blocks retain that attribution. The tool crops, rotates and projects footprints into local metres, flattens terrain, subtracts structure base elevations and approximates outlines with oriented rectangular solids. Small features are omitted. Each row stores x, z, width, depth, height and yaw in radians. Art direction, track positions and the course are illustrative. Code follows the repository MIT licence.

Street trees are adapted from the [City of Melbourne Urban Forest](https://data.melbourne.vic.gov.au/explore/dataset/trees-with-species-and-dimensions-urban-forest/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The map keeps street locations and estimates crown radii using trunk diameters. Download the [bounded JSON extract](https://data.melbourne.vic.gov.au/api/explore/v2.1/catalog/datasets/trees-with-species-and-dimensions-urban-forest/exports/json?select=longitude%2Clatitude%2Cdiameter_breast_height%2Ccommon_name%2Clocated_in&where=longitude%3E144.94%20AND%20longitude%3C144.99%20AND%20latitude%3E%20-37.83%20AND%20latitude%3C%20-37.8) and run `node tools/melbourne/trees.mjs /path/to/trees.json`. The Hoddle Grid, station, stops and eight articulated trams are stylised. The tram timetable is fictional.

## Scope

This is a single-player preview. The map supports local course links. Multiplayer rooms, online boards, community publication and mobile performance still need review. The station is a landmark approximation. Streets use flat terrain, and the tracks, awnings, trees and shelters are decorative. The Yarra and Southbank are outside this pass.
