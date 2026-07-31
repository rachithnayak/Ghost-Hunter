# 👻 Ghost Hunter

A fast-paced browser game built with vanilla JavaScript and the HTML5 Canvas API. Guide a ghost around the screen, collect glowing souls, and stay ahead of a hunter that gets faster the better you do.

Play it live: **[https://rachithnayak.github.io/Ghost-Hunter/]**

![Ghost Hunter gameplay](screenshot.png)
<img width="1917" height="893" alt="image" src="https://github.com/user-attachments/assets/09d19e3b-57da-4d48-af06-7ec2151de5ca" />

## Gameplay

- Collect souls scattered around the map to raise your score.
- A hunter spawns and relentlessly chases you — the longer you survive and the more souls you collect, the faster it gets.
- A warning flashes on screen when the hunter gets close.
- Get caught and it's game over — try to beat your best score.

## Controls

| Input | Action |
|---|---|
| Arrow keys / WASD | Move the ghost |
| Touch & drag (mobile) | Virtual joystick — drag to move |
| Space / tap | Start or restart the game |

Fully playable on both desktop and mobile — the canvas resizes to fit the window, and touch controls kick in automatically on touch devices.

## Features

- Smooth movement with a fading ghost trail
- Ambient floating particle background
- Dynamic difficulty — the hunter speeds up as your score climbs
- On-screen danger warning when the hunter is near
- Sound effects for collecting souls, plus looping background music
- High score tracking for the current session
- Touch-friendly virtual joystick for mobile play

## Tech stack

- Vanilla JavaScript (no frameworks or build tools)
- HTML5 Canvas for rendering
- Web Audio (`<audio>` elements) for sound effects and music

## Running it locally

This is a static site with no dependencies or build step.

1. Clone the repo:
   ```bash
   git clone https://github.com/your-username/ghost-hunter.git
   cd ghost-hunter
   ```
2. Open `index.html` directly in a browser, **or** serve it locally (recommended, since some browsers restrict audio/image loading from `file://` URLs):
   ```bash
   npx serve .
   ```
   Then visit the local URL it prints.

## Project structure

```
ghost-hunter/
├── index.html      # page shell and canvas element
├── game.js         # all game logic (movement, collisions, rendering, audio)
├── ghost.png       # player sprite
├── enemy.png       # hunter sprite
├── soul.png        # collectible sprite
├── background.png  # background image
├── collect.wav     # sound effect on collecting a soul
└── music.wav       # looping background music
```

> **Note:** the image and audio assets referenced in `game.js` (`ghost.png`, `enemy.png`, `soul.png`, `background.png`, `collect.wav`, `music.wav`) need to be included in the repo alongside `index.html` and `game.js` for the game to run.

## Possible next steps

- Persist high score with `localStorage` so it survives a page refresh
- Add difficulty levels or a level/wave system
- Add a mute button for sound and music
- Deploy via GitHub Pages for easy sharing

