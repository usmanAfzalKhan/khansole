// The games on the site. To add one:
//   1. Put the game in  docs/games/<slug>/index.html
//   2. Write its controls in  docs/games/<slug>/controls.js  (copy Voltball's and change it)
//   3. Put two pictures in  docs/media/ : <slug>.webp (1920x1080) and <slug>-small.webp (960x540)
//   4. Import the controls here and add the game to the TOP of the list. The first game gets the big picture.
import { controls as flowercity } from './games/flowercity/controls.js';
import { controls as nightjar } from './games/nightjar/controls.js';
import { controls as shieldfall } from './games/shieldfall/controls.js';
import { controls as voltball } from './games/voltball/controls.js';

export const games = [
  {
    slug: 'flowercity',
    title: 'Flower City',
    line: 'Free roam all of Mount Pleasant, Brampton. Drive the real streets, visit the real plazas, and help the neighbours throw a block party.',
    alt: 'Four neighbours and a small brown dog wave beside a red sports car on a street of brick houses',
    controls: flowercity,
  },
  {
    slug: 'nightjar',
    title: 'Nightjar',
    line: 'Glide over a rainy city, fight a masked gang, and drive a rocket car. Win back the night, one street at a time.',
    alt: 'A hero with striped feather wings glides above a wet city street lit by orange lamps',
    controls: nightjar,
  },
  {
    slug: 'shieldfall',
    title: 'Shieldfall',
    line: 'A sci-fi shooter. Hold a canyon relay against eight waves of armoured aliens and their Colossus.',
    alt: 'A golden armoured alien swings an energy blade while an explosion lights up the desert canyon',
    controls: shieldfall,
  },
  {
    slug: 'voltball',
    title: 'Voltball',
    line: 'Football with rocket cars. Three minutes, one giant ball, and a bot that wants to win.',
    alt: 'A blue rocket car leaps at a giant football in front of the orange goal',
    controls: voltball,
  },
];
