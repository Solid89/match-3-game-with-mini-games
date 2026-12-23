# Match-3 game: design

Status: draft for approval. Nothing here is built except the art samples.
Items marked **(my call)** were not asked for or decided by you. Change any of them.

## Who it's for

One player who loves fashion, trampolines, sliding-brick puzzles with gates and keys, racing a timer, and cryptograms.

It should feel made for her: quick, glossy, funny and generous.

**It fails if** she needs wifi, gets stuck for days, loses her progress, gets bored waiting, or the avatar doesn't feel like her.

**Not included:** ads, purchases, waiting for lives, chat, online leaderboards, app stores. **(my call)**

## How the art gets made

| Way | Good | Bad |
|---|---|---|
| **A. 3D models rendered to pictures (you picked this)** | Closest to your screenshots, smooth on phones | Each new outfit takes extra work |
| B. Live 3D | Can spin the avatar and rooms | Plainer look, more battery |
| C. Drawn 2D | Fastest | Loses the glossy look |

## The avatar

- A Black woman, by default. Rich brown skin, brown eyes, natural features, never exaggerated. Lighting is set for her skin tone first.
- Skin shade, eyes and lip color can be changed.
- **Starter hair:** long box braids with gold cuffs, natural curls, high puff with a gold band.
- **Later hair (my call):** locs, cornrows, twists, a silk press, head wraps, more colors.
- **Starter clothes:** winter coat and beret, gold party dress, pink puffer with jeans.
- In the first version, outfits come as full looks and hair is chosen separately. Tops, bottoms, shoes and accessories mix and match from stage 4. **(my call: it keeps the first version reachable)**
- She appears above the board, on the map and in the house, wearing whatever was chosen. She smiles, cheers and worries as the level goes.

## The game screen

- **Center top:** the avatar in a large round frame. On timed levels the timer is a ring that drains around her: green, then gold, then red for the last 10 seconds.
- **Left:** score bar with three stars that light as they're passed.
- **Right:** moves left. On timed levels this space shows the seconds.
- **Under her:** the goals.
- **Bottom:** the four items.
- The level number shows on the start card and pause screen only.

## Board rules

- Swap two neighbors to match 3 or more. Default board is 8 wide by 9 tall; levels can have other shapes. **(my call)**
- Five pieces: ruby heart, gold button, pine tree, blue mitten, purple gem.
- A swap that makes no match slides back and costs nothing.
- If no move is possible, the board reshuffles for free.

| Match | Makes | Effect |
|---|---|---|
| 4 in a row | Thread spool | Clears a row or column |
| L or T of 5 | Glitter bauble | Blasts 3×3 |
| 5 in a row | Rainbow yarn | Clears one color |

Swapping two of these together combines them: spool + spool clears a cross, bauble + bauble blasts 5×5, spool + bauble clears three rows and three columns, yarn + either turns one color into that special, yarn + yarn clears the board.

### Obstacles

| Obstacle | How it clears |
|---|---|
| Ice | Covers a piece. Match that piece to break it. |
| Crate | Match beside it, 1 to 3 hits. |
| Hedge (2×2) | Match beside it 4 times. Something with eyes is hiding in it: a coin bunny, a bonus piece, or a cow. |
| Cow stall (1×2) | Match beside it twice to open the gate. When every stall is open, the UFO flies in and beams the cows to safety, clearing the columns they leave from. |

This cow rescue is our own version. How the other game's version works is still a guess.

### The four items

1. **Color Spool:** pick a piece; every piece of that color is cleared.
2. **Seam Ripper:** removes one obstacle completely.
3. **Glitter Bomb:** blasts a 5×5 area.
4. **Wardrobe Swap:** turns every piece of one color into another.

She starts with 3 of each. More come from goals, chests and events. Items never cost a move.

### Fairness

- Every level is played thousands of times by a simulated player before it ships. The target is a 60 to 85% win rate for normal levels and about 45% for hard ones. **(my call)**
- After 3 losses in a row on one level she is offered 5 extra moves, or 15 extra seconds. After 5 losses, a free item.
- Losing costs nothing except the win streak. Leftover moves turn into spools and explode for bonus points.
- About one level in four is timed, because she likes the rush.

## Boss level: the moths

Every 10th level.

- Moths march around the edge of the board toward her wardrobe, each with a health number.
- Each piece matched does 10 damage to the front moth. Matches of 4 or more do double.
- Baubles hit a group of moths. Yarn hits all of them.
- The Moth Queen comes last. She throws webs that cover pieces until matched beside.
- A 90 second timer ring, no move limit.
- Prize: an exclusive outfit. If a moth reaches the wardrobe the level ends, but no clothes are ever lost.

## Rebuilding

- Each win earns 1 to 3 stars, by score. Stars buy repairs, and coins buy extra decorations.
- The first place is her house: roof, siding, windows, door, porch, bay window, garden, fence, trampoline, lights.
- Every repair offers three styles, and she can switch later for free.
- After the outside come the rooms: closet, living room, kitchen, bedroom.
- The village then opens up: boutique, bakery, farm, ice rink, theater.
- Achievements and collectables are placed on the map as decorations.

## Goals and events

All of these run from the phone's date, so they work offline.

- **Daily:** three small goals and a chest. Missing a day never resets anything.
- **Weekly:** seven goals and a clothing prize.
- **Timed events:** weekend runs such as "Moth Season" or "Fashion Week", and holidays through the year.
- **Achievements:** about 40, each giving something to see on the map or wear.
- **Collections:** sets of patterns, charms and postcards.

## Mini-games

1. **Brick gates** (first version, 15 puzzles): slide bricks out through gates of their color. Some carry keys that unlock others. Timed, with an untimed choice.
2. **Cryptograms:** decode a hidden quote letter by letter, with hints.
3. **Trampoline:** timed bounces, flips and combos.
4. Merge and pinball later.

## Phone behavior

- Added to the Home Screen from a web address on iPhone or Android. Opens full screen in portrait.
- After the first full load, everything works with no internet.
- New versions download quietly when connected and switch over the next time it opens, never in the middle of a level.
- Progress saves after every win, purchase and change of clothes. Two copies are kept in case one is damaged, and old saves are carried into every new version.
- **Phones can clear web app storage**, for example if the icon is deleted. So there is a "Back up" button that makes a file or code she can restore from.
- First download under 25 MB. Smooth on a phone about five years old. **(my call)**
- Sound, music and vibration each switch off. Pieces differ in shape as well as color. Reduced motion is respected. iPhone web apps may not support vibration.

## Order of work

1. **First version:** board, 30 levels with 3 boss fights, four items, her house exterior, three hairstyles and outfits, brick gates, saving, offline play
2. Daily and weekly goals, events, achievements, collections
3. Cryptograms and trampoline
4. Rooms, village, more levels, mix-and-match wardrobe

## Left to the builder

Animation timing, sound design, exact level layouts, coin prices, and how files are organized. The game will be a web app drawn on a canvas, with the match rules kept separate from the drawing so that levels can be tested by the simulated player. **(my call)**

## Still needed from you

- Which skin shade and hair are closest to her
- Where it will be hosted. A free GitHub Pages site works, but GitHub isn't connected here yet.
- A name for the game
