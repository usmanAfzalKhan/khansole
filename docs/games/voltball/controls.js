// Voltball's controls, written once: the website and the game's own help screen both read this list.
// pad: a b x y lt rt lb rb menu, or ls / rs for the sticks. keys: [what is on the key, its key code].
export const controls = {
  pad: [
    ['rt', 'Drive'],
    ['lt', 'Brake and reverse'],
    ['ls', 'Steer, and tilt in the air'],
    ['a', 'Jump. Press again in the air to flip'],
    ['b', 'Speed boost'],
    ['x', 'Drift. Hold it while turning'],
    ['y', 'Ball camera on or off'],
    ['rs', 'Look around'],
    ['menu', 'Pause'],
  ],
  keys: [
    [[['W', 'KeyW'], ['S', 'KeyS']], 'Drive and reverse'],
    [[['A', 'KeyA'], ['D', 'KeyD']], 'Steer'],
    [[['Space', 'Space']], 'Jump. Press again in the air to flip'],
    [[['Shift', 'ShiftLeft']], 'Speed boost'],
    [[['Q', 'KeyQ']], 'Drift. Hold it while turning'],
    [[['C', 'KeyC']], 'Ball camera on or off'],
    [[['M', 'KeyM']], 'Sound on or off'],
    [[['Esc', 'Escape']], 'Pause'],
  ],
  touch: [
    ['Left thumb', 'Push up to drive, sideways to steer. In the air it tilts the car'],
    ['Boost', 'Hold for speed. The number is how much you have left'],
    ['Jump', 'Jump. Tap again in the air to flip'],
    ['Drift', 'Hold it while turning'],
    ['Reverse', 'Drive backwards'],
    ['Eye', 'Camera follows the ball or your car'],
  ],
};
