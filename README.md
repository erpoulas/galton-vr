# Galton Board

An interactive 3D Galton board that teaches middle and high school students why random things make a bell curve. It runs in the browser, on phones and in VR.

**[Try it live](https://erpoulas.github.io/galton-vr/)**

![A wooden board with graph paper, colorful balls in a bell shape, and the binomial equation beside it](docs/screenshot.jpg)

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

- **Take the guided tour:** 9 short steps, from one ball on 3 rows to the full equation and the Central Limit Theorem
- **Pour the balls:** use the buttons, or hold down the red lever
- **Compare expected and actual:** a dotted line for what math expects, a solid line for what really happened, and a match score
- **Watch it grow:** see 10, 50, 100 and 300 balls side by side (the law of large numbers)
- **Read the equation with real numbers:** tap any bin to fill it in
- **Change the variables:** rows of pegs, the chance of going right, and the number of balls
- **Go further:** compare the expected and actual average and spread

In VR, students can grab the lever with their hand, or point at a bin to choose it.

## Built with

| Tool | Used for |
|---|---|
| [three.js](https://threejs.org) | 3D drawing and VR |
| [Rapier](https://rapier.rs) | Physics: gravity, collisions and stacking |
| [Vite](https://vite.dev) | Running and building the project |
| GitHub Actions and Pages | Publishing every push to `main` |

The notebook, dice and other art come from [The Mindful Planner](https://github.com/erpoulas/the_mindful_planner).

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
| `src/BoardInput.js` | Mouse, finger and VR presses on the board |
| `src/drawing/` | Everything in 3D |
| `src/page/` | The controls, equation, comparison and guided tour |
| `src/main.js` | Connects the parts |
