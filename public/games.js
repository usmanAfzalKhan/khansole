// The catalogue. To add a game:
//   1. Put the game in  public/games/<slug>/index.html
//   2. Put a 1600x900 picture and (optional) short clip in  public/media/
//   3. Copy the block below, change the words, and add it to the TOP of the list.
// The newest game (first in the list) also fills the top of the home page.
export const games = [
  {
    slug: 'voltball',
    title: 'Voltball',
    line: 'Rocket cars, one giant ball and a bot that wants to win.',
    about: 'Boost, jump and flip your car to smash the ball into the orange goal. Three minutes on the clock, and a draw goes to overtime where the next goal wins.',
    facts: ['1 player against a bot', '3 minute matches', 'Xbox controller, keyboard or phone'],
    cover: 'media/voltball.jpg',
    shot: 'media/voltball-goal.jpg', // optional: a second picture for the list
    strip: ['media/voltball-1.jpg', 'media/voltball-2.jpg', 'media/voltball-3.jpg'], // optional: three more pictures
    clip: 'media/voltball.mp4',
    alt: 'A blue rocket car in front of the orange goal as a goal explodes in blue sparks',
  },
];
