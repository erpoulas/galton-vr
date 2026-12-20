# Galton Board

A 3D classroom with a Galton board on the teacher's desk, made to teach middle and high school students why random things make a bell curve. It runs in the browser, on phones and in VR.

**[Try it live](https://erpoulas.github.io/galton-vr/)**

This started as an undergraduate research project in [Math in Virtual Reality](https://www.colorado.edu/math/vr-fall2025), part of the [Experimental Mathematics Lab](https://www.colorado.edu/math/experimental-mathematics-lab) in the Department of Mathematics at the University of Colorado Boulder.

![A classroom with a wooden Galton board, colorful balls in a bell shape, and the binomial equation in chalk on the blackboard](docs/screenshot.jpg)

## The idea

Every ball meets rows of pegs, and each peg sends it left or right by chance, like a coin flip.

With 10 rows, only 1 path leads to the far left bin: go left every time. But 252 paths lead to the middle bin, so that is where most balls end up. This is the **binomial distribution**:

```
P(k) = C(n, k) × p^k × (1 − p)^(n − k)
```

- `n` is the number of rows
- `k` is how many times the ball went right, which is also the bin number
- `p` is the chance of going right at a peg
- `C(n, k)` is the number of paths that lead to the bin

## What students can do

Everything happens inside the classroom, on a laptop, a phone or in VR:

- **Read the blackboard:** a guided tour in 9 short steps, from one ball on 3 rows to the full equation and the Central Limit Theorem
- **Pull the red lever** to pour the balls
- **Slide the beads on the abacus** to change the rows of pegs, the chance of going right, the number of balls and the speed. An unfair board tips to one side
- **Tap a bin** to see its equation with real numbers
- **Compare expected and actual:** a smooth blue curve for what math expects, a red line for what really happened, and a match score
- **Watch it grow:** see 10, 50, 100 and 300 balls side by side (the law of large numbers)
- **Use the eraser** to start over
- **Look around:** drag to turn, and scroll or pinch to move closer

Everything on the blackboard and the abacus also works with a keyboard and a screen reader.

## Built with

| Tool | Used for |
|---|---|
| [three.js](https://threejs.org) | 3D drawing and VR |
| [Rapier](https://rapier.rs) | Physics: gravity, collisions and stacking |
| [Vite](https://vite.dev) | Running and building the project |
| GitHub Actions and Pages | Publishing every push to `main` |

The strawberry clock comes from [The Mindful Planner](https://github.com/erpoulas/the_mindful_planner).

## How real is it?

Gravity, collisions and stacking come from the physics engine. Two things get some help:

- **The coin flip at each peg.** With ordinary bouncing, a ball that went left kept its speed and tended to go left again, so the balls piled up at the *edges*. Now each peg picks a side at random and gives the ball a small hop that way.
- **The funnel opening.** Balls that have been let out pass through the ones still waiting, so the funnel never jams.

The tests drop thousands of balls to check that the piles match the math, that a lopsided coin leans the right way, and that no ball gets stuck.

## Run it yourself

You need [Node.js](https://nodejs.org) 20.19 or newer.

```bash
npm install
npm run dev     # start it on your computer
npm test        # check the physics and the math
npm run build   # create the version that goes online
```

## How the code is organized

| File or folder | Job |
|---|---|
| `src/binomial.js` | The math |
| `src/boardLayout.js`, `src/funnelLayout.js` | Every measurement of the board |
| `src/pegBounce.js` | The coin flip at each peg |
| `src/GaltonSimulation.js` | The physics |
| `src/Experiment.js` | One run of the board: settings, balls and results |
| `src/classroom/` | The room and the things in it: the board, blackboard, abacus, eraser and camera |
| `src/blackboard/` | Writing and drawing with chalk |
| `src/lesson/` | What the blackboard says: the guided tour, the comparison and the math |
| `src/drawing/` | The Galton board in 3D, the lights and shared shapes |
| `src/TouchInput.js` | Using things with a mouse, a finger or a VR controller |
| `src/page/` | The bar under the classroom and the keyboard controls |
| `src/main.js` | Connects the parts |
