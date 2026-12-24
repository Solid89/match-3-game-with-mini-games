# Patchwork Lane: game plan

Status: **approved 2026-12-23.** Steps 1 and 2 (the first version) are built, in `game/`. What differs from this plan is listed at the end.
Items marked **(my call)** were not asked for or decided by the owner. Any of them can change.

## What it is

A match-3 game about Mira, a dressmaker who restores a run-down village and her own studio, one win at a time. Mini-games, outfits, collections and festivals hang off that.

It is made for one player who loves fashion, trampolines, sliding-brick puzzles with gates and keys, racing a timer, and cryptograms. It should feel warm, quick, funny and generous.

**It fails if** she needs wifi, gets stuck for days, loses her progress, or gets bored waiting.

**Not included:** ads, purchases, waiting for lives, chat, online leaderboards, app stores. **(my call)**

## Look

The owner's own paintings and asset pack are the art. Rules for anything new are in `art-style.md`.

## Mira

- The three full-length pictures in `art/original/pack/wardrobe` are the definitive Mira: deep brown skin, big loose dark curls, full bust, defined waist, wide hips.
- Every new outfit and pose keeps that figure, face and hair.
- **Starting outfits:** Teal Atelier (worn at the start), Rose Evening, Golden Market. The last two are won.
- **Accessories:** gold hoops, pearl drops, berry headband, flower clip, silk scarf, gem brooch, plum purse. One pair of earrings and one hair piece at a time.
- What she wears in the wardrobe shows everywhere her full figure appears.
- **Gowns:** the owner's two gowns are inspired by traditional Xhosa dress and are named for it: the **Umtshakazi Wedding Gown** (umtshakazi: bride) and the **Umbhaco Evening Gown** (umbhaco: the traditional Xhosa cloth and dress). Their pieces are **iqhiya** (head wrap), **intsimbi** (beads) and **induku** (carved stick). A fluent isiXhosa speaker should check these before the game is shared widely.

## Screens

| Screen | What it does |
|---|---|
| Home | The street with Mira's shop. Repairs and placed collectables show here. Big Play button. |
| World map | The path of levels through Frostfair, Orchard Hollow and Thimblewood. |
| Level | The match-3 board. |
| Fairground | The mini-games. |
| Renovate | Pick a room, pick one of three finishes, repair it. |
| Wardrobe | Outfits and accessories. |
| Collections | Collectables and achievements, with "Place in Town". |
| Goals | Daily and weekly goals and prizes. |
| Festival | The current timed event. |

## Level screen

- **Top left:** a large portrait of Mira. On timed levels, a timer ring drains around her: green, gold, then red for the last 10 seconds. The fox takes her place on some levels.
- **Top middle:** the level plaque, with the goals below it.
- **Top right:** moves left. On timed levels, seconds left.
- **Between the goals and the board:** three stars, each with what it asks for. One goes dark when it can no longer be won.
- **Bottom:** the four items, with how many she has.
- The level number shows on the plaque, as in the owner's Level 24 picture. **(my call: it was undecided)**

## Board rules

- Swap two neighbors to match 3 or more. The board is 7 by 7, as painted; some levels cut shapes out of it.
- Five pieces: pink flower, amber button, teal spool, blue drop, purple bow.
- A swap that makes no match slides back and costs nothing.
- If no move is possible, the board reshuffles for free.

| Match | Makes | Effect |
|---|---|---|
| 4 in a row | Golden needle | Clears a row or column |
| L or T of 5 | Pincushion | Blasts 3 by 3 |
| 5 in a row | Quilt star | Clears one color |

Swapping two of these together combines them:

- **Needle + needle:** clears a cross.
- **Pincushion + pincushion:** blasts 5 by 5.
- **Needle + pincushion:** clears three rows and three columns.
- **Star + needle or pincushion:** turns one color into that special, then sets them all off.
- **Star + star:** clears the board.

### Obstacles

| Obstacle | How it clears |
|---|---|
| Hedge (2 by 2) | Match beside it 4 times. A prize, a chest or an animal is hiding inside. |
| Hydrangea | Match beside it to collect it. A piece can trade places with one if that makes a match. |
| Chest: bronze, silver, gold | Match beside it 1, 2 or 3 times to open it. |

### Animal rescues

- **Lamb Rescue:** clear the hedges to open a path. When a lamb's path reaches the gate, it trots home.
- **Cow Rescue:** match beside each cow's hedge to free it. When all the cows are free, the hot air balloon carries them off and clears the columns it lifts from.

### The four items

1. **Color Prism:** clears every piece of one color.
2. **Seam Ripper:** removes one obstacle completely.
3. **Powder Puff:** blasts a 5 by 5 area.
4. **Tailor's Swap:** turns every piece of one color into another.

She starts with 3 of each. More come from goals, chests and festivals. Items never cost a move.

### Fairness

- A simulated player plays every level thousands of times before it ships. Target: 60 to 85% wins on normal levels, about 45% on hard ones. **(my call)**
- After 3 losses in a row on a level, she is offered 5 extra moves or 15 extra seconds. After 5, a free item.
- Losing costs nothing except the win streak.
- When the goals are done, every special on the board goes off, then each leftover move plays the best match there is (on timed levels, one for every 4 seconds left, up to 12). It is only for show, and a tap skips it. A tap skips to the end.
- About one level in four is timed.

## Boss: the moths

Every 10th level.

- Moths march around the edge of the board toward Mira's wardrobe, each with a health number.
- Each matched piece does 10 damage to the front moth. Matches of 4 or more do double.
- Pincushions hit a group of moths. Quilt stars hit all of them.
- The Moth Queen comes last and throws webs over pieces. Match beside a web to clear it.
- A 90 second timer ring and no move limit.
- Prize: a new outfit or accessory. If a moth reaches the wardrobe the level ends, but no clothes are ever lost.

## Renovating

- Each win earns 1 to 3 stars: one for winning, one for using no items, one for finishing with a few moves (or seconds) left. No points, except in the Clock Tower. Stars buy repairs. Coins buy extra decorations.
- Eight places: sewing studio, entry, sitting room, kitchen, bedroom, dressing room, front yard, back garden.
- Each goes from broken, to fixed, to decorated.
- Every repair offers three finishes, and she can switch later for free.

## Fairground

Ten attractions. The rules are my reading of each name and icon, so correct any that differ. **(my call)**

| Attraction | How it plays |
|---|---|
| **Garden Paths** | Slide blocks out through gates of their color. Some carry keys that unlock others. This is the brick-and-gate puzzle. |
| **Clock Tower** | 60 seconds of nonstop matching. Specials add 1, 2 or 3 seconds, and 45 cleared pieces give 8 seconds of double points. Or 25 moves with no clock. |
| **Pattern Spin** | Turn the rings until the quilt pattern lines up. |
| **Ribbon Run** | Jump and duck along a ribbon course. |
| **Market Sort** | Sort goods into the right crates before the stall fills. |
| **Pond Catch** | Drop the hook at the right moment. |
| **Runway Recall** | Remember an outfit, then rebuild it. |
| **Lantern Echo** | Repeat the lantern sequence as it grows. |
| **Pastry Balance** | Balance the scale with the right weights. |
| **Sheep Roundup** | Draw paths that lead the sheep into the pen. |

Two more get their own places:

- **Secret Letters**: cryptograms. 24 messages where each number stands for a letter. Wrong guesses and hints cost stars, never the puzzle.

Timed games also have an untimed choice.

## Goals, collections and festivals

These run from the phone's date, so they work offline.

- **Daily:** three small goals. Missing a day never resets anything.
- **Weekly:** finish 15 of the week's 21 goals for a prize for the town, such as the gazebo, with small gifts at 5 and 10. The first week asks for less if it starts late.
- **Festivals:** weekend and seasonal events, starting with the Lantern Festival. Four steps, ending in a decoration.
- **Achievements:** about 40, each giving something to wear or place.
- **Collections:** sets such as Fashion Heritage: golden fox, thread banner, flower lamb, hydrangea cloche, golden scissors, pincushion. Each can be placed in town.

## Phone behavior

- Added to the Home Screen from a web address on iPhone or Android. Opens full screen, upright.
- After the first full load, everything works with no internet.
- New versions download quietly when connected and switch over the next time it opens, never in the middle of a level.
- Progress saves after every win, purchase and change of clothes. Two copies are kept in case one is damaged, and old saves carry into every new version.
- **Phones can clear web app storage**, for example if the icon is deleted. A "Back up" button makes a file she can restore from.
- First download under 25 MB. Smooth on a phone about five years old. **(my call)**
- Sound, music and vibration each switch off. iPhone web apps may not support vibration.
- Pieces differ in shape as well as color. Reduced motion is respected.

## Order of work

1. **One playable level:** Level 24's board with real matching, specials, the four items, goals, moves and stars. Opens on a phone.
2. **First version:** 30 levels, lamb and cow rescues, 3 moth bosses, the studio repair, wardrobe, Garden Paths, saving, offline play, Home Screen icon.
3. **Reasons to return:** daily and weekly goals, collections, achievements, Lantern Festival.
4. **More play:** Secret Letters, Clock Tower, then the other attractions.
5. **More world:** the other seven rooms and yards, more levels, outfits and hairstyles.

## Art still needed

| For step | Pictures |
|---|---|
| 1 | Golden needle, pincushion, quilt star. Level background without words. |
| 2 | Moth, Moth Queen, web. Home and map backgrounds without words or buttons. Garden Paths blocks, gates and keys. Mira's portrait cheering, worried and surprised, with the definitive face and figure. |
| 3 to 5 | Broken versions of the other seven rooms. Trampoline and letter art. More outfits. |

Simple objects can be made here as stand-ins, so no step waits for art.

## How it is built

- A web app drawn on a canvas, with no server. **(my call)**
- Match rules are kept separate from the drawing, so they can be tested and the simulated player can use them.
- Levels are data files, so adding one needs no new code.
- Hosted free on GitHub Pages from this repository. Anyone with the address could open it. **(my call)**
- Animation timing, sound, level layouts and prices are left to the builder.

## Moving characters

Characters are the owner's paintings, bent live by `game/js/puppet.js`: one picture on a fine net, pulled by joints. Mira breathes, blinks, turns to the touch and has one motion per expression; the moth soldier flaps and marches. `game/alive.html` is the test stage. If a device can't run it, the still picture stays. Blender is kept for things that need real depth and never for Mira.

Raised hands have their own layer (`*-hand.webp` masks), so waving and cheering never pull her hair.

Accessories are fitted to every look by `art/lane/wear.py`: it finds her face and hands in each picture, places the accessory, hides the parts that belong behind her neck, chin, hair or collar, and adds a soft shadow. A new outfit in the usual pose needs one line there. The two gowns have two pictures each, dressed up and plain; on the plain one every piece goes on separately (`art/lane/dress.py`).

Mira does not move her mouth when she speaks (owner's choice); her words appear in the speech bubble beside her.

## The first version, as built

- **Levels:** `game/js/levels.js`. Moves, seconds, what the third star asks for (`spare`) and moth health come from `game/test/tune.mjs`, which plays every level hundreds of times and writes `tuned.js`. Casual player wins without items: about 76 to 99% on normal levels, 55 to 61% on the two hard ones (19 and 29).
- **Timed levels** assume one swap every 3.3 seconds. That is a guess until real people play.
- **Bosses:** the moths hurry so that the front one reaches the wardrobe exactly when the clock runs out.
- **Garden Paths:** 24 gardens (from 13 on, some blocks move only one way) found by `game/test/make-paths.mjs`; each is kept only if the solver finishes it.
- **Studio:** seven repairs, 32 stars, three finishes each, switchable for free.
- **Prizes:** `game/js/rewards-list.js`: something to wear every third level, an outfit every sixth. The other 18 pieces come from achievements. Items also come from chests, hedges, first 3-star wins and gardens.
- **Reasons to return, as built:** three daily goals (finished ones are collected for her if she forgets), a weekly prize for 15 goals with gifts at 5 and 10, goals that grow after levels 10 and 20, 15 treasures in 3 collections with 15 places on the map, 41 achievements (most give items, six give a treasure), and a Lantern Festival of 4 nights every Friday to Sunday and from December 20 to January 3. Two sets of nights take turns.
- **Lessons:** 16 small practice boards. Mira explains, a finger shows the move, and she makes it herself. Each comes just before the first level that needs it. Items join one at a time: Seam Ripper at level 5, Powder Puff 6, Color Prism 8, Tailor's Swap 9. A special piece made by chance before its lesson is pointed out on the spot. "How to play" in Settings and on the pause card lists everything met so far, to read or practice again.
- **Mira in a level:** she is painted down past her hips and stands behind the score bar and the board, so her picture never ends in mid-air.
- **Hair:** every outfit has curls, head wrap, curly puff and box braids. The gowns have the low bun, loose curls, curly puff and box braids; the Iqhiya goes with the low bun.
- **Fairground:** Garden Paths, Secret Letters and Clock Tower open from Games on the home screen. Each new star gives a gift, and so does the first timed round of the day. Three prizes for the town: Letter Chest, Little Trampoline, Bell Sheep.
- **Studio:** every repair starts closed. Tapping one opens its three looks.
- **Garden Paths:** a held block follows the finger any way, diagonals and corners included, and slides along whatever is in the way.
- **Garden Paths:** a block that reaches its own gate is taken from the finger and pulled through; its gate glows while the block is held.
- **Not in yet:** coins, music, levels hosted by the fox.
- **Trying it out:** in Settings, hold the version line for 3 seconds to unlock everything.
- **Releasing:** run `node --test game/test/rules.test.mjs`, then `node game/tools/pack.mjs`, then push. Phones fetch the new copy in the background and use it the next time the game opens.

## A thousand levels

- **Where they come from:** levels 1 to 20 and 30 are written by hand in `game/js/levels.js`. Levels 21 to 1000 are made by `game/test/make-levels.mjs`, which keeps a level only when a pretend player can finish it, and sets its moves, time, moth health and what the third star asks for. They are saved in `game/js/levels-more.js`. `MISSING=1` fills gaps, `REPEATS=1` remakes neighbors with the same shape.
- **Areas:** `game/js/areas.js` has 100 areas of ten levels, in 16 painted places, each with its own backdrop, board colors and map picture (`art/lane/place_art.py`).
- **Boards:** 7, 8 or 9 wide, 44 shapes (`game/test/shapes.mjs`).
- **New things:** 21 quilt squares, 31 keys and locked covers, 51 hidden foxes, 81 sewing orders, 121 ribbons, 161 yarn, 211 growing webs, 261 ticking clocks, 321 upside down, 391 two-sided pieces, 461 fluttering moths, 541 stitched-down pieces, 631 sideways, 731 changing wind. Each has a practice board.
- **Rhythm in an area:** an easy start, timed and mixed levels, a big gathering or fireworks level, two hard ones, and a boss every 20 levels. The Queen comes back every 100.
- **Specials:** a new special that lands beside another sets both off.
- **Wardrobe:** everything to wear comes from levels only, in an order where it can always be worn at once (`rewards-list.js`, tested). Achievements give items and treasures.
- **Numbers above 9000:** 9001 to 9008 festival nights, 9101 and 9102 the Clock Tower.
- **Third star:** `spare` is the number of moves or seconds left in two of three wins by the pretend player. `SPARE=1 node game/test/make-levels.mjs` works it out again for every level. Extra moves from the fox give up this star.
