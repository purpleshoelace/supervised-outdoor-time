# Supervised Outdoor Time

[Play in your browser](https://purpleshoelace.github.io/supervised-outdoor-time/)

Spend an afternoon as Epsilon or Nova. Explore the two floors of the house and the backyard, grant four different cat wishes, then collect your treats. Choose **5 minutes** for a deadline or **No timer** to take your time.

Tap a paw or open the wish list to walk to an activity. On a keyboard, use **WASD** or the arrow keys to move, **Space** to interact, **Q** for wishes, and **Tab** for the map. Indoors, **U** takes the stairs.

<details>
<summary>Where can I find the minigames?</summary>

Choose **Indoors**, open **House wishes**, and select **Crunch kibble** in the upstairs office. Wait for your cat to notice a visitor. Either cat can discover the encounter. Race the ants once, then choose **Back to house** to pick up where you left off. The full best-of-three match is available in **Arcade**.

As **Nova**, choose **Claim the sofa** in the upstairs living room, or walk over and stop beside it. Choose **Investigate the squeaking**. Press **Space** to launch, then use **←** and **→** or tap either side of the table. Light the three paw bumpers, shoot under the sofa and tap the glowing paw as the mouse runs by. Use **P** for pause and rules.

After a discovery, **Arcade** appears on the title screen. Replays there are just for fun. You can also open [Epsilon vs. the Ants](arcade/index.html) or [Nova’s Mouse Trap](arcade/nova/index.html) directly.

</details>

## Running a local copy

Keep the root `index.html` and the `arcade/` folder together. Open `index.html` in a browser with WebGL 2, or serve this directory with `python3 -m http.server`. The game runs as a static site. The office race loads when the player finds the ant. Pinball loads when the player accepts Nova’s invitation.

[Game design and progression](DESIGN.md) covers the cats’ point of view, both playable encounters, and ideas for household mischief and future missions.
