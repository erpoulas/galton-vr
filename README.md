# Galton Board

A 3D Galton board you can play with in your browser, on your phone or in VR. Drop up to 300 balls and watch pure chance build a bell curve.

**[Try it live](https://erpoulas.github.io/galton-vr/)**

![Blue balls falling through gold pegs into bins, with a pink bell curve drawn over them](docs/screenshot.jpg)

## How it works

Every ball meets 10 rows of pegs, and each peg sends it left or right with equal chance.

To reach the far left bin, a ball has to go left all 10 times. Only 1 path does that. But 252 different paths lead to the middle bin, so that is where most balls end up. This pattern is called the **binomial distribution**, and with many balls it looks like a bell curve.

The pink line shows where the maths says the balls should land. The more balls you drop, the closer they get to it.

## Features

- Drop 1 or 100 balls, change the speed, or reset the board
- A live count for every bin, and the expected bell curve drawn on top
- Drag to look around the board in 3D
- Made for phones as well as laptops
- VR mode on devices that support it, where the controller trigger drops a ball

## Built with

| Tool | Used for |
|---|---|
| [three.js](https://threejs.org) | 3D drawing and VR |
| [Rapier](https://rapier.rs) | Physics: gravity, collisions and stacking |
| [Vite](https://vite.dev) | Running and building the project |
| GitHub Actions and Pages | Publishing every push to `main` |

## A fair coin flip

The first version used ordinary bouncing, and the balls piled up at the *edges*. A ball that bounced left kept its speed, so it tended to go left again.

A bell curve needs every bounce to be independent. Now each peg picks a random side and gives the ball a small hop that way, while gravity and collisions do the rest. The tests drop hundreds of balls to check that they form a bell curve and that none get stuck.

## Run it yourself

You need [Node.js](https://nodejs.org) 20.19 or newer.

```bash
npm install
npm run dev     # start it on your computer
npm test        # check the physics and the maths
npm run build   # create the version that goes online
```

## How the code is organised

| File | Job |
|---|---|
| `src/boardLayout.js` | Every measurement of the board |
| `src/bellCurve.js` | The maths of where balls should land |
| `src/pegBounce.js` | The coin flip at each peg |
| `src/GaltonSimulation.js` | The physics |
| `src/BallQueue.js` | Releases balls one at a time |
| `src/Controls.js` | Buttons, slider and messages |
| `src/drawing/` | Everything you see in 3D |
| `src/main.js` | Connects the parts |
