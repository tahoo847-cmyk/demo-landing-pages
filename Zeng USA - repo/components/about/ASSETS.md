# About page — asset sources & licences

All imagery is conceptual. None of it depicts a ZenG facility, customer or project.

## Photography (`public/images/about/`)

Downloaded from Unsplash's image CDN, cropped and re-encoded locally as WebP. They are served from this project, not hotlinked.
Every photo comes from the set already verified for the homepage (`lib/photos.ts`: Unsplash License, not Unsplash+).
These photographers are already credited in the footer.

| File | Unsplash photo | Photographer | Licence |
| --- | --- | --- | --- |
| `hero-light.webp` | https://unsplash.com/photos/LqKhnDzSF-8 | Joshua Sortino | Unsplash License |
| `origin-floor.webp` | https://unsplash.com/photos/aWslrFhs1w4 | Taylor Vick | Unsplash License |
| `principle-scalability.webp` | https://unsplash.com/photos/KiH2-tdGQRY | Krzysztof Kowalik | Unsplash License |
| `principle-efficiency.webp` | https://unsplash.com/photos/cU_hS2TlDZI | Arno Senoner | Unsplash License |
| `principle-reliability.webp` | https://unsplash.com/photos/pl6My-v7gnE | Dimitri Karastelev | Unsplash License |
| `principle-innovation.webp` | https://unsplash.com/photos/28jfmTAiLdI | Brecht Corbeel | Unsplash License |

The Unsplash License (https://unsplash.com/license) allows free commercial and non-commercial use without attribution.

## Map geometry (`components/about/usMapData.ts`)

Generated from **us-atlas 3.0.1** (ISC licence, https://github.com/topojson/us-atlas).
That package redistributes the **U.S. Census Bureau** 2017 cartographic boundary files, which are public domain.
The geometry is projected with `d3.geoAlbersUsa`, so Alaska and Hawaii appear as standard insets.
The build step turned it into a static outline, an interior state-border mesh and a dot grid, so no runtime dependency is added.

## Original vector artwork

These are drawn in code for this project:

- The isometric infrastructure model (`InfrastructureAnatomy.tsx`)
- The machined ring and the lattice (`MissionVision.tsx`)
- The orbital diagram (`AboutCTA.tsx`)
