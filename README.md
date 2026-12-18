# Nightwatch

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
![rank](https://make.fun/badge/best-card-game-20261218-0000/diwenxigemali-jpg/makefun-nightwatch/rank.svg)
![reward](https://make.fun/badge/best-card-game-20261218-0000/diwenxigemali-jpg/makefun-nightwatch/reward.svg)

Entry for [make.fun — Make the best card game](https://make.fun/bounty/best-card-game-20261218-0000).

A solo card game for the night keeper of three lighthouses. Light 15 beacons in 22 plays on Nightwatch (default) or 23 on Calm. The Storm's next three cards are face up.

## Play offline

Open `game/index.html` in desktop Chrome or Edge. No install, server or network connection is needed. Sound starts muted.

Start with the 4 of Anchor at Pine Reach. It fills the tower exactly, sends one light to Ember Rock and sets off a three-tower chain. Each tower can light once per play. Going over resets it without a reward. A lit tower resets with a fresh target from 7 to 11.

Choose one of five cards and hover over a tower to preview the whole turn. Click to commit. Drift and Ebb send 2 right or left, wrapping at the ends. Swell sends 1 to both neighbors. Lens earns oil when its target lights. Spend one oil to change a card by one, down to a minimum of 1. A chain of two or more also returns one oil. You can store three.

The Storm plays the leftmost card after the chain. Aim directly at its target to guard it. Otherwise it loses the printed amount, stopping at zero. **Surge** drains 1 from each of two named towers unless you guard one by playing directly on it, in which case only the other loses 1. The other two storm cards advance and a new one joins the hand.

One, two and three lights score 100, 250 and 450. Victory adds 40 per remaining play. Retry repeats the deck and weather under the same choices. New watch shuffles a fresh hand. Both keep your difficulty. Reload to choose again.

## Controls

Use **1–5** to select, **− / +** to tune and **Q W E** for the towers from left to right. **Esc** cancels a selection. **Z** undoes a turn before the watch ends.

## Package

From this directory, with Node.js 22.18 or newer, run `MAKEFUN_OUTPUT_DIR=out node main.ts` in a POSIX shell. The program copies the game and four browser screenshots, then builds `out/dossier.json` with the kit library. Use a separate, clean output folder.

MIT licensed. Artwork is drawn locally with Canvas 2D. Chimes use Web Audio.
