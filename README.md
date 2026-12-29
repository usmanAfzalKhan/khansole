# Khansole

Free browser games by Usman Khan. No login, no download, no database.

## Games

- **Voltball**: 3D rocket car football against a bot. Xbox controller, keyboard or touch. Built with Three.js.

## Run it on your computer

```
python -m http.server 8000 --directory public
```

Then open http://localhost:8000

## Add a game

1. Put the game in `public/games/<name>/index.html`.
2. Put a 1600x900 picture (and a short clip if you have one) in `public/media/`.
3. Add it to the top of the list in `public/games.js`. The home page updates itself.

## Hosting

Plain files in `public/`. Any free static host works. `netlify.toml` tells Netlify what to publish.

## Credits

[Three.js](https://threejs.org) (MIT licence). Archivo and Saira Condensed fonts (SIL Open Font License). Licence files sit next to each in `public/`.
