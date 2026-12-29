// The games on the site. To add one:
//   1. Put the game in  docs/games/<slug>/index.html
//   2. Write its controls in  docs/games/<slug>/controls.js  (copy Voltball's and change it)
//   3. Put two pictures in  docs/media/ : <slug>.webp (1920x1080) and <slug>-small.webp (960x540)
//   4. Import the controls here and add the game to the TOP of the list. The first game gets the big picture.
import { controls as voltball } from './games/voltball/controls.js';

export const games = [
  {
    slug: 'voltball',
    title: 'Voltball',
    line: 'Football with rocket cars. Three minutes, one giant ball, and a bot that wants to win.',
    alt: 'A blue rocket car leaps at a giant football in front of the orange goal',
    controls: voltball,
  },
];
