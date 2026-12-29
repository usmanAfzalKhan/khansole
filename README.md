# Khansole

Free browser games by Usman Khan. No login, no download, no database.

**Play:** https://usmanafzalkhan.github.io/khansole/

## Games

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
