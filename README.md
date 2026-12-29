# Khansole

Free browser games by Usman Khan. No login, no download, no database.

**Play:** https://usmanafzalkhan.github.io/khansole/

## Games

- **Flower City**: free roam Mount Pleasant in Brampton, Ontario. Drive real streets, meet the neighbours, and play a twelve mission story about a towed Civic, forty stolen licences and a friend who sold you out, plus eight side jobs. Strong language and cartoon violence; swearing can be turned off. Streets, buildings and parks come from map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), used under the ODbL, and `docs/games/flowercity/map.json` is shared under the same licence. Hill heights, fences, sidewalks and building outlines contain information from City of Brampton open data and from The Regional Municipality of Peel under the Open Data Licence. Some shop doors, fence styles, park shelters and all shop insides are imagined. Everything else is made in code.
- **Nightjar**: a night-city adventure. Glide on feather wings, grapple between roofs, fight a masked gang and drive a rocket car to bring the lights back to Port Vesper. Eight story parts, a boss and an endless patrol. Everything is made in code.
- **Shieldfall**: a first-person sci-fi shooter. Eight waves, shields, dual guns, plasma blades, two squad mates and a boss. Xbox or PS5 controller, mouse and keyboard, or touch. Every model, texture and sound is made in code.
- **Voltball**: 3D rocket car football against a bot. Xbox or PS5 controller, keyboard or touch. Built with Three.js.

## My songs in Flower City

The game holds up to 13 songs of your own. Press pause, choose **My music: add songs** and pick the files. They are saved in that browser with the game and are never uploaded.

These are the ones I use. The files are only on my own computer, in `C:\dev\playpal-multiplayer\docs\games\flowercity\mysongs` (the "My game songs" shortcut on my Desktop opens it). They are not part of this repo.

| Song | Artist | File |
| --- | --- | --- |
| Dreamcatcher | Metro Boomin | `dreamcatcher.mp3` |
| Nokia | Drake | `nokia.mp3` |
| High Fashion | Travis Scott, Future | `high-fashion.mp3` |
| 3500 | Travis Scott, Future | `3500.mp3` |
| Low Life | Future, The Weeknd | `low-life.mp3` |
| Price On My Head | NAV, The Weeknd | `price-on-my-head.mp3` |
| Kali Denali | Bohemia | `kali-denali.mp3` |
| Sidhu Moose Wala | Sidhu Moose Wala | `sidhu-moose-wala.mp3` |
| Do Pall | Asa Singh Mastana, Surinder Kaur | `do-pall.mp3` |
| Jhol | Annural Khalid, Maanu | `jhol.mp3` |
| Ghalat Fehmi | Asim Azhar, Zenab Fatimah Sultan | `ghalat-fehmi.mp3` |
| Pal Pal | Afusic | `pal-pal.mp3` |
| Ginseng Strip 2002 (instrumental) | Yung Lean | `ginseng-strip.mp3` |

## Run it on your computer

```
python -m http.server 8000 --directory docs
```

Then open http://localhost:8000

## Add a game

Follow the four steps at the top of `docs/games.js`. The home page adds the game and its controls by itself.

## Hosting

GitHub Pages serves the `docs/` folder of `main` at https://usmanafzalkhan.github.io/khansole/. Every push goes live in about a minute. `netlify.toml` only sends the old Netlify link to the new address.

## Credits

[Three.js](https://threejs.org) (MIT licence). Archivo and Saira Condensed fonts (SIL Open Font License). Licence files sit next to each in `docs/`.
