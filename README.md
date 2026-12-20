# Supervised Outdoor Time

[Play in your browser](https://purpleshoelace.github.io/supervised-outdoor-time/)

Spend an afternoon as Epsilon or Nova. Explore the two floors of the house and the backyard, grant four different cat wishes, then collect your treats. Choose **5 minutes** for a deadline or **No timer** to take your time.

Tap a paw or open the wish list to walk to an activity. On a keyboard, use **WASD** or the arrow keys to move, **Space** to interact, **Q** for wishes, and **Tab** for the map. Indoors, **U** takes the stairs.

<details>
<summary>Where can I find the first minigame?</summary>

Choose **Indoors**, open **House wishes**, and select **Crunch kibble** in the upstairs office. Wait for your cat to notice a visitor. Either cat can discover the encounter.

You can also [play Epsilon vs. the Ants on its own](https://purpleshoelace.github.io/supervised-outdoor-time/arcade/). Standalone races do not affect a household round.

</details>

## Running a local copy

Keep the root `index.html` and the `arcade/` folder together. Open `index.html` in a browser with WebGL 2, or serve this directory with `python3 -m http.server`. The game runs as a static site. The office encounter loads its own script and artwork when discovered.

[Game design and progression](DESIGN.md) covers the cats’ point of view, the first playable encounter, and ideas for household mischief and future missions.
