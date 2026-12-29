# Khansole

Free browser games by Usman Khan. No login, no download, no database.

**Play:** https://usmanafzalkhan.github.io/khansole/

## Games

- **Flower City**: free roam Mount Pleasant in Brampton, Ontario. Drive real streets, meet the neighbours, and play a twelve mission story about a towed Civic, forty stolen licences and a friend who sold you out, plus eight side jobs. Strong language and cartoon violence; swearing can be turned off. Streets, buildings and parks come from map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), used under the ODbL, and `docs/games/flowercity/map.json` is shared under the same licence. Hill heights, fences, sidewalks and building outlines contain information from City of Brampton open data and from The Regional Municipality of Peel under the Open Data Licence. Some shop doors, fence styles, park shelters and all shop insides are imagined. Everything else is made in code.
- **Nightjar**: a night-city adventure. Glide on feather wings, grapple between roofs, fight a masked gang and drive a rocket car to bring the lights back to Port Vesper. Eight story parts, a boss and an endless patrol. Everything is made in code.
- **Shieldfall**: a first-person sci-fi shooter. Eight waves, shields, dual guns, plasma blades, two squad mates and a boss. Xbox or PS5 controller, mouse and keyboard, or touch. Every model, texture and sound is made in code.
- **Voltball**: 3D rocket car football against a bot. Xbox or PS5 controller, keyboard or touch. Built with Three.js.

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
