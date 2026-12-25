# Supervised Outdoor Time

[Play in your browser](https://purpleshoelace.github.io/supervised-outdoor-time/)

Epsilon and Nova start together in the upstairs living room. Tap the cat portrait to switch between them anywhere in the house or yard. Each cat has a location and stamina of their own. The other cat can wander off or take a nap while you explore.

Open **Goals** for the shared checklist and hints. Tap a paw or choose a wish to walk to an activity. The first time either cat completes a wish, both share the reward. A drink or nap earns one heart, a mutual ear wash earns two, and Nova’s belly rubs and Epsilon’s deep groom each earn three. Hearts unlock breakfast at five, the mouse hunt at ten, a chance to beg for dinner at fifteen, a bicycle race at twenty-five, the deep groom and Epsilon’s dinner puzzle at thirty, and the fly game at thirty-five. You keep every heart.

Brian, Eylem, Nova or Epsilon checks off each goal. Complete the list for a family celebration, then keep exploring. The main adventure has no deadline or score.

**Continue** resumes the adventure in the same browser on the same device. Progress, both cats’ positions and the current cat save automatically in local storage. If you close the page during a minigame, you return to the house. Choose **Back to house** after a win to see your checkmark.

To start over, open **Pause → Main menu → Reset game**. Choose **Cancel** to keep playing or confirm **Reset game** to clear the saved adventure in this browser. Sound, art style, pinball record and best race time stay as they are.

On a keyboard, use **WASD** or the arrow keys to move, **Space** to interact, **C** to switch cats, **L** for goals, **Q** for wishes, **Tab** for the map and **P** to pause. **U** takes the stairs and **H** heads for the door.

In the living room by the kitchen, open **House wishes** or tap a paw. As Epsilon, choose **Climb the gray chair** to take the two padded steps up to the seat. Both cats can **Drink water** beside the steps. Nova laps from the bowl. Epsilon dips a paw and licks it dry.

The decorations on both floors follow the real date in San Francisco. Play as Epsilon and tap the paw by the living room counter or open **House wishes**. At Christmas, choose **Chew the plastic tree**. He jumps onto the counter and chews a low branch until Eylem or Brian comes over. Let him get caught to earn one shared heart the first time. He might also sneak up there while you play as Nova.

As Nova during Christmas, tap the paw on the living room tree or choose **House wishes → Swat the ornaments**. Once she lands, tap the circled ornaments or press **Space** to swat the next one. Knock down all five in 18 seconds. Freeze when the humans watch! Move or choose **Hop down** to leave. Epsilon can still chew the tree.

If someone catches Nova, they call out and the round ends. Whatever the outcome, both cats can play with the fallen ornaments. Tap one, press **Space** or **E** nearby, or choose **House wishes → Bat a fallen ornament** upstairs.

One swat starts the game. The jingle draws the other cat upstairs, even from the downstairs office. A light tap might barely reach the rug. A hard swat can send the ornament bouncing off furniture or knock a second ornament across the room. Both cats chase it down, nibble it and roll over with it between their paws. After at least 25 seconds at normal speed, a human can tidy the other ornaments. They leave the one in play until the cats stop.

For a year-round game, choose **House wishes → Bat the pen**. The pen clatters off the desk and the cats chase it around the office. Outside, tap a stick, dropped peanut or fallen fig, or press **T** to play. Either cat can start. Sometimes a pass lands right between the other cat’s paws. More often it goes wide, and the chase is on. The stick and a peanut rattling on a hard surface attract a playmate in the same yard. Figs and peanuts on grass are quiet.

A sleeping cat stays asleep. An awake cat can hear toys even with sound muted. Play continues until you move, choose another activity, switch cats, press **Space** or the toy goes out of reach.

<details>
<summary>What can Epsilon chew this time of year?</summary>

Use **Pause → Decor** to try another display. Choose **Auto** or return to the main menu to follow the calendar again. Skipping ahead on the game clock leaves the decorations alone.

| San Francisco dates | Display | Epsilon's target |
| --- | --- | --- |
| Dec 27 – Jan 5 | New Year | Party palm |
| Jan 6–31 | Winter | Winter fern |
| Feb 1–14 | Valentine's | Roses |
| Feb 15 – May 17 | Spring | Spring flowers |
| May 18 – Aug 17 | Summer | Sunflowers |
| Aug 18 – Sep 30 and Nov 1–28 | Harvest | Pumpkin vine |
| Oct 1–31 | Halloween | Spooky vine |
| Nov 29 – Dec 26 | Christmas | Plastic tree |

Run `node tests/seasonal.cjs` from the game folder to check the calendar, decorations, jumps, household responses and saved visits.

</details>

As Nova, choose **House wishes → Ask for belly rubs** to hop onto the plaid couch cushion. When **Roll over** shows Brian or Eylem nearby, tap it or press **Space**. Nova can still roll when she’s alone. Wait for company and roll again, or choose **Hop down**. You can also roll during **Claim the sofa**.

In the upstairs office, choose **Use the litter box** from **House wishes**. Nova can poop in the box or on the mat beside it. For Epsilon, tap **Pee now** or press **Space** as the paw crosses the green stripe. Miss the stripe and he pees over the rim.

<details>
<summary>Where can I find the minigames?</summary>

### Catch Me If You Can!

At **35 shared hearts**, come in from the backyard with either cat. In the downstairs office, tap the fly in the red scarf by the sliding door. You can also walk back to the door from inside the house. The fly wears a crown after your first win.

- Tap, click or press **Space**, **W** or **↑** to flap. Keep tapping to climb. Stop to drop. Drag sideways or hold **←** and **→** or **A** and **D** to steer. On a phone, you can hold an arrow with one thumb and flap with the other.
- Watch his eyes. A butt wiggle gives you an occasional early warning. The moment his pupils go wide, he’s picked a spot. Change course! As he gets better at leading you, try doubling back. Each miss earns a star. Dodge **eight bites** to win.
- Press **P**, **Esc** or the pause button to take a break, restart or leave. **Skip** or **Enter** jumps to the result during either ending. Choose **Back to house** after a win for Epsilon’s checkmark. You can retry without losing a win from that visit.

[Practice as the fly](arcade/fly/index.html) without changing your adventure. Run `node arcade/fly/checks.cjs` from the game folder to test the flight and bite timing.

### No, the Other One!

At **30 shared hearts**, play as Epsilon and choose **House wishes → Meow for wet food** or tap the heart at the upstairs pink bowl. Choose **Open cupboard** to help Brian or Eylem pick dinner. **Maybe later** keeps the usual meal routine.

- Pick a can or pouch and tap **Deliver**. You have four turns to find the one dish Epsilon wants. Check the **Clue book** for the traits and reactions from earlier deliveries.
- **A spill costs one turn.** You keep your points but get no clue. If you have turns left, you can retry that dish or pick another. Only a refusal makes the crossing harder.
- On a phone, sidestep with the left pair of arrows and go forward or back with the right pair. Tap for one square or hold to walk. Keep holding forward and tap a side arrow to dodge. You can also tap the floor to step forward, swipe in any direction, or use the arrow keys or WASD. Follow the dotted paths to spot gaps.
- Each sniff means one shared trait. If Epsilon tries to bury dinner, no traits match. If he eats, you win. Lotus and Reserve never win, but his reaction to them can still help.
- Gold fish are optional. Each one earns 100 points, along with 100 for a clean delivery and 25 per new row. Winning earns 1,000 points plus 650 per unused turn.
- **P**, **Esc** or the pause button opens the controls and lets you restart or leave. Choose **Back to house** after winning for Epsilon’s checkmark.

You can also [practice the dinner game](arcade/supper/index.html) without changing your adventure. Run `node arcade/supper/checks.cjs` to test the puzzle and crossings.

### I Was Just Trying to Help

At **30 shared hearts**, choose Epsilon’s **House wishes → Groom Nova · Deep groom**. Epsilon goes to Nova and she settles down if she’s awake. You can also bring the cats together while Nova is napping on the plaid couch, the duvet, the guest quilt or in the yard’s sunspot. Either cat can accept the pink heart. You steer Epsilon for this visit.

- Drag anywhere on the playfield, move the mouse or use **WASD** or the **arrow keys**. Guide Epsilon to the crown, back of the neck, forehead and both cheeks. The five dots turn mint as you finish each spot.
- The little tongues count his licks. When the teeth appear, aim for the crown or the pale patch behind Nova’s right ear. A nibble stays where it starts. Even a closed eye is off limits.
- Hold the paw button, the mouse button or **Space** to delay the next lick. At full enthusiasm Epsilon squeezes in three quick licks. Watch the teeth even during a burst.
- **P**, **Escape** or the pause button lets you resume, restart or return to the house. Finish with some patience left, then choose **Back to house** for Nova’s checkmark and three shared hearts. You can play again as often as you like.

The quick mutual wash still works with **G**. You can also [practice the deep groom](arcade/groom/index.html) without changing your adventure.

### Lunch Rush

With **25 shared hearts**, choose **House wishes → Rub the bike** as either cat. When the bell rings in the garage, pick **Race for lunch**. A first rub can earn heart 25. Choose **Maybe later** to stay home and keep that heart.

Race Eylem, Brian and the other cat to Glen Park Café. Your cat pedals automatically. Steer with **←** and **→** or **A** and **D**. On a touchscreen, hold the arrow buttons.

- Follow a wheel closely to draft. Ride over the yellow arrows to accelerate.
- Hold **Shift** or **Drift** while steering. Release when the bar turns gold to get a burst of speed.
- Pick up a golden lunch bag and press **Space** or tap its icon. Espresso speeds you up. A bell slows riders just ahead. Jam leaves a sticky patch behind you.
- Dodge the cones and avoid the curb. Press **P**, **Esc** or the pause button to review the controls, restart or return to the house.

Win and choose **Back to house** for the **Window Seat** goal. Your best time stays in this browser. You can try again after any finish.

### Other encounters

With **15 hearts**, play as **Epsilon** and look for a red heart on the gray chair while Eylem cooks upstairs. Tap it or choose **House wishes → Climb the gray chair** to play **I Have Never Been Fed**. You can tap Eylem at her upstairs desk to send her to the kitchen. Give her time to get to the stove.

Pick one action at a time with a tap or the **1**, **2** and **3** keys. Each attempt has four situations. Fill all four of Eylem’s hearts for a taste of chicken and the **Make a Fuss** goal. These hearts are just for this visit. You can retry right away, pause with **P** or **Esc**, or head back to the house.

With five hearts, play as **Epsilon** and choose **House wishes → Nest in the duvet** in the main bedroom. The clock advances while Epsilon sleeps. At 3 AM, choose **Demand breakfast**. Wake Brian on the right before 4 AM by mixing meows, purrs, pounces and noisy objects. Eylem stays asleep. When she stirs, tap Brian’s side or the red throw to avoid getting knocked off the bed.

Brian gets up to open a can of soft food for Epsilon. Make enough noise and Nova joins him for a bowl of crunchy kibble.

Tap the duvet to walk, swipe a bedside object to swat it, release **Meow** on mint, or tap Brian’s paw when it turns mint. Release **Purr** before Brian tunes you out. On a keyboard, move with WASD or arrows, hold Space to meow or R to purr, use K to swat and F to pounce. P opens the pause screen and controls.

Open **House wishes** and select **Crunch kibble** in the upstairs office. Wait for your cat to notice a visitor. Either cat can discover the encounter. Race the ants once, then choose **Back to house** to pick up where you left off.

With ten hearts, play as **Nova** and choose **Claim the sofa** in the upstairs living room, or walk over and stop beside it. Choose **Investigate the squeaking** to play [Nova’s Mouse Trap](arcade/nova/index.html). Only the **Pause** button at the top pauses pinball and shows the rules.

1. Hold **Launch ball** or **Space**. Release when the pointer reaches the gold letter for a skill shot. Tap for a quick launch.
2. Tap either half of the table or use **←** and **→** or **A** and **D**. Hold a paw up to trap a returning ball. Release it, then flip early to aim up the middle or later to hit the opposite ramp.
3. Light the three paw bumpers and shoot one ramp to start **three-ball multiball**. Both ramps and bumpers keep their lights between balls. Clear both ramps and all three bumpers to open the sofa.
4. Shoot through the spinner and under the sofa. Tap **one** glowing paw as the mouse runs by. You get three passes per ball.

Nudge with the middle button or **Space** during play. Repeated nudges can tilt the table and briefly lock the paws. Launches have a short ball save. Spell **NOVA** on the top lanes to renew it. Each flip rotates the lit letters.

Revisit the same spot in the house to play again. You can also open the best-of-three version of [Epsilon vs. the Ants](arcade/index.html) or [Nova’s Mouse Trap](arcade/nova/index.html) directly.

</details>

## Music and sound

Choose **Pause → Music off** to keep the pawsteps, meows and other effects without the background music. The speaker button mutes everything. Music preferences stay in this browser. Pinball also has its own music switch.

The house theme softens for naps and meows. Outside, listen for birds and wind in the leaves. Try **Drink water** with each cat, or let Epsilon get into the seasonal display. Each surface has four different footfalls.

The family recorded Epsilon and Nova’s meows. Run `node tests/recordings.cjs` to verify the seven original stereo takes and their playback. The new effects and eight instrumental tracks were generated with OpenAI Sound, edited for timing and level, and packed under `sounds/`. Each game loads its music when needed.

## Running a local copy

Keep the root `index.html` with the `arcade/`, `physics/`, `sounds/` and `textures/` folders. Open `index.html` in a browser with WebGL 2, or serve this directory with `python3 -m http.server`. The game runs as a static site. The kitchen scene loads on an eligible climb of the gray chair. The nighttime bedroom loads during Epsilon’s duvet nap. The office race loads when the player finds the ant. Pinball loads when the player accepts Nova’s invitation. Lunch Rush loads from the garage. It includes its own local copy of Three.js and fonts.

[Game design and progression](DESIGN.md) covers the cats’ point of view, the playable encounters, and ideas for household mischief and future missions.


### Testing the deep groom

Open [the development view](arcade/groom/index.html?dev&play&zones) from a local file or a localhost server. Use **V** to toggle the contact overlay. Mint, blue and red show the current excellent, pleasant and sensitive areas. The line follows the projected stroke, yellow dots record contact and the target locks for each nibble. Try `place=couch`, `place=quilt`, `place=duvet` or `place=yard`. Add `sound=0` to start muted.

Run `node arcade/groom/checks.cjs` from the game folder for deterministic simulation tests. Edit `config` in `arcade/groom/grooming.js` to tune stroke counts, timing, patience and steering. The developer controls only activate with `dev` on a local file or loopback host.
