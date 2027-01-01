# EERI — versions

## v25.9 — FILL IT UP

- **2-3 has a pool of its own.** 2-1 has the one that is pumped empty; this one is dry. The fish are in the truck's glass tank: three pulls and the water goes in, the fish fly out after it, and a big swim ring comes up. It stays under his feet all the way across, and back.
- Falling in while it is dry costs nothing: there is a step and a bath ladder on the near side.

## v25.8 — A TRAMPOLINE IN THE POOL

- **The floating Toko face is gone** from the game and from the pad on a phone. The words at the foot of the title stay.
- **A trampoline at the bottom of an emptied pool.** It pops up when the last of the water has gone: run onto it and it throws him out on the far side.

## v25.7 — BACK TO THE LADDER

- **He ran past a ladder and stands before a wall:** after nine seconds the orange arrow shows the ladder, or points back to it when it is out of the picture. The robot that plays like a six-year-old stood there in 1-3.
- **No board over the pump's water, or the ducks' bath.** In 25.6 three falls laid one there, and the machine was not needed any more. His longer jump after two falls does not work over the pump's water either.
- **An emptied pool is empty.** He used to walk across the top of it on nothing. Now it has a tiled bottom with a step at either end: down into it, along, and up again.

## v25.6 — HELP YOU CAN SEE

- **The big goal card is gone**, and so is the sign over the place. The small picture in the corner stays, with its dots, and there is a cheer when it is done.
- **An arrow, only when he has to go back:** if he runs past the goal, a small red arrow shows beside its picture.
- **The third time the same hole has him, a cardboard board comes down over it** and stays. At a bridge he is meant to build, only after the sixth. Found with a robot that plays like a six-year-old: a few holes took him six to ten times.
- **Stuck at a machine's job?** An orange arrow shows which machine. If it is out of the picture, the arrow points back to it.
- **1-3 is a late afternoon now**, not a pink sunset. The sky stays blue.
- **The end of a world** no longer says "you built the barn" when no parts have been found.
- **The title says whose it is:** "A part of Project Leave by Toko Midori Games", small, along the bottom.
- Test: `test/helping.cjs`.

## v25.5 — NEW PICTURES, TREE TRUNKS, THE WAY HOME

- **Twenty-four more pictures in the hidden rooms** (js/secret-parts.js): three pairs to a world, and another pair at every visit. World 1 had only ever shown
  the digger and the house, whichever of its three doors he took.
- **A wagon of tree trunks on the train**, on every trip: it was there only when he left the forest.
- **HOME is on the title screen**, in green, and second in the menu. Nobody had found it.

## v25.4 — NOTHING IN FRONT OF THE LENS

- **The big soft shapes at the bottom of the picture are gone**, in every world (the owner: "No foreground assets. They don't work"). The code for them too.
- Rain, snow and leaves fall behind him.

## v25.3 — HOME

- **A place of his own** (`js/home-parts.js`, `js/home-events.js`), from a green button on the map. It starts in the farmhouse with grandma.
- **Six plots, one for each world**: what he built there, a room for every golden bolt and a roof for nine; the three who live there once he has done what
  there was to do in their level, and a puppy or two. Where somebody is missing there is a picture of what to do about it.
- **They are glad to see him**: a hop and a word as he comes by, a trick when he stops beside them, and the nearest one fetches the ball.
- **The prize machine and a clothes line**: a jump under a costume puts it on, the bare hanger takes it off. What he wins hangs there at once.
- The flag takes him back to the level he came from. Nothing in there is counted and nothing can go wrong.

## v25.2 — EVERY PLACE MORE ITSELF

- **An hour or a weather for one level of each world** (`js/stage.js`, `js/weather.js`): a paper shower over the pipes in 2-2, the sun going down on the
  farm in 3-3 and behind the cranes in 6-3, an autumn wood in 4-3, snow on the last night in 5-3. The other levels stay as they were.
- **In front of the lens stands what belongs there**: tyres, barriers and girders in the yard, a spade and a pile of bricks on the building site, a big
  pipe in the pipe world, barriers at night. The grass stays where grass grows.

## v25.1 — ONE THING TO DO

"Actions need clear goals" (owner, 2027-01-01). Every level has always had one big thing in it; now it says so.

- **A picture as he sets off** (`js/goals.js`): build the house, ride the whale, take the piglets home. Eighteen of them, drawn for somebody
  who cannot read yet, with a few words in all three languages underneath.
- **The same picture** stays small in the corner with a dot for every part, hangs over the very place when he gets near, and is on the card between two levels.
- **A fuss when it is done**: a gold card, paper, and it is kept in the save. A level still ends at its flag, done or not, and nothing is said about what was left.

## v25.0 — ROOM TO BREATHE, AND EVERYBODY HAS A HOME

After a day of playing (owner, 2027-01-01): "maybe too many things going on, less is more"; foreground "closer to the
screen, or simple items really close"; "ending flag is a bit out of the current style"; "I had a dog run after me and I was
looking for a dog house that never came"; "when things can be interacted with, some indicators help"; "most clouds look too similar".

- **Fewer things.** Thirty-odd box piles that stood beside something else are gone, one thing on the path keeps eight tiles from
  the next (`tidy`, reason `room`), and the near street leaves gaps up to 17 tiles empty. `DEAD_AIR` is 24, it was 15.
- **Foreground.** The little scenes on hills and the puppets on sticks are gone. One big soft shape at a time goes by right in front of the
  lens, 1.85 times as fast as he does, never as high as his boots in the middle (`frontRow` in `js/front.js`).
- **The flag** is a striped pole with a felt pennant and a sewn star that runs up as he goes by; the third level of a world has two poles
  with a banner between. The checkpoint is its little sister. No GLB behind any of them any more.
- **Homes** (`js/homes.js`): the dog, the goat and the hen on the skateboard each have a house further along, and live there once they
  have been brought. Whoever follows him (piglets and the herd too) shows a card with a picture of home, and an arrow bobs over it. The cow waits nearer the barn.
- **Pointers** (`js/hints.js`): one white arrow over the next thing he can get on, into or push, until he has been there.
- **Clouds**: eight cut-paper shapes, never two alike side by side; the photographed cotton is gone from the day sky.

## v24.9 — down the hill on the seat of his trousers

- **He slides.** Press down on a hill and he sits, and off he goes, quicker than he can run. Whoever is in the way is bowled over, a jump takes the speed along, and he hops a hole by himself. It ends by itself on the flat, or when he is told the other way. Ade does it too. `test/slide.cjs`.
- **What hangs from the top hangs behind the set now.** In front of him it looked like something to reach, and it was pulled away when he tried. The lamps, the swing, the ladder, the hanging girder and the porthole are gone. The sun, the rainbow, the clouds, the flags and the leaves stay.
- **The puddle in 2-1 is a puddle**: flat on the ground, with rings on it. It was a strip of waves.
- **The girders the crane lays do not flicker** along their edges: two sheets of paint lay in the same place.
- **A frog caught in the air comes down.** It used to stop up there, as it was.
- The crab in 2-1 sits in the tub. It used to hang over it on a jet of water.
- **The star steps that take turns** (2-2, 5-1 and the like) stay about twice as long, breathe three times before they go, and leave a pale ring that fills up until they are back. The ones that fall away wait longer too.
- The other side of the set has a little of each thing's own colour.
- The first hanger on the costume rack is empty: tap it and he has nothing on. What he wears has a cross on it.

## v24.8 — the old sounds are back

- **The sounds from before the band are back, at their old level.** The recordings were made to sit beside the music, and without it they were too loud. A typical sound is less than half as loud to the ear as in v24.7. The recordings stay in the box, and one word in `js/audio.js` brings them back.
- The engine is the old hum again, but only while he is in a machine.
- Kept from v24.6: a pile of boxes coming down does not add up to a wall of noise, and a landing sounds like how far he fell.
- The gong is quieter than it ever was: it was the one old sound as loud as a recording.
- `test/sound.cjs resting` measures every sound as it leaves the game.

## v24.7 — a walk through all eighteen

Every level looked at in pictures from start to finish, and what still looked unfinished put right:

- The mud the pigs (3-3) and the ducks (2-1) sit in is a hole full of mud, in layers. It was a flat brown box.
- The sea ends inside its own edge in 2-1, 2-2 and 2-3. A square corner of it stuck out underneath.
- The giant tree's cut walls are wood, with bark at the edges and grain up the middle.

## v24.6 — feel and sound

- **Every sound is about as loud as the next.** A few (the big thunk, a new friend, clapping, the cock crow and the horn) were two or three times as loud as the rest, and footsteps were almost gone.
- **When a lot falls at once it does not get loud.** Two of the same sound in the same moment are one, and the ones right after it are quieter.
- **A landing sounds like how far he fell**, from a small tap to a proper thump.
- Three sounds that were asked for but had never been made (a wooden knock, a tap on something solid, a chime) are there now.

## v24.5 — smoother running

- **Only what is near the picture is got ready for it** (`js/near.js`). A level is about four thousand parts and he sees a few hundred, but all of them were worked out again for every frame. In 2-3 the list is an eighth of what it was. The picture is the same to the pixel, and `test/near.cjs` draws the same moment both ways, all through a level, to prove it.
- The button prompts no longer make the page lay itself out on every frame.
- In the yard, the concrete mixer (6-1) and the crane truck (6-2) have a picture sign like the other machines: their silo and their gap are just out of sight from the cab.
- At the harvester (3-2) the pointer shows the first of the corn, not the middle of the field.

## v24.4 — clearer at a glance

- The pipes at the back of World 2 and the scaffolding at the back of the yard are paler and hazier, so what he plays on stands out in front of them. The hard white disc that drifted through World 2 is soft steam now.
- The heaps he digs (1-1, 5-1) are made of the ground's own layered card with grass on top, in the colours of their own world, and each bite leaves a fresh cut. In 5-1 it was a daytime orange block in the middle of the night.
- The picture signs beside the machines are photographed again from the game as it looks now, and the tulip machine in 4-2 has its own picture: it was showing the cherry trees.
- In the dark of 5-2 the glowing tape goes up and over the hills with him. It ran straight across the front of them.
- Hills that end in a wall show a proper cut edge (1-3, 2-3), and the grey stone patch by the windmill hill in 3-3 is gone.
- `test/readable.cjs` looks at the farm and the yard as well.

## v24.3 — Nothing left looking half made

- **No drawn faces on the trucks.** Every cab had two dots and a smile on its windscreen. It is glass now, with a shine across it and a wiper.
- **Cliffs are made of earth.** A tall one was bare cardboard with a strip of tape in every world but the forest. They are all cut card, layer on layer. A low step is still a box.
- **The roller has cans to press.** The grey block of tin is a stack of big coloured cans, and a pressed row stays on top as flat lids.
- **The station has its sign:** the number of the world he gets off at.
- **On an upright phone** "GOLDEN BOLT!" and the others are on a card that fits, and the hills at the front are round all the way down.
- The grass goes on under anything that can be dug away.

## v24.2 — A hidden room behind every world

- **Three stars open a door.** Whoever has all three star runs of a world finds a paper door at the top of the steps. Behind it is that world's hidden room.
- **Two great pale pictures to colour in.** He weighs next to nothing in there, and whatever he floats past gets its colour back, with a note going up the scale. The last few tiles wave to him. When a picture is whole it dances, and pays thirty bolts.
- **Twelve pictures.** Digger and house, duck and boat, pig and tractor, mushroom and owl, rocket and moon, dumper and crane.
- **Nothing can go wrong in there.** The flag at the end brings him back to the very spot he left.
- **On the map** every world has its door, with the stars it still wants. Once open, he can walk in from there.
- Tests: `test/secret.cjs`, where all twelve are coloured in by a boy who jumps for them.

## v24.1 — A star run in every level

- **For whoever wants something hard.** In the second quiet place of every level lies a big blue button with a star on it. Jump on it, and six steps fold out over his head for a little while. At the end of them is the level's star.
- **Nobody has to.** The road is as easy as it was. Whoever falls off lands on the grass, and may try again as often as he likes.
- **Eighteen, and no two the same.** Planks at the building site, swim rings in the pipes, pies on the farm, leaves in the woods, clouds at night, tyres in the yard. They stay put, fall away under him, go up and down, go to and fro, take turns, or go round.
- **The star stays his.** Ten bolts for the purse the first time, and a blue star beside the level on the map. After that it is a pale one, worth two.
- Ade can stamp on the button, ride the steps and take the star.
- Tests: `test/stars.cjs`, where a boy who can jump climbs all eighteen.

## v24.0 — Nothing in the game comes back unchanged

- The last of them: the woods, the night, the farm and the yard. The first of each stays as he knows it; after it somebody else does it, and he can do the same things with them.
  - **3-2, sunflowers** for the wheat, **a giant pumpkin** on the seesaw, and **a gumball machine** that fills a pit of balls to jump in. **3-3, an ostrich** instead of the horse, **a nest with two chicks** instead of the tyre, **a honey pot** under a beehive instead of the well, and **two cheeses** that roll into the hole.
  - **4-2, garden scissors** and three tulips for the felling machine, **a caterpillar** to ride, **a frog** to be thrown by. **4-3, a mole**, mallets, blossom with butterflies in it, toadstools that tip in a row, and **an acorn** down into a heap of leaves instead of the log ride.
  - **5-2, a big wheel** where the clock stood. **5-3, hotel bells** for the plungers, **an ice cream cart**, **presents** that let off hearts, stars and butterflies, and **a flying bed** with sheep to count instead of the moon.
  - **6-2, stones instead of concrete:** a tub on the truck, a bunker to fill it, and they jump when he runs over them.
- Tests: `test/woodkinds.cjs`, `test/laterkinds.cjs`. Unchanged repeats left: **none** (they were 22), and `test/repeats.mjs` keeps it so.
- `test/toy.cjs`: after a controller drops out it waits until he has stopped, however slow the machine is, and then he must stay where he is.

## v23.9 — Nothing twice in World 1 or the Pipes

- The first of each stays as he knows it. In the levels after it somebody else does it, and he can do the same things with them:
  - **1-2, a rolling pin** for the roller, with a cook's hat on the roof: three passes over a heap of dough, and out jump biscuits. **1-3, a tyre** instead of the runaway cable drum: it hops, high enough to run under.
  - **2-1, a pool of foam** at the second puddle. **2-3, a pool of paint:** he comes out blue, and leaves footprints until they dry.
  - **2-3, two jellyfish** instead of the bubbles: he sits in the bell and up they go. **An elephant** instead of the sprinkler: it squirts, and pinwheels come up. **Three buckets** instead of the water wheel: each tips into the next.
  - **2-2, a bath duck** on the second wave, with five small ones after it. **2-3, a bathtub** on a pink wave of bubble bath. **2-3, a yellow submarine** instead of the whale: she blows him up out of her hatch.
  - **2-2, a glass pipe:** he can be seen going through it. **2-3, a snake:** the lump that goes along it is him.
  - **3-3, a bubble cannon** instead of the washer, and under the mud there are pigs.
- Tests: `test/bathkinds.cjs`. Unchanged repeats left: 22 (they were 32).

## v23.8 — No hens, sheep, hay, dog or tower block twice

- **3-1** and **6-1** keep the ones he knows. In the levels after them somebody else does it, and he can do the same things with them:
  - **3-2, ducks** instead of hens: he comes, and they all fly up, once round and down again. **3-3, chicks:** they roll up into balls of fluff and roll away.
  - **3-2, a cow** to bounce on, and her bell rings. **3-3, a big pig** asleep in a nightcap: its bubble bursts, and it sleeps on.
  - **3-2, a jack-in-the-box** in the cellar instead of the hay: a rooster on a spring, further out every time. **3-3, three pillows** full of feathers.
  - **3-2, a goat** that comes along and heads his ball back up in the air. **3-3, a hen on a skateboard** who fetches it.
  - **6-2, a chimney**, still smoking, instead of the tower block: it topples a ring at a time. **6-3, a bouncy castle:** he jumps the plug out, and it sighs and lies down.
- Tests: `test/farmkinds.cjs`. Unchanged repeats left: 32 (they were 42).

## v23.7 — No loader, light truck, lantern or string of bulbs twice

- **5-1** has the first of each, and keeps it. In **5-2**, **5-3** and **3-1** they come back as something else, and play the way he knows:
  - **5-2, fallen stars** for the loader: every scoop throws ten back up, and together they make one big star in the sky.
  - **3-1, pumpkins** for the farm's loader: out they roll, every bounce is a drum, and they come to rest in a row.
  - **5-2, a jar of fireflies** instead of the lamp. They fly where it points, the mushrooms in the hole open up into tables, and some of the fireflies stay with them.
  - **5-3, a star projector:** a tortoise, a cat and a giraffe drawn in stars. Shine on one, and its lines appear and a cloud to stand on.
  - **5-2, umbrellas** instead of the singing lanterns: each opens under him when he lands on it. **5-3, brass bells:** they swing and ring.
  - **5-2, neon signs** instead of bulbs: a moon, a cup, a fish, a house and more. **5-3, paper lanterns** with a candle in, which let go and rise.
- Tests: `test/nightkinds.cjs`. Unchanged repeats left: 42 (they were 50).

## v23.6 — No digger, wrecking ball or pump twice

- **The digger, the wrecking ball and the pump** came back in the second halves of the levels and did the same job again. The first of each (**1-1**, **1-3**, **2-1**) is the one he knows. Everywhere else it is the same drive and the same ▼, and another machine:
  - **2-1, a magnet:** the way is blocked by a heap of scrap. Every go more of it hangs on the magnet, and at the end it all drops with a clatter.
  - **4-1, a leaf blower:** a heap of autumn leaves, gone in three gusts, and what was lost in it lies there.
  - **2-3, a rubber duck** on the chain instead of the ball. It squeaks, and the bathroom wall comes down in tiles and soap bubbles.
  - **6-3, bowling:** ten pins stand in the way. The first swing takes some, and with the second the ball comes off the chain and rolls through the rest.
  - **2-3, a fish tank:** the fish in the pond move into the glass tank on the back, one after another.
  - **3-2, an ice cream maker:** it drinks a pond of milk, and an ice cream grows on the roof. The cherry is last.
- The board in front of such a job shows that job. It used to show the picture of the first one.
- In the forest, strips of ground no longer hang in the air when the heap under them has been dug away.
- The digger in the second half of 4-1 works even if he left trees standing in the first half, and no machine goes on scooping when there is nothing left.
- A parked crane swings a little by itself. Getting in halfway through that no longer counts as a hit on the wall.
- Tests: `test/workkinds.cjs`. Unchanged repeats left: 50 (they were 56).

## v23.5 — No cherry picker twice

- **The lift truck** stood in four levels and was the same one in all of them. **1-2** keeps it. Everywhere else ▲ ▼ and ◀ ▶ still do what they did, and something else carries him:
  - **3-1, a balloon:** asleep, it hangs limp. He climbs in and it fills. ▲ lights the flame, the bags of sand drop off, and it floats up on a rope from the truck.
  - **4-2, real cherries:** they hang in the trees, and he picks them by going past, a note for each. At the top the basket tips, and the bear who has been waiting there eats them all. They grow again.
  - **4-3, an accordion:** it goes up in puffs and plays every step, up and down again.
- With something over his head the lift now keeps saying "go along" for as long as he pushes up.
- Tests: `test/liftkinds.cjs`. Unchanged repeats left: 56 (they were 59).

## v23.4 — No pedal car twice

- **The cardboard car** in the hills stood in six levels, and only its paint was different. **1-1** keeps it. Everywhere else it is another car, and jump is good for something else in it:
  - **2-1, a bath on wheels:** hop through the soap bubbles. Every one plays a note, and the bath fills with foam.
  - **3-2, the hay wagon:** six hens want to come along. They jump in as he goes by, and every hop has them flapping.
  - **5-1, a firework on the back:** hold jump and it burns, and the car flies. At the end it takes off without him.
  - **5-2, the ghost train:** ghosts pop up out of the dark. Hop, and it is they who get the fright: the sheet flies off, and there is an owl, a hedgehog or a frog under it.
  - **6-2, a road roller:** heavy and slow, over ten tins, each flat with a clang of its own. When it lands, everything on the road jumps.
- Ade's jump works all of it too.
- Tests: `test/carkinds.cjs`, and `test/car.cjs` now drives the yard's car as well. Unchanged repeats left: 59 (they were 64).

## v23.3 — No row of dominoes twice

- **The row of boards** that falls over stood in eight levels and was the same in all of them. The first one he meets, in **1-1**, is still that one. Everywhere else one push does something new:
  - **1-1, further on:** from knee high to a giant.
  - **1-2:** posts on springs. They fall, and get up again. He can push from either end, as often as he likes.
  - **1-3:** cards that turn round, one after another, into one long picture.
  - **3-2:** sunflowers that were lying down, and stand up. They sway when he runs through.
  - **5-2, on the moon:** nothing falls there. They lift off, light up and hang in the air, and move aside for him.
  - **6-1:** steel beams. The last one lands on a plank, and a bucket flies.
  - **6-2:** six doors, and somebody behind each. They shut again, so he can knock again.
  - **6-3:** up a stair instead of down, to a bell.
- In 6-1 and 6-3 the wire over the row sets it off too. The second rows of 6-1 and 6-3 are gone.
- Tests: `test/domino.cjs`. Unchanged repeats left: 64 (they were 71).

## v23.2 — No marble run twice

- **The marble run** came to seven levels and was the same one in all of them. **1-2** keeps the first one. In every other level something else rolls, he does something else to it, and it ends another way:
  - **2-1, the rubber duck:** down a slide into a tall glass. He stands on the pump, the water rises and the duck with it, over the edge, down the gutters and into the tub. A crab comes up on a fountain.
  - **3-1, the egg:** he runs on a belt, and it goes up on the lift. Then he wakes the cock, and it hatches.
  - **4-2, the acorn:** he bumps three drums from below. It hops from toadstool to toadstool, and into the owl's stump.
  - **5-2, pinball:** three flippers and nine lamps. When all are lit, so is the moon.
  - **6-1, the steel balls:** they click, a magnet lifts the last one, and it knocks five girders down one after another.
  - **6-2, he is the marble:** in he gets, round the loop, over the jump and into the box, and out of the lid. As often as he likes, and Ade with him.
- They all still wait for him, and he may still walk past.
- Tests: `test/marble.cjs kinds kindsmore`. Unchanged repeats left: 71 (they were 77).

## v23.1 — No bridge twice

- **A new rule for the whole game:** the second time, only a variation. An event or a machine may come back in another level only if it is another kind of itself.
- **The crane truck** came to six levels and laid the same girders in all of them. Now it lays something else every time, and you can see on its back what it will be:
  - **1-3:** girders, as before. This is where he meets it.
  - **2-2:** rafts, on water. They give when he lands, and splash.
  - **4-3:** logs. They roll under his feet, and he goes faster.
  - **5-3:** the keys of a big piano. Each lights up, with its own note.
  - **6-1:** girders that land crooked, one end in the air. The hook has to bang them flat.
  - **6-2:** trampolines, with the bolts up high.
- Tests: `test/girders.cjs kinds`, and `test/repeats.mjs`, which counts what still comes back unchanged. That number only goes down.

## v23.0 — Something to play on the calm hills

- A look at the second half of all eighteen levels, end to end, for empty spots, things in each other and things seen before.
- **The second calm hill has something to play on**, where there used to be another prize machine. Eight things in a row, and each one answers with its own note as he runs past. There and back is a tune. All eight, and there is confetti. A different one in every world: **hanging pipes** on the building site, **fountains** at the pipes, **windmills** on the farm, **a bird choir** in the forest, **jars of fireflies** at night, **oil drums** in the yard. The prize machine is still on the first hill of every level.
- **2-3 ends its own way:** up on one water spout, up again on the next, and down the big slide. A third spout stands at the wall, so there is a way up wherever he comes from. It used to end just like 1-3.
- **5-2:** dominoes and boxes under the moon, for when he does not ride it.
- The yard has its own folk on the calm hills now, not the farmers. Its flags stand clear of the snappers, the clouds and the wire. 5-3: the goat is out of the well.
- **Jumping while the water lifts him** is a little hop now. He used to fall through it.
- Tests: `test/row.cjs`.

## v22.9 — The old block comes down

- **World 6, the Construction yard, is twice as long**, and with it every level in the game. Each has a second half with **a machine of its own** and 240 bolts.
- **The old block** (all three yard levels). A cardboard tower block, five floors high, with a plunger in front of it. Three jumps, three, two, one, and **it comes down floor by floor**. What is left is a stair up to a golden bolt. He can also just walk past. Ade can do it too.
- **6-1:** the old block, a ravine for the crane truck, a lift, a belt and the long wire home. **6-2:** the yard's car over the sand, the mixer and its road, the old block, more steel, and a marble run. **6-3:** thrown up on to the steel, the wrecking ball and its wall, the last old block, and the last wire to the flag.
- **The music rests for now.** The sounds stay. The tunes are still in the box, and one word in `js/music.js` brings them back.
- Fixed: the puppies' mother has her house on firm ground near the flag in every level. In 2-1 the second car wash no longer finishes the first one's work.
- The far skyline goes on to the end of the longest levels.
- Tests: `test/blast.cjs`, and `test/long.cjs` for all eighteen levels.

## v22.8 — Fireworks

- **World 5, the Night shift, is twice as long.** Every level has a second half, with **a machine of its own** and 240 bolts.
- **Fireworks** (5-1, and more of them in 5-3). He jumps on a big cardboard tube and up he goes, and a paper flower opens in the sky. Hold right and he comes down on the next one. After the last one the whole sky goes off. He can also walk past them. They go off for Ade too.
- **5-1:** a belt into the boxes, the fireworks, the lamp truck and the sleeping flowers, the clock, and the night car over the hills. **5-2:** the lantern song, the loader and a bank, two belts with a lift over the top, and home on the moon. **5-3:** up on the pipes, a crane truck that lays the road, the kiosk, the lanterns, and the biggest fireworks before the flag.
- Tests: `test/fireworks.cjs`, and `test/long.cjs` for the three new levels. Tests wait until the page is really running before they start.

## v22.7 — Popcorn and the log ride

- **World 3, the Farm, and World 4, the Forest, are twice as long.** Every level has a second half, with **a machine of its own** and 240 bolts.
- **The popcorn machine** (3-1 and 3-2). Jump on the button three times and the popcorn fills the hole until he can bounce across it. Fall in first, and the popcorn lifts him out.
- **The log ride** (4-1, and a bigger one in 4-3). Step into the hollow log: up the chain, over the top, a dip, down, and a big splash. Right is faster, left is slower, jump is a hop. Ade rides behind him.
- **3-1:** wheat, popcorn, the cherry picker up a cliff, a wire, the tyre swing, the seesaw to the loft, and the marble run. **3-2:** the barn, the pump truck, more popcorn and the horse. **3-3:** the swing, the washer and its ducks, sheep, the well, the bales, the horse and the herd.
- **4-1:** mushrooms, a digger and a bank, the log ride, and a tree that is a bridge. **4-2:** trees at his heels, the feller, the moose, the board up to the treetops, the bear and the marble run. **4-3:** the big log ride, a crane truck that lays the road, and a wire home from the top of the wood.
- **Fixed:** the birch in the background has a top now.
- Tests: `test/popcorn.cjs`, `test/flume.cjs`, and `test/long.cjs` for the six new levels.

## v22.6 — The whale

- **World 2, the Pipes, is twice as long.** Every level has a second half, with **a machine of its own** and 240 bolts.
- **There is a whale.** She waits at the lake in 2-1 and in 2-3. He walks on to her back and she swims the way he looks. He hops, and she blows him up into the sky, and he comes down on her back again. Whoever falls in is lifted out, and she comes to fetch them. She takes Ade too, and throws them both.
- **2-1:** the raft again and two ponds, then a digger and a bank with a water tower on it. The whale, mud and a wash, up the spout, and the marble run at the end.
- **2-2:** a pipe up over the water, a crane truck that lays a road where the river took it, a wave, and two lids up to a wire over all the ponds at once.
- **2-3:** the raft, the lid and along the top of the pipes, the pump truck, the whale for longer, then up the steel and down the big slide.
- **Fixed before anybody met it:** two different machines in one level could stop the game.
- Tests: `test/whale.cjs`, and `test/long.cjs` for the three new levels.

## v22.5 — The band

- **The game has music.** A tune for every world and one for the title, played by a real upright piano, plucked bass, clarinet, fiddle and brass. All the tunes are our own.
- **The music listens.** He gets into a machine: tuba, tambourine and brass join in. A robot is near: the tune drops back and plucked strings go on tiptoe. He stands about: the tune sits down and the band plays on. Indoors, in a pipe or on the other side of the set it comes through the wall.
- **Every level has its own arrangement** of its world's tune: somebody else plays the melody, a little slower or a little higher.
- **The band stands up** when he raises the flag.
- **Every noise is new.** Wood, drums, a xylophone and a cowbell instead of beeps. Bolts climb the scale of the tune that is playing. Every animal is somebody in the orchestra. Boots on the boards, and a motor that is only there while he drives. No whistling.
- **Two switches in the menu**, MUSIC and SOUNDS, and it remembers them.
- **The level editor opens again.** The wind (22.2) had shut it: `js/air.js` is the half of it the editor may read.
- **A lost puppy far behind** is home as soon as the others are.
- Tests: `test/sound.cjs`. Recordings are allowed in `assets/audio` now (the owner's decision); where they come from is in its README.

## v22.4 — Twice as far

- **World 1 is twice as long.** Every level has a second half, with **a machine of its own**.
- **1-1:** a row of boards as tall as a door, then a roller. He flattens the sheet and drives into the next row with all of it. Three bounces over steel, the big drum again, and a longer floor that falls away.
- **1-2:** a hoist up to boards that give way, a lift truck up a wall too tall to climb, two decks up and a wire down to the marble run.
- **1-3:** after the mountain there is no road. The crane truck lays one, and he drives out on it. Then up the steel, and down the last mountain.
- **240 bolts** in a long level, five flags or so to start again from, and something golden in each half.
- **Only the machine he is near listens.** The other one sleeps, or waits where he left it.
- The painted hills, houses and clouds go on for as long as the level does.
- Tests: `test/long.cjs`, and the rules for two halves in `test/rooms.mjs`.

## v22.3 — Faces, moods and a marble run

- **Eeri and Ade have living faces.** They look at things, blink, grin when they run, screw their eyes up at a knock, go wide-eyed at a bang, yawn, and sleep with their eyes shut. Seventeen faces, drawn on the same two children, one easing into the next.
- **They notice each other.** Side by side with nothing to do, they high five. One finds a golden bolt and the other cheers. One is knocked over and the other's hands go to their face. It never takes the controls from anybody.
- **They have their own ways of waiting.** Eeri is a digger, done with one arm. Ade dances. When they stand still the camera comes in slowly to see it, and is back out as soon as anybody goes anywhere.
- **Machines have moods.** They wake with a stretch, say hello, lean toward him, rock back when they set off and dip when they stop, jump when a ball hits them, are pleased when a job is done and droop when it is not going well.
- **A giant marble run in every world.** Jump on the button and the marble plays its way down the stairs. It waits for him at each step: the seesaw throws it round the loop, and three jumps wind up the box. Who comes out is different in every world. He can also just walk past.
- **Buttons are easier to land on**: coming down near one is coming down on it.

## v22.2 — The set comes alive

- **Wind.** Every few seconds a gust comes in from the left and goes out at the right, with a few leaves
  or scraps of paper on it. Trees, bushes, reeds and grass bend as it passes, one after another, and
  their shadows with them. Plants beside the path lean the way he runs. Walls, pipes and girders stay firm.
- **Something works behind him in every level**, on ground of its own: a pump house with turning gears, a
  water tower whose dial climbs until it lets go, a fish tank, a crane setting down a box, stones going
  up a belt into a silo, a site cabin with somebody in the windows, a weathercock with chimes, two buckets on
  a rope with an animal in each.
- **They know he is there.** They go faster as he passes, the fish swim over to him, somebody looks out.
  The ball or a horn sets the whole thing off.
- **Somebody sits behind the front hills**, on a stick. They look over the top as he comes by, and
  hop when he hops. They never follow him and never come as high as the path.
- What hangs on cords has weight now: it swings in the wind and when he runs under it.
- Shadows are a little darker, and the new things are dark where they touch the table.
- With "reduce motion" on, all of it stands still.

## v22.1 — The craft box gang

- **Four new kinds of enemies**, in all eighteen levels. They take the place of robots that were there
  already, so no level is fuller than it was. Each looks different in every world, and none of them
  comes after him.
- **The pile**: three of something on each other's heads, with faces. Paint pots, buoys, pumpkins, slices
  of birch, parcels, tyres. Every landing bounces the top one off, and a throw knocks out the one it
  hits. When he has gone they climb back up.
- **The snapper**: a toolbox, a clam, a picnic basket, a mossy stump, a suitcase. Asleep until he comes
  near, then it rattles, opens wide and snaps shut. Shut, its lid is a springboard up to a row of
  bolts. Fed with the ball, it munches, burps five bolts and takes a nap.
- **The cloud**: breathes in, puffs up its cheeks and blows him back. It never hurts, its back is a very
  soft trampoline, and hit with the ball it whizzes off like a balloon.
- **The thrower**: a mole, a frog, a scarecrow, a beaver, a moth or a pot of paint pops up behind something and
  throws. A red and white ring shows where it lands, a second and a half before it does. Two throws
  back and up goes the white flag, for good.
- Ade can bounce on all of them as well.

## v22.0 — The other side

- **Every level has another side.** Once he has been to the end of a level, there is a turntable at the
  start of it. He jumps on it and the whole picture turns over like a card. Now he runs the other
  way, behind the set, where all the scenery is bare brown cardboard with the picture pressed
  through from the front.
- **Three puppies are lost there, in all eighteen levels.** Each is under a bucket that hops and wags
  its tail. He jumps on the bucket, off it flies, and the puppy runs along behind him, over the hills
  and wherever he goes. A bucket that keeps still has a few bolts under it.
- **Their mother waits by the flag**, beside her kennel (in the new barn she lives in the barn). She
  gets them back, and he gets twenty bolts for each one.
- The map has three paws on every level he has finished: grey for a puppy still out there.
- Jump on the turntable again and the picture turns back. Going to another level turns it back too.
- Ade can turn it, lift the buckets and bring them home as well. Speech bubbles and the prize
  machine's number are turned round, so they can be read from either side.

## v21.5 — Dressing up

- **Bolts buy something now.** Every level has a prize machine, up on the hill in its calm stretch. He
  jumps on the big button, fifty bolts go in, it rattles, and a capsule flies over and opens: a
  cardboard costume.
- **Twenty-four of them**: a digger, a cow, a steam train, a fox, a barn, a duck, a tractor, a moose, a
  boat and more. He wears it round his middle, like a car made out of a box. The heads nod, the
  tails wag, the wheels go round, and he holds on to the sides.
- A costume takes the first three bumps for him, with a strip of tape for each. Then it falls off,
  and the next flag puts it right again.
- Ade can win and wear them too. What one of them wins belongs to both.
- What he wears stays on in the next level and the next day. The pause menu has a "dress up" row to
  change it, with an empty place for each one still to win.
- Bolts he collected before this version count, up to 300. A level's own count never goes down.

## v21.4 — Something to build

- **The first level ends with building a house.** Half a house stands there with three big red nails
  in front of it. He jumps on a nail and it goes in, bang, bang, bang, and the crane lets the next
  piece down: a wall with windows, the roof, the chimney. Then the lights come on, there are flags
  and smoke, and grandma, grandpa and a girl look out and wave.
- One jump is enough: he comes down on the same nail until it is in. The tennis ball bangs one in too.
  He can also walk straight past.
- **The second level ends up on hanging girders.** They hang by the middle, so the end he stands on
  goes down. On the third one the crane picks him up, carries him over the top and sets him down by
  the flag, past a trail of bolts. There is floor under all of it.
- Both levels are longer (163 to 189, and 168 to 204). They were the shortest in the game, and the
  first ones anybody plays.
- Everything here works for two.

## v21.3 — A village up in the trees

- **The first Forest level goes on up into the trees.** It was one of the shortest and is now a
  third longer.
- **A mushroom tree to bounce up.** Orange shelves grow out of the trunk, left and right by turns,
  and each one throws him to the next. There is a star at the top.
- **A bucket on a rope.** He steps in and it takes him up. Every jump is a pull on the rope, and
  then it goes much faster. It tips him out on the deck of the treehouse.
- **A treehouse, a rope bridge and a lookout.** The bridge hangs and gives a little under him. Up at
  the lookout six birds take off and fly round, and come home again. Both have a ladder too.
- **A maple seed carries him down.** It spins, he hangs from it, and the leaves he touches come along
  behind. A jump makes it flutter, and that is how he gets the three high ones. Where he lands a
  little tree grows, with every leaf he brought on it.
- **A hut with flowers on its roof** before the flag. If he hops, an owl looks out over the top.
- Ade comes along in the bucket and on the seed.

## v21.2 — A night out

- **Paper lanterns that sing.** Two rows of them at the end of the first Night shift level. Each one
  lights up under his feet, and every landing is the next note of Twinkle Twinkle. Hold right and
  keep jumping and he gets over all of them; go carefully and every one is lit.
- **A kiosk** with a striped awning after the lanterns. Its lamps come on, the pot steams, and there
  is a bun for everybody. Hop for another.
- **A clock tower to ride.** Three hands with a balcony on each, and they tick round an hour at a
  time. He hops on at the bottom, goes up past nine o'clock, and at twelve the big bell rings. He
  can step off on the shelves at the side. Two children can go round on two hands.
- **The last Night shift level ends on the moon.** He climbs into a paper moon and it carries him
  over the site, past stars on strings. A jump makes it hop, and the stars he touches stay lit
  behind him. Ade sits beside him.
- All three Night shift levels are longer.
- **The level maker has three new cards:** lanterns, clock and kiosk.
- Fixed: the picture that says "climb in" is back over the mixer truck and the combine.
- Nothing hangs in the way over the lanterns, the clock, the moon or the harbour's waterfall any more.

## v21.1 — The harbour

- **A harbour at the bottom of the swim-ring slide.** A little red boat waits at the quay and takes
  them over the lake, slowly. It goes the way he faces, and it waits for Ade.
- **Every jump on deck toots the horn.** Smoke puffs, fish leap, and an octopus on a big red wheel
  hears it and winds the lock gate up. If nobody toots it opens after a while all the same.
- **A waterfall made of felt** parts like curtains when the boat goes under it, and washes off any
  mud. There is a star behind it: hop as you go under.
- A turtle swims along, ducks and lifebuoys bob out of the way, and three fish stay down in the deep.
- Nobody can sink. The water lifts whoever falls in, and the boat comes back for them.
- The second Pipes level is longer, and it ends in a calm bit.

## v21.0 — Bath time in the Pipes

- **Mud.** He runs through it and he is muddy to the knees. He jumps in it and all of him is. It
  dries off by itself in the end. It never slows him down.
- **A car wash.** In at one side, out at the other: brushes spin, foam runs, and he comes out clean
  with a hat of foam. Half way in is half clean. Ade gets a hat too.
- **Soap bubbles.** He steps into one and it carries him up. Left and right steer it, a jump pops
  it and throws him on up. In the last Pipes level one bubble takes him to the next, and that one
  takes him to a star.
- **A yellow sprinkler with a face** waters the flowers, and they come up while he watches.
- **A mill wheel** turns behind the path, under a wooden water chute.
- The first and the last level of the Pipes are longer.
- **The level maker has a water shelf.** Four new cards: mud, car wash, bubble, two bubbles. The
  geyser, the raft, the puddle, the ponds, the pump and the washer have moved in with them.

## v20.9 — Ade's own things, and home by hot-air balloon

- **Ade has a balloon of her own.** Purple, coral and cream, with a green basket to stand in. Her
  ball is her own as well: coral, with a star on it.
- **Who is who.** When Ade joins in, a round felt face pops up over each of them. On the train map
  the same faces ride the little engine: one when he plays alone, two when they are two.
- She no longer blinks when she has just stepped out of her balloon.
- **The harvest ends in the air.** Eeri steps into a hot-air balloon and it lifts off by itself. Hold
  jump for a flame and it climbs, let go and it sinks. It always sets him down on the far side, and
  then it flies back for another go. Walking past it over the hills is a way on too.
- **A seesaw.** Flour sacks drop on the far end and up he goes, on to the hayloft beam.
- **A hay lift.** A deck on a rope goes up and down by itself, and a sack goes the other way.
- The second farm level is longer.

## v20.8 — Things to play with on the farm, and a sawmill at work

- **Hay that throws him higher every time.** Three bounces and he is up among the bolts.
- **A tyre on a rope.** He jumps at it, it catches him, and he lets go on the far side of the ditch.
- **A well with a cellar.** Stand still in the bucket and down it goes. Down there are bolts, and
  hay that throws him out again.
- **The sawmill works.** Behind the path a log rides its cart into the saw and comes out as two
  halves, and the boards pile up. A band saw runs in a shed of its own. An orange shredder with
  eyes eats logs, and its chips land on a lid that blows him up in the air. Nobody can get at
  the blades.
- **The level maker has a farm shelf.** Hay, the tyre, the well, a sheep, hens, the dog, wheat and
  a badger. Moon, snow and tiny have a magic shelf of their own, with a big card each.
- Boards on sticks show what comes next on the farm: a hen, a pig, a tractor, a drop of water.
- The first two farm levels and the last forest level are longer.

## v20.7 — Somebody lives here

- **The houses have real rooms.** Wallpaper, a sofa, a fish tank, a workbench, a robot asleep on
  a bench, and a floor to walk on. Lamps swing and small things hop when he runs by.
- **The train is new.** Each world sends its own wagon: bricks, a water tank, hay, logs, a
  carriage with lamps. It passes that world's landmark and stops at the next one's station.
- **The map at the top shows a small model of every world.** Those he has finished are in colour.
- **An owl reads in the giant tree**, by the stove, and looks up when he comes in.
- **Small animals in every world.** Sparrows and swallows peck and fly up when he comes, a mouse
  runs, a hedgehog and a snail curl up, butterflies and bees go about their business. They stand
  behind the path and never touch him.
- **The farm has five workers of its own.** A milk churn on a spring, a wheelbarrow, a scarecrow
  on one wheel, a watering can that wakes up when somebody lands beside it, and a lawnmower he
  can ride.
- **Every world has its own gate at the end**: a scaffold, a bent pipe, a barn beam, two trees,
  two lamp posts.
- A kite, a swallow, a bee, a clover, a rain cloud and a rainbow hang from the sky.

## v20.6 — More layers, and they all move

- **Six new layers of cut paper in every world.** Clouds at two heights, a far ridge, a row of
  houses, trees, chimneys or containers, a hedge or waves, and small tufts by the wall. Each
  world has its own.
- **Every layer goes by at its own pace.** The sky all but stands still, the hills drift, the
  hedge hurries, and what is nearest the lens goes by quicker than Eeri does.
- **The yard's far girders are rust red**, so the blue ones he walks on stand out. The farm has
  darker, ploughed earth, and the forest's mounds are layered like the ground.

## v20.5 — Morning, day and evening

- **The building site has three times of day.** Its first level is a morning, the second a day and
  the third an evening, with a pink sky and orange light. The other worlds wait for a yes.
- **Bolts are clean hexagonal nuts.** The old shape was chewed at the edges.

## v20.4 — A more colourful set

- **The ground is layers of craft paper now**, a different set in every world: stripes, stitches,
  dots, zigzags, waves, leaves and stars, each layer with its own cut edge. The hills are made of
  the same sheets.
- **Worlds 1 and 2 have coloured backgrounds.** They looked like a faded blueprint.
- **The night is blue and violet**, not black.
- Clouds are white cotton. Bolts are bright gold. Holes and tunnels have papered walls. The corners of the picture are lighter.
- **The camera is a little closer**, on every wide screen, and Eeri is lit more brightly.

## v20.3 — Ade plays too

- **A second player: Ade**, with the hair puffs and the purple overalls. Pick up a second
  controller and press a button, and she floats in on a paper balloon. Eeri is always the first.
- With one controller nothing is different.
- She runs, jumps, throws, climbs, picks things up and drives the machines, just as he does. Either
  of them can end a level, and nobody has to wait.
- Fall in a hole or get left behind, and the balloon fetches her. Put her controller down for good
  and she floats away.
- The car, the moose, the horse and the wire take both of them. The camera makes room for two.

## v20.2 — Everything stands on the ground

- **No building stands behind a hill any more**, in any world. Every level puts the barns, pump
  houses and huts behind the road down where the ground is flat, and leaves out what has no room.
- **More farm:** a farmhouse, a dairy, a greenhouse, a tractor shed, apple trees, beehives, washing
  on a line and two scarecrows.
- The windmill stands on a mound of its own, with its foot showing.
- **Hills are part of the ground.** They were a smooth shape set down on it. Now the ground's own
  torn layers bend up and over, with no line at the foot, and the heaps in the yard look like sand.

## v20.1 — The yard's own things

- What stands and hangs close to the lens in the yard is its own now: girders and a big spanner,
  a shovel in the gravel, a hook, a bucket, a lamp in a cage. They were borrowed from World 1.
- The yard has its own gate, built of girders, with the star in the round sign, and the house he
  built stands beside it, not behind it.

## v20.0 — The construction yard

- **World 6: the construction yard**, three levels after the night shift, and the last stop on the
  line. The game ends there now, in front of the house he built.
- **A mixer truck.** One press under the silo fills the drum. At the hole a press pours a row, and
  four rows are a road. Run over it while it is soft, and his footprints stay in it.
- **A crane truck that builds its own bridge.** Three girders ride on its back. At the edge of the
  ravine a press swings one round and lays it, he drives out on it, and lays the next.
- **A tower crane that takes him up.** The cab rides up the mast with him in it. A press takes a
  room off the pile, a press sets it into the house, and three rooms are the stair to the roof.
  When he wants out, the cab comes down first.
- Blue girders to walk on, heaps of sand, slabs with a blue rail for the ground.
- **The farm and the yard are on the maker's table**, as places to build in.
- Finished the game already? CARRY ON goes to the yard.

## v19.9 — The windmill

- **A windmill to ride.** Step into a basket and it carries him up, over the top and down the
  other side. There is a golden bolt at the very top. Nobody has to: the hill goes past it.
- **The farm's car is a hay wagon** with red wheels.
- **The farm's boxes are crates of apples**, and the apples go everywhere.
- **The picture signs are back on the farm.** They never showed in the harvest or the new barn;
  now they say when to climb in, and point back at the loader from the foot of the wall.
- The horse clears the last fence and the hole behind it in one leap. The dog no longer gets
  stuck down a hole.

## v19.8 — The new barn

- **The farm has a third level.** A rooster wakes everybody up, and it ends at a big new barn.
- **A dog** that comes along the whole way, and fetches the ball.
- **A horse to ride**, over the hills and over the fences.
- **A blue bale loader.** Pick up three bales, stack them, and they are steps up a high wall.
- **A cow, a goat and a duck** walk behind him, and go in when the barn doors swing open.
- **Everything has its own place.** Falling trees miss the flags, hidden friends stand clear of
  lamps, moles and fences, the signs in the pump house can be read, and the flag no longer
  touches the gate. Some grey things nobody could name are gone.
- The hedgehog on the farm turns round before the big bale. Flowers stand behind him, not in front.

## v19.7 — Things to ride

- **Soapbox cars.** Three cardboard cars roll down the hills. Hop in, jump the gaps, and send
  whatever stands in the road flying.
- **A wire to slide down**, from the top of the high wall to the flag. **A swim ring** takes him
  down the water slide.
- **The forest has animals**: a moose that carries him, a bear, a hare, a fox, a squirrel and a
  badger. The bear, the fox and the wire are in the editor too.
- **Round green signs in every house** show the way: which ladder, which door out. The light in
  the doorway shows where he can go.
- **More things to run into near the end of a level**: boxes, hens, trees that drop acorns, and
  parcels in the depot that jump when he runs past.
- **Clear colours.** The sky in the forest and the water world is no longer grey, the floors
  high up on the building site are yellow, and every level has its own pieces in front.
- **A proper gate at the end of a world**, with striped posts, flags and a star.
- Words over the picture step aside for him. The counter is on paper, and can be read.
- Fixed: boxes that fell through the ground, a mole that stood in the floor, grass that stopped
  before the edge of the picture.

## v19.6 — The farm is World 3

- **A new order**: the building site, the pipes, **the farm**, the forest, the night shift. He
  digs, brings the water, feeds everybody, fetches the wood, and works through the night.
- Nothing he has found is lost, and an old link opens the level it always did. The numbers on
  the screen are the new ones.
- The train's line ticks every world he has finished, wherever it is.
- A controller that goes flat lets go of him. He used to run on by himself.

## v19.5 — The harvest

- **A second farm level, 5-2, THE HARVEST.** It opens in a wheat field taller than he is, that
  parts for him and closes behind.
- **The combine harvester.** Drive it through the wheat: the red reel eats the field, the box
  behind the cab fills up, and the spout swings out by itself at an empty bin in the road.
  Press to pour. Four presses, and the bin is the road. A hen rides up on the grain.
- The tree catapult and the row of falling boards are on the farm too.
- **The farm family move.** They wave, talk, blink, and grandpa drinks from his mug.

## v19.4 — Real machines

- **Every machine he drives is new, built from its own drawing**: the digger, the crane, the
  roller, the pump truck, the washer, the tree feller, the lift, the wheel loader and the lamp
  truck. They are one toy family: round corners, fat wheels that turn, a face on the glass, and
  a cab where you can see him sitting.
- **The tree feller looks like one**: six wheels, a bent green arm, two yellow jaws, rollers,
  and a big round saw.
- **The log lorry** is a real one, with a trailer, orange posts, and somebody at the wheel.
- The lift's arm bends at an elbow, up and over the cab. Nothing slides out of anything.
- The pump truck fills up behind a round window. The washer carries a jar of water, and he
  stands on the lid.
- **They work from arm's length.** The digger and the crane stop in front of the bank and the
  wall, so you see the bucket bite and the ball hit.
- **Houses are painted**: a row of card houses in World 1, a pump station in World 2 with round
  windows, a depot with shutters and warm lamps in World 4.

## v19.3 — The train

- **A train takes him to the next world.** When a world is done he waves from the cab of a
  painted engine, out of the old set, behind a hill, and into the new one. What that world
  makes is on the first wagon (bricks, pipes, logs, crates) and two of its folk ride on the
  second.
- **The whole line hangs over it**: five stations, the ones he has finished with a tick,
  and a small engine moving along to the next.
- Press jump, or tap, and he is there.
- **The sawmill is a log house now**: painted logs, a mossy shingle roof, a stove pipe, and
  the big saw over the door still turning. Planks and logs wait under an awning.
- **The farm has its own red tractor**: big wheels behind, small in front, a cab he fits in, and
  a scoop for the haystack.
- The sky goes on to the end of the longer levels. It used to stop, with a straight edge.

## v19.2 — Who works here

- **No more little robots. Every world has its own folk now**, painted, on brass pins,
  each busy with something of their own and a little in the way:
  - *Building site*: a **mole** who pops up out of the ground, a **paint tin** who leaves
    blue behind him, and a **cement mixer** you can hop on and ride.
  - *Pipes*: a **frog** who puffs up and hops, a **crab** who goes sideways, and a **drop
    of water** who lies as a puddle until you land beside him.
  - *Forest*: an **owl**, a **beaver** with a plank, and a **hedgehog** who rolls into a
    ball when you come near. The ball can be pushed.
  - *Night shift*: a **moth**, a **bat**, and a **forklift** you can ride on.
- **Nobody is flattened.** Land on one and he bounces you, takes a rest with his eyes
  shut, and is back when you have gone on.
- Each of them says something in a small voice of his own.

## v19.1 — Room to breathe

- **Every level is longer, with a calm stretch in the middle.** Soft hills, bolts to
  run through, flowers that open and play a note each as he goes by, butterflies, and
  somebody who lives there and says HI! (HEI!): a mole, an owl, a frog, a beaver, a
  bat… There is a second flag there too.
- **Things no longer stand in one another.** Each level is tidied as it is built: a
  piece of the set steps aside for what he plays with, for a hill, and for the piece
  next to it.
- **The farmhouse is furnished.** A living room with a fireplace, a sofa, a clock and
  books, and a bedroom above with bunk beds, a bear and a toy tractor. Grandma is home;
  grandpa and the girl are out in the meadow.
- **The foreground is painted properly now**: small scenes at the bottom and hanging
  things at the top, a set for each world.
- **One family of trees in every world**, in stitched felt and torn card, and the giant
  tree and the forest cliffs are made of the same.
- 140 bolts in a level instead of 120.

## v19.0 — The farm

- **A new world, and its first level: 5-1 THE FARM / MAATILA.** Hens that run and
  leave eggs. A barn to go into, with a sheep that throws you up to the hayloft. Two
  giant hay bales: one push, and they roll into the hole and are the bridge. Three
  lost piglets to bring home to their sty. And a haystack in the lane, with a loader
  to eat it.
- **A farmhouse where people live**: kitchen, table, stove, beds upstairs, and
  pictures the children painted on the wall. The people come when their art does.
- The game now ends on the farm, not in the night shift.

From playing it at the kitchen table:

- **Start again, or pick a level, from the title.** Two new buttons beside CARRY ON
  (ALUSTA, VALITSE TASO). A controller walks along them with left and right.
- **The log lorry brings the logs TO the sawmill**, with a driver at the wheel. The
  grab loads it in the wood, you ride the logs, and they roll off at the mill's door.
- **Every machine has round wheels or real tracks, a red seat and a steering wheel**,
  and he sits on the seat. The cherry picker's arm holds together at full reach.
- **The tree-felling machine is a real harvester**: six fat wheels, and a yellow head
  with jaws, rollers and a saw.
- **The lift in the trees looks like a lift**: posts, a wheel that turns, ropes, a
  stone that goes down as he goes up. And every lift in the game now stops LEVEL with
  the deck. They all stopped one step short.
- **The trees are one family now**, and the giant one is made of the same torn card,
  moss and toadstools as everything round it.
- **New things standing in front**: big, close, a little out of focus and cut by the edge
  of the picture, a set for each world.
- **Machines stop at the foot of a hill** and do not drive into it.
- **The ducks are easier to wash**: the cannon helps him aim, and what is clean stays clean.
- The magic that hops under his feet (stars, moon) works on every surface.
- The robots he finds wave, and stay where they live. They do not follow him.
- The night shift's searchlight is a soft beam and leaves no coloured spots.
- Paper suns hang on their own; nothing hangs in front of a room he can go into.
- The menu says which version you are playing.

## v18.5 — Bath time

- **A pressure washer** in 2-2: a truck with a water tank and a spray cannon. ▲ ▼
  aim the water. Under the mud there are two enormous bath ducks. Hose them clean,
  lump by lump, and they wake up, squeak, and carry him across. The brown pool
  turns blue.
- The washer is a card in the workshop too (WASHER / PESURI).
- **The goods lift always picks him up now**, and it waits a moment at the top and
  the bottom. It could go up straight through him, and he had to be lucky to get off.

## v18.4 — Real houses

- **The house, the sawmill, the pumping station and the night depot are properly
  built now**: painted planks and corrugated card, balsa beams with brass pins,
  windows with curtains and flower boxes, a door standing open, sloping roofs and
  chimneys. The same inside.
- The materials are cut out of the new farm paintings, so the farm will match.
- Scenery no longer pops up over a hole or through the wall of a house.

## v18.3 — A proper log truck

- **The log truck in 3-3 is a real one.** The painted truck cab, a trailer with
  steel posts and wooden boards, bark on the logs and a stronger grab. No face
  drawn on its side.

## v18.2 — Up and down

The levels go somewhere now: over hills, up cliffs, and indoors.

- **Every level is a third longer,** and none of them is flat. Hills to run over,
  slopes to run down, cliffs to jump off.
- **Five places to walk into.** A house in 1-2, a pump station in 2-2, a giant
  tree in 3-2, a sawmill in 3-3 and a shed in 4-1. The front wall slides away
  when he goes in, and the way out is upstairs.
- **The tree feller.** 3-1 has a machine that saws trees down. They fall, and he
  runs on over them.
- **The sawmill** has a belt, a big saw and a fountain of wood chips that throws
  him upstairs. Outside, a log lorry is loaded, and he rides off on the logs.
- **Eight new cards on his building table:** hill, leap, slope, house, oak,
  sawmill, shed and tree feller, on a shelf of their own. The dice is down by
  PLAY now.
- **Trampolines are kinder.** Stand on one a moment and it throws you, and the
  decks after them are easier to reach. In 1-3 there was a cliff with no way up
  for whoever missed the trampoline; now there is a ladder.
- `js/land-parts.js`, `js/land-events.js`. The iPad version does not have any of
  this yet.

## v18.1 — The ball

He has a ball in his pocket, and it does what the whistle used to do, only you
can see it.

- **Ⓑ throws the ball.** It aims for him: at the sleeping machine, at a box with
  a friend in it, at a lid, at a robot. Then it bounces back into his hand. The
  whistle is gone.
- **Digging is one press, one big bite.** Ⓐ takes a whole row out of the bank,
  and there is something stuck in every row: a duck, a boot, a crown.
- **The friends he finds come along,** in a row behind him, all the way to the
  flag.
- **Better machines.** The digger, crane, roller, pump truck, log machine and
  dump truck are the new detailed models, cut at the joints and moved by the
  game, so buckets touch the dirt and the ball hits the wall.
- **His building table has 36 cards** on three shelves, twelve of them new: a
  bullseye with a net of bolts over it, skittles, a trapdoor drum, a tower to
  climb, a conveyor belt and more. Three rules for a whole site: moon, snow and
  tiny Eeri. A dice makes one for him.
- **Eight extra sites** in the menu, to play and to take apart.
- **The end of a level is one clear card,** and so is the end of a world. Words
  used to land on top of each other.
- **PlayStation controllers** get their own button pictures, and a card that
  shows what each button does.
- **Clearer and brighter.** More colour in every world, no white line round
  Eeri, no coloured patches on him in the night levels, conveyor belts that look
  like conveyor belts, a little red steamroller instead of the robot vacuum,
  calmer scenery, and the blurry things that hung in front of the picture are
  gone. An iPad sees him 7% bigger.
- **The flickering underground is fixed,** and stones no longer hang half out
  over a hole.
- `js/ball.js`, `js/buried.js`, `js/rules.js`, `js/suits.js`, `js/paper.js`,
  `js/padcard.js`. The iPad version does not have any of this yet.

## v18.0 — New machines

Worlds 3 and 4 each get a ride of their own. Both do something no other machine
in the game does, and the jobs they replace were World 1's over again.

- **World 3: the cherry picker.** He stands in the basket and goes up through
  the treetops. The leaves rustle and part, a bird flies out, and he steps out
  on a cliff nothing else gets him to. In 3-3 there is a deck in the way, so he
  goes round it. He can jump out anywhere; an empty basket comes down again.
- **World 4: the floodlight truck.** He stands on the roof and tips the big
  lamp. What it shines on wakes up: flowers asleep in their pots lift their
  heads, open, and hold him. In 4-2 they fill a hole, in 4-3 they are a stair up
  to the last lamp of all. Roughly right is right: near a flower the lamp leans
  toward it by itself.
- **Everything that flies has its colours back.** Confetti, dust, chips and
  leaves had been drawn black, in every level, for a long time.
- **You can see why.** On an upright phone the cliffs of World 3 are off the
  screen, so their picture hangs beside the machine, as in World 2. In 1-3 the
  wall is back in the same picture as the crane.
- Three flat green circles behind 3-3 are gone.
- `js/picker.js`, `js/floodtruck.js`, `js/world3-*.js`, `js/world4-*.js`;
  `test/things3.cjs`, `test/things4.cjs`.
- The iPad version does not have any of this yet.

## v17.3 — His own surprises

- **The surprises are on his building table.** Nine new cards: boxes, a floor
  that goes, boards that fall in a row, a lid that throws him up on water, the
  raft, the big tree, a row of trees, the dark with its red button, and lamps
  that light as he passes. Any piece works in any world, next to any other, and
  every level he can make can be finished. The surprises come first on the
  table, and the example level is nearly all surprises.
- **The table fits.** On an iPad held upright the last cards used to be off the
  glass, and on small phones words were cut. Links and levels already made are
  unchanged.
- **He is as big in every world.** On a phone held upright World 3 and the
  machines of World 1 were framed so wide that he shrank to two thirds. No level
  may do that now (`test/rooms.mjs`).
- **Tidier forest.** Trees sliced off straight, loose scraps in the sky and a
  tree standing on air are gone from the paintings behind World 3.
- **Boxes stay on the ground.** Burst boxes used to drop down in front of the
  soil or balance on a corner. They land flat now.
- **4-3: nothing stops him while the dark is at his heels.** The roller in the
  middle of the chase is a stack of boxes now.
- `js/ownroom.js`, `js/maker.js`; `test/maker.mjs`, `test/maker.cjs`.
- The iPad version does not have any of this yet.

## v17.2 — The water, the trees and the lights

Worlds 2 to 4 rebuilt the way World 1 was: each has one big surprise of its own,
and it grows over its three levels.

- **World 2: the water comes.** In 2-1 he drops into a dry trench, a plate blows
  off a pipe, and the water lifts him out on a raft. The next one carries him
  sixteen tiles, either way. In 2-2 rattling lids throw him up on a jet, to a
  deck and then a higher one. In 2-3 a water tower lets go behind him and he
  rides the wave over a pond and through the boxes to the flag.
- **World 3: the trees come down.** A tree that will fall is yellow, with a red
  ribbon and a saw cut. In 3-1 they fall across holes nobody can jump, and are
  the bridge; the last one sticks half way until he steps up to it. In 3-2 rows
  of them come down at his heels, and wait if he waits. In 3-3 one lands on the
  far end of a board and throws him up into the treetops.
- **World 4: the lights go out.** In 4-1, one lamp after another. A warm light
  goes with him, tape shows every edge, and there are eyes in the dark (some are
  only traffic cones). A big red button brings it back. In 4-2 he lights the
  way himself, a bulb at a time. In 4-3 the dark runs after him.
- Nothing hurts, nothing locks. Holding right with a jump now and then gets
  through; stopping, falling in and going back have all been tried.
- The lamps never change faster than twice a second near him.
- The hoist and the plank left World 2. The deep holes there have water in them.
- `js/world2-` to `world4-parts.js` and `-events.js`; `test/things.cjs 2|3|4`.
- The iPad version does not have any of this yet.

## v17.1 — Nothing stays up

The other two levels of World 1, rebuilt the way 1-1 was.

- **1-2: the decks drop.** Every board falls just behind whoever runs along it.
  A runner makes the far end and the golden bolt off it; anybody who stops goes
  down with the boards, unhurt, and they are hauled back up on strings for the
  next try. Two of them, the second twice as long and over a crowd.
- **1-2: one push.** Behind the sheet stand eleven big boards on their ends. The
  flattener noses the first one, or he runs through it, and the row goes.
- **1-3: the one that gets away.** A cable drum sits chocked on the end of the
  first deck, in plain sight. Walk past and it comes after him, through the
  boxes, to a hole he can jump and it cannot.
- **The top of a ladder is a floor.** Stop to look, then step off, and he used
  to slide all the way back down. In every level.
- A painted lamp-and-flag post in World 1's backdrop looked like a checkpoint
  that was already lit. Gone. And no sign is held up while he is being chased.
- `test/events.cjs` plays all of it.

## v17.0 — Things happen

Playtest: "We played the world 1 and it was quite boring. Jump run, use machine,
up down, up down. Finish level." Everything in the set stood still until he did
something to it. Level 1-1 is rebuilt so that it starts things itself
(`js/events.js`).

- **Boxes to run through.** A stack of cardboard goes everywhere, and further if
  it is a digger that hits it. Never in anybody's way.
- **The floor goes.** Planks six wide creak for a third of a second and drop him
  into a tunnel; a cable drum comes down the hole and rolls after him. It keeps
  up with a runner and never catches one. It is cardboard: catch him standing
  and it shoves him along and bursts. The trampoline at the end throws him out
  without being asked, and the drum after him.
- **The digger comes when he whistles**, through a stack of boxes, as far as its
  track goes, in all three levels of World 1. Beside it, Ⓑ still climbs in.
- **The tower.** It leans on the bank. Every bite makes it lurch, the last one
  brings it down across a gap nobody can jump, and that is the way out.
- Off the route: a golden bolt left of where he falls, one off the trampoline
  the wrong way, the blueprint over the tunnel's roof.
- Reduced motion: nothing shakes, everything still happens.
- `test/events.cjs` plays the four on its own clock, both ways, in seconds.

**And three things the trailer camera caught**, all older than this version: the
brick wall in 1-3, 2-3, 3-3 and 4-3 came down in the map and stayed standing in
the picture, so he walked through solid brick (it cracks, then falls, now);
holding the button to swing also lowered the crane's jib, which put the ball
under the ground; and the hanging load in 4-2 wound up, warned him, and swung
four tiles over his head.

## v16.4 — Eeri acts

Playtest: "Can you use current mesh and just make more and more better
animations?" Same boy, same model, all new movement (`js/acting.js`).

- **Every pose is made for this game.** He used to play clips from a motion
  library: grown-ups, filmed for something else. Now a pose is a short list of
  numbers anyone can read, the game picks it from what is really happening, and
  every number chases it on a spring. So arms arrive after the body, a stop
  rocks, a landing sinks and comes back, and no move ever cuts to another.
- **Running**: feet that hold the ground, a lean, and after a while his arms
  stream out behind. Heels in when he stops, a scramble when he turns.
- **In the air**: a leap at a run, first one foot and then the other, and the
  third in a row goes over in a somersault. Straight up from standing. A flip
  off a robot, a double one off the trampoline. A long fall: he runs on nothing.
- **Leaning on a wall**, wading, a wobble at the edge of a drop and then a look
  down, hands up when something is coming for him. Down is a duck.
- **Standing about**: he stretches, kicks a pebble, hops, pokes the ground,
  straightens his cap, waves at you, sits down, falls asleep.
- **He looks at things**: the box with somebody in it, a star, the machine.
- **Moments**: two fingers for the whistle, both arms up for a star, a fist at
  the checkpoint and when a job is done, a cord to pull for the horn, a dance
  when the building is up, a somersault out of the cab.
- **In the cab** his hands work the levers, and the levers are what the machine
  is really doing.
- He is one size in every move by construction. `limbs.js` is gone; its ladder
  hands live on in `acting.js`. Reduced motion: no somersaults, no streaming arms.

## v16.3 — His body, his feet, and what things are for

Playtest: "Jumping animation the boy is smaller than running. Climbing
animations don't work well. Some unclear things and obstacles. Game play could
be better and more precise."

- **One size** (`holdHeight`). Running he is drawn a tenth larger so his head
  stays put; in the air that was let go of, and he shrank. Not any more.
- **Limbs** (`js/limbs.js`). The library's jump spends its first second bending
  down and a jump lasts 0.84 s, so he crouched in the air. Now an arm and a knee
  go up as he rises and his arms open as he falls, from his own speed. On a
  ladder he faces it, his hands and feet hold the real rungs, and he stops when
  you stop.
- **Both feet.** Only his LEFT foot was ever asked whether he was standing.
- **Precise.** Let go in the air and he comes down in 1.6 tiles, not 4.7. Turns
  in 0.28 s (0.40), stops in 0.37 of a tile (0.60). A held jump is unchanged,
  which is what the rooms are proved against. A clipped ceiling corner is slid
  round; near enough to a ladder takes hold of it; a near miss is a miss; a
  stomp needs him to actually reach the robot.
- **B beside the machine is always "climb in"**, mid-hop too. It wanted both
  feet on the ground, and gave a hopping kid a whistle instead.
- **What things are for** (`js/gizmos.js`). Yellow ladder: climb. Red striped
  sheet and an arrow: bounce. Running arrows: the belt. Waves: wet. A striped
  plate that breathes: steam. The golden bolt is the counter's own star.
- **Nothing in his way that is not in his way.** The painted columns and valves
  that stood in front of him are behind him, and what hangs in front clears his
  head: in 1-1 a beam hid his very first jump.
- The wrecking ball's stripes are as wide as the ball reaches and on the floor
  he is on. They were 7.5 tiles for a ball that covers five.
- `test/body.cjs` holds his size, his hands and his feet.

## v16.2 — Worlds 2 to 4 can be read

- **You can see him.** Eeri has the white edge of the card he is cut from in
  Worlds 2–4 and a dark line in World 1. An outline was always built and never
  once seen: the scenery was painted over it. At night he keeps his own colours
  instead of turning grey (`CAST_RIM`), and pipe mouths stand behind him.
- **The set steps back** (`js/quiet.js`): a little air on everything behind the
  line he runs along, and on nothing he can stand on, climb, drive or pick up.
- **THE JOB BOARD** (`js/board.js`). Where a machine's job is on another screen,
  a photograph of that very job hangs over the machine with an arrow. It gets a
  green tick when the job is done.
- **The machine is fair.** Under the arm the cue says WAIT, never HOP IN; it
  bumps him once and from then on holds its arm up for him.
- The flooded trench in 2-1 is water now, with waves, not a dark lid.
- 3-2: two clear tiles between the hole and the cab.
- `test/readable.cjs` holds all of that for the nine later levels.

## v16.1 — his own site, and a polish round

- **THE BUILDER'S TABLE** (`js/maker.js`, `js/ownroom.js`). From the title, the
  menu or a controller: a level is ten bays, he taps a bay and then a picture
  card, and the piece is built in the real set while he watches. Fifteen cards,
  four worlds, three sites of his own, take-back without limit, one big PLAY.
  The cards are photographs of the pieces (`assets/2d/maker_cards_v1.webp`).
- **Whatever he makes can be finished.** Pieces start and end on plain floor and
  `test/maker.mjs` walks every piece, every pair and 2000 random levels against
  his real jump; `test/maker.cjs` has the bot win four of them.
- **A level is a link** (`#oma-…`). One that somebody sends goes in a fourth
  slot, so it never lands on top of his own.
- **THE HELPING HAND.** The same hole twice, and the next jump carries him to the
  other side. Nothing says so.
- Work lamps no longer burn a white hole in the daylight worlds.
- A sideways phone: the strips beside the picture are the controller now, not
  black; the score stays inside the picture and the running hint clears it.

## v16.0 — a game you can finish

Owner, 2026-12-24: *"Looking to make big upgrades towards final shippable."*
Reading the whole game for that turned up five things worse than any art gap.

- **It remembers** (`js/save.js`). Where he is, his best bolts, which golden
  bolts, which friends. Close the phone and the button on the title says CARRY
  ON. Kept as sets, so going back for a missed bolt finishes the building and
  finding the same one twice does not. An address (`#eeri-2-1`) still wins.
- **It ends.** The last gate used to put up a card and stop answering. Now the
  friends he found dance round the building he built, paper falls, and a button
  opens the map. (The building had also been standing BEHIND the painted wall.)
- **Friends to find** (`js/friends.js`). Three cardboard robots hide in boxes in
  every level. A box shuffles, two eyes blink; he whistles and they climb out.
- **Ⓑ is a whistle** when there is nothing to climb into. The whole set jumps:
  sheets, drawings, bolts. Scenery sways as he runs past, and shakes for a big
  landing and for the horn.
- **The title is the set.** The level stands behind the sign, he waves, and
  whoever he has met is there. A controller can press START. The sign has a
  clean edge (`logo_v4`).
- **The menu is a map**: each world's own picture, each level a ticket with its
  name, bolts, friends and a tick. Down means down on a controller.
- **Level names, buildings and banners** in Finnish and Japanese. The rooms'
  own `def.name` stays English; it is the workshop's word. The language picked
  on the title now reaches the prompts too, which were built before it.
- **Drawings and finds** (`js/doodles.js`). Crayon pictures taped up in World 1;
  a dinosaur, a mole in bed, ants and a chest under the floor everywhere.
- `test/toy.cjs` holds all of it.

## v15.74 — the set is pleased to see you

Owner, 2026-12-24, on the first trailer: *"stretched visually … camera is quite
close. No visual upgrades or enchantment"*, then *"We want Yoshi's crafted
world quality visuals (and gameplay)"*. The stretch was the film camera's lens
set square, a fault in the trailer rig and not in the game. The rest was fair.

- **The camera stands a few degrees round the set** (`js/camera.js`), and
  drifts as he travels, so tops, sides and the gaps between the sheets are all
  visible. It aims where it always aimed: no room was reframed.
- **A level opens like a pop-up book** (`js/magic.js`). The two painted walls
  rise out of the table, then every standing piece swings up; further on they
  swing up as he arrives.
- **Sunbeams, drifting dust, and cut-paper confetti** when a machine wakes,
  when a job is done and for a golden bolt; a pinch for every ordinary one.
- **Colour.** The near sheets are richer than they were painted and the far
  framework melts into the sky (`COLOUR` in `js/stage.js`), so the bright
  things are the near things.
- **Order is depth, said out loud.** The painted lanes were stacked by a
  distance sort that only held while the lens faced them square; a few degrees
  round, the empty half of the front sheet hid the ground. Each now carries its
  own drawing order.
- The night's painted lamp glows are down to a third; the real lights do it.
- A slow phone goes without the sunbeams, as it does without the shadows.
- Reduced motion gets a still, finished set: nothing folds, drifts or falls.

## v15.73 — the set is a table with the sun on it

Owner, 2026-12-23: *"keep the look and start refining the visuals closer to
Yoshi's Crafted World … you can add 3d assets and lights."* No painting was
redrawn. What changed is how the set is lit and what stands on it.

- **A sun with real shadows** (`js/stage.js`), upper left and in front, one
  light per world. Machines, blocks and the kid throw shadows on the ground
  and on the painted fences behind them.
- **A tabletop.** The ground stopped a hand behind the grass; it now runs back
  to the `mid` sheet and the lens sits a little higher, so you see the top of
  things. For the eye only: the map does not know it is there.
- **Paper with an edge.** Each painted lane has a bright cut edge toward the
  sun and drops a soft shadow on the sheet behind it; the two far lanes are
  slightly out of focus.
- **Twelve 3D set pieces** (`js/setpieces.js`), the project's own unused
  models cut to a tenth of the size (1.6 MB for all twelve). Nothing big stands
  near the machine you are meant to ride.
- **The ground is sheets of card with things buried in it**; the buried pieces
  were always there, hidden behind the sheets. Raised blocks are taped cartons.
- **A pit is a hole.** The torn-card strips ran straight across every pit, so
  a gap that ends your run was painted as solid ground.
- **World 1's dressing appears for the first time.** Its builders read the row
  object as a number, so every piece was placed at NaN and never drawn.
- **Bolts are gold, not brown.**
- **The night shift has floodlights that light things** (`js/stage.js`,
  `js/setpieces.js`): five stands, each with a visible beam, and two real
  spotlights that move to whichever stands are nearest. The kid and the
  machines step into the light and throw shadows. The stands are plain
  tripods: the project's floodlight model is a cart on wheels, and nothing on
  wheels may stand where he cannot ride it.
- **He no longer hangs on the lip of a hole.** v15.72's kinder edge could
  catch a toes-only landing and hold him there wobbling, for as long as the
  stick was held. Now the lip carries him until his other foot arrives.
  `test/readable.cjs` tries it at four frame rates.
- A phone that cannot keep up drops the sun's shadows by itself and keeps the
  rest. `?look=high` / `?look=low` pins it.

The Godot build does not have any of this yet; it follows.

## v15.72 — World 1 you can read

From a real playtest: the owner's six-year-old got stuck in World 1. *"It's
just difficult to read, machine mainly, but jumping is hard too."* The player
can **almost** read.

- **The machines are asleep** (owner: *"make the digger asleep and
  friendly"*). World 1 only: arm down, breathing, paper Zs. Nothing swings.
  They stir when you walk up, and wake with a hop and a toot.
- **Pictures instead of sentences.** The button, a picture and one short word
  in a paper bubble hung on the thing itself (`js/cue.js`), and the button
  lights up under the thumb. The old line, "NOBODY IS DRIVING IT — WAIT FOR
  THE BUCKET TO LIFT", ran off both sides of an upright phone. Off-screen jobs
  get a bubble at the edge that points. Walk past a machine you need and the
  bubble points back at it. Run and jump are taught once, then get out of the
  way. All twelve levels use it.
- **The machine stands beside its job.** 1-1's digger was 21 tiles from its
  bank; an upright phone shows ten. Digger 63 → 77, roller 50 → 53, crane
  66 → 73, and those stretches frame at least 16 tiles (`minW` on a shot). 1-1
  gets a one-tile hop where the digger used to stand.
- **Nothing in front of the machine.** The foreground lane clears completely
  from the walk up until the job is done. The background digger that worked
  right behind 1-1's mount, in full yellow, is now pale and off by itself.
- **Kinder jumps, same jump.** A quick tap clears a one-tile step (it cleared
  none), a toe over the edge counts as landed, and early and late presses get
  a little more grace. Full height and reach are unchanged, a three-tile bank
  is still impossible on foot, and a flooded trench is still the pump's job.
- **Ⓐ in the cab is the horn.** It used to throw you out.

Browser build only. The Godot port still has the old jump, the swinging
machines and its own prompt pill; the shorter words, the new parking places
and the shots reach it through the export. **Not published**: it waits for the
owner's kid to try it. The Finnish and Japanese words are drafts.

## v15.71 — editor workflow and presentation polish

The Godot Layers dock opens campaign levels as durable drafts, searches the
real art catalog, adds pieces with native undo/redo, validates, and launches
preview from the start or checkpoint. Art placement, order, layer, size, flip,
opacity and shared lamp properties survive save/reopen and runtime export.
Invalid edits preserve the last valid export. Apply world art reviews its
three-level scope before updating canonical JS; stale drafts cannot overwrite
newer source, and unchanged imports require no source rewrite. Gameplay drafts
remain separate from the twelve authored JS campaign levels.

The editor covers sheet/flattener, flooded trench/pump, tipping plank and
clock-out gate, including machine tracks, reach and girder overhang. This
rebuilds the source missing from the public v15.70 claims. The deployed browser
fixes are recovered, including Toko pause/resume/recap and editor layout.

The port now uses the existing bolt and wing-nut models instead of box pickups,
shared radial lamp gradients instead of flat light circles, and the authored
depot cutouts without the old grey wall hiding them. Per-world palette/fringe
work and optimized flag/checkpoint assets are integrated from PRs #15–18.
The Web port reads reduced-motion preferences at startup for camera drift
and lamp flicker. Browser placed cutouts receive a depth bias that removes grove tree stripes
without moving their authored depth layer. The Eeri module graph uses v=65.

Verified: 497 checks in 18 Godot scenes; editor commands 10; scenery source
application 12; seven generation drift gates; browser smoke 437, editor 9,
rooms 246, FX 31, dev contracts 36 and clock-out 21, all green. The final full
browser bot passed 25/25, with zero ride losses and no page errors.
Engine tested: 4.6.3. Device acceptance and a hands-on editor recording remain
open. This source milestone is not yet published. See `SESSION_HANDOFF.md`
and `docs/shipping-review/README.md` for evidence and remaining release gates.

### Integrated visual fix — the night shift's grass stops being daylight

`js/level.js` — the tile painter — has carried this rule since the worlds
got their own earth palettes:

> *"The grass lip goes with it: a daylight green strip is wrong at night and
> wrong in a trench, and it is the brightest thing on the floor — so it is
> the first thing that gives the reuse away."*

It was written for `LIP_FOR`, the per-world table that tints the 0.14 green
bar. Then v15.59 added the **felt fringe** on top of that bar — the answer
to the owner's *"grass is always the same art multiplied"* — and drew it at
`color: 0xffffff`. The photograph's own daylight green, untouched, in every
world.

**In THE NIGHT SHIFT it is the brightest thing in a blue-black frame**, with
a correctly night-dark hairline of lip visible underneath it. Precisely the
failure the paragraph predicted, one surface further on, four worlds later.

`FRINGE_FOR` now gives each world a **light**: World 1 unchanged by
construction (it is the light the felt was photographed in), the pipeworks
cooler and paler, the grove shaded and greener, the night shift dark and
blue. `cutMat`'s colour multiplies the map, so the nap, the cut tufts and
the split pins all survive — a flat recolour would have thrown away the
photograph the fringe is there for.

### The derivation that looked obviously right and turned the grass pink

The first version took the ratio
`LIP_FOR[world](GREEN) / LIP_FOR.groundworks(GREEN)` per channel: one number
that moves the fringe exactly as far as the lip already moved, derived
rather than hand-tuned, no second table to keep in step. Very tidy.

**It made the night shift's grass magenta.** A hue ratio between two
saturated greens is a large red multiplier and a small green one — correct
on the green pixels it was reasoned about, and wrong on every neutral one,
so the pale card and balsa in the same photograph came out pink. **A light
is desaturated by nature; a hue ratio is the opposite of one.** Recorded in
the file, because the tidy version is the one someone will reach for again.

### Two things found on the way, neither fixed here

- **THE SAME BUG IS IN THE GODOT PORT**, in `godot/scenes/play.gd`, with the
  same comment next to it: *"The cutout carries its own colour, so it is not
  tinted."* It is a hand-typed copy of the browser painter — and **the
  copies have already drifted**: the browser's pipeworks lip mixes toward
  steel at 0.3 against Godot's 0.2, and its night lip is
  `mix(mix(GREEN, INK, 0.48), SKY, 0.12)` against Godot's
  `mix(GREEN, INK, 0.45)` with no sky in it at all. Hand-copying four more
  colours across would deepen exactly the pattern the repo rule exists to
  stop. **The fix is a palette exporter**, so `EARTH_FOR`, `LIP_FOR` and
  `FRINGE_FOR` flow the way levels, scenery, strings, glyphs and audio
  already do.
- **A probe that lied, and it was mine.** The first look at this said the
  fringe was missing entirely and the grass was a flat green bar. It was
  not: the screenshot tool had a `HIDE_FORE` flag that hid everything past
  z 0.6, and the fringe sits at z 0.85. Half an hour of diagnosing a bug
  that did not exist. A debug affordance is part of the thing being
  debugged.

**Gates:** rooms 246, world34 structural, fx-smoke 31, dev-menu 36 — green.
`smoke.cjs` is flaky on this machine right now and can be shown to be: the
same commit gave *three* failures and then *one*, and the two extra are
cascade — the crane checks at lines 719–722 run unconditionally after the
`site 2 leads on to SITE 3` progression check, so when the timed run does
not reach site 3 they interrogate the wrong room. Unmodified `main` fails
the same first check.

### Integrated asset optimization — three props lose half their weight, and the download budget turns out not to be where anyone thought

**The errand was wrong before it started, and finding that out was worth
more than the errand.** The plan said "Blender on the machines — about
2 MB each of Meshy output, the biggest download cost left". `assets/3d/`
is 33 MB and eight machines are ~2 MB apiece, so that looked obvious.

**A network trace of the running game, twelve levels with a fresh browser
cache each time, says the game downloads exactly TEN models totalling
6.4 MB — and none of the eight big machines is among them.** `dumptruck`,
`crane`, `roller`, `forklift`, `cherrypicker`, `pipelayer`, `floodlight`
and `excavator_v2` are declared in `assets/manifest.json` and loaded by
nothing. **26.7 MB — 80% of `assets/3d/` — is never fetched by a player.**
Decimating any of it would have saved the player nothing at all.

That 26.7 MB is a question for the owner, not a thing to delete: several
of those machines are rides `js/rooms.js` names but greyboxes today
(`flattener`, `skidder`), so they are stock, not litter. It only costs a
clone, never a play.

### What actually ships, and what changed

Of the 6.4 MB the game does fetch, three static props were a third of it:

| piece | before | after |
|---|---|---|
| flag | 1021 KB | 523 KB |
| big flag | 934 KB | 445 KB |
| checkpoint | 927 KB | 435 KB |

**1.5 MB off, 51%, with the node contract byte-identical** — `pole`,
`phase0/1/2`, `lamp`, `cloth`, every name `js/flag.js` drives, checked
against the glTF rather than hoped for.

### Why Blender, when `gltf-transform simplify` was already in the toolchain

Because on these files it does **nothing**. `dumptruck_v1` has 95,337
vertices for 31,779 triangles — **3.0 per triangle, every triangle owning
its own three and sharing none.** Meshy splits every vertex to store UV
seams. `weld` only merges vertices agreeing on *every* attribute, so it
recovered 285 of 95,337, meshoptimizer got an index buffer with no
collapsible edges, and the file came back slightly LARGER. Blender's
**merge by distance** welds on position alone, which is the one thing the
CLI will not do. This is the routing rule working: *Meshy is for a NEW
object; Blender is for a WRONG one.*

### Three things tried and rejected, each on a picture

- **Flat shading.** "Every triangle owns its vertices" reads like flat
  shading. It is not — Meshy writes AVERAGED normals onto the split
  copies. Forcing flat turned the checkpoint's cylindrical post into a
  faceted square column *and* made the file a third bigger, because flat
  shading forces the exporter to split every vertex again. 500 KB flat
  against 366 KB smooth at the same 4,151 triangles. The wrong choice cost
  a third of the file to look worse.
- **Planar dissolve**, normally the right tool for boxy man-made objects
  since it merges coplanar faces without moving a vertex. It removed 4–8%
  — Meshy meshes have almost no coplanar faces — and the n-gons it made
  **tore the UVs**, returning the checkpoint with its texture in streaks.
- **Ratio 0.35.** Fine in a thumbnail. At full size the post was creased
  and the big flag's cloth had dents in it. **0.60 keeps it round for
  about 70 KB more**, and these pieces are seen at roughly that size on a
  phone.

### And a comment that had been lying for a while

`js/assets.js` carries a careful paragraph about the manifest being the
one file that cannot bust its own cache, ending *"the smoke gate now
asserts the two agree"*. **No gate anywhere compared them**, and they had
already drifted — `"v": 31` inside the manifest against
`manifest.json?v=32` in the fetch, which is exactly the silent-stale-art
failure the paragraph describes. `test/smoke.cjs` now really does assert
it. Both are 33.

**Known flaky, and not caused by this:** `test/smoke.cjs`'s *"site 2 leads
on to SITE 3"* progression check failed on this branch — and failed
identically on a control run of unmodified `main`, having passed 434/0
twice earlier the same day. Machine pressure, the same phantom this repo
has seen before. Every other gate is green: rooms 246, fx 31, dev-menu 36,
playthrough 25.

**Not done, deliberately:** `excavator_v1` is the ride machine, on screen
large in all twelve levels, and even a gentle 0.60 pass softened its track
frame — 230 KB is not worth that. And `eeri_v5` is 1462 KB of which **934
KB is animation keyframes**, not mesh, so decimation is the wrong tool
entirely; `gltf-transform resample --tolerance 0.001` takes it to 1164 KB
and is the next candidate, but it changes the character's motion and wants
a moving comparison before anyone ships it.

## v15.70 — 2026-11-07 — recover the deployed browser fixes into source

The public Hub already ships v15.70. Its browser-only changes are now in the
source repository: Toko pause/resume/recap hooks, the table-enabled signature,
and the editor CSS/layout and sheet/flood/plank/pump reference entries.
Recovered from Suds-Jack gh-pages, compared with source with line endings and
module tokens normalized. The game module and editor entry tokens move with
the recovered bytes; unchanged imports keep their current tokens.

The deployed v15.70 log also claimed Godot editor job additions and 110 checks.
That Godot source was not in main or the available branches. Those additions
are not claimed as recovered here; the source editor still has 99 checks.

## v15.69 — 2026-09-10 — World 2 gets its own verb: the pump, and the trench it empties

**Design/Level lane, and it touches SHARED (`main.js`, `parts.js`,
`manifest.json`, `lang.js`) — the seam a new machine has to cross.**
Numbered at authoring; renumber at merge (PHASING §0.1).

### The verb that existed everywhere except in the game

v15.68 recorded that worlds 2, 3 and 4 ask only for World 1's verbs. This
closes the first of them, and it turned out to be less a build than an
**unfinished handover**, four files deep:

- `js/parts.js` has had `flooded()` complete for months — the pit, the deep
  water, a `drained` floor for the prover, `clears: 'drain'`;
- `test/playthrough.cjs`'s bot has carried a `d.flooded` branch since the
  day it was written;
- `DESIGN.md` §8.4 approves the puzzle — *"a flooded trench with the
  checkpoint on its far lip… the reason to drain is somewhere to stand"*;
- `js/main.js` implemented **none of it**, so `compile()` never even
  produced a `def.flooded` for anything to read;
- and so `js/rooms.js` said out loud what it had done instead:

  > *"The excavator/bank at the peak is intentionally a GREYBOX PROXY for
  > the planned pump/flooded-trench ride… while art/engineering swap the
  > proxy for the pump later without changing the water lesson."*

**That is why every world's level 1 asked for DIG.** Not a design choice —
a placeholder nobody came back to. This is the swap it asked for.

### What is actually new

- **`Flood` (`js/pieces.js`)** — the trench, and this file's rule is *draw
  the CHANGE*, so the surface DROPS a step per pass rather than fading, and
  the wet walls it uncovers stay darker than the dry earth above. The last
  pass hands the floor back to the **collision map**, not just to the
  picture — the same honesty `Sheet.flatten()` and the girder are held to
  (`level.js`: *"the span is a fact too"*).
- **`buildPumpModel` (`js/rigs.js`)** — a skid-mounted trash pump on the
  excavator's node contract. That file's header has been complaining about
  this exact absence since it was written: *"`MACHINE_SPEED` names a pump
  and a pipelayer… so World 2's 'pump ride' is an excavator wearing the
  word."* It no longer is. Silhouette is plumbing, not earthmoving: a fat
  horizontal barrel where the excavator carries its house, a ribbed suction
  hose for an arm, and `bucket` — the node the class drives and `main.js`
  measures — is the **strainer** at the foot of it.
- **The job** in `main.js`: park at the lip, hold ▼. Deliberately the same
  GESTURE as the dig, per §8.4's "one verb and no new mechanic" — what
  differs is not the input but what the level does. A bank gets shorter; a
  trench gets a floor.

### A readability bug caught before it shipped

The first cut painted the water `PAL.WATER`. `palette.js` calls that pair
load-bearing in as many words — telling SHALLOW from DEEP is *"the level's
real difficulty, so they must read apart at a glance and at 32 px"* —
and shallow is *"a floor you wade through"* while deep is *"a floor that is
not there."* A flooded trench is a hole in the collision map. Painting it
the shallow colour would have been an invitation to a six-year-old to walk
into it. It is `WATER_DK`.

### Reach is measured off the strainer

Not off the machine. A hose reaches past the wheels, and `flooded()` sets
`blocksMachine`, so unlike the roller on its sheet the pump can never be
parked on top of its own job. Its range in LEVEL 4 stops at the near lip
(79) for the same reason — a machine is never asked to stand where its work
is.

### What it moved

The verbs actually placed across twelve levels were `dig` ×4, `span` ×3,
`smash` ×4, `flatten` ×1. Now:

    dig     LEVEL 1, 7, 10          (was 1, 4, 7, 10)
    drain   LEVEL 4                 (new — and World 2's alone)
    flatten LEVEL 2
    smash   LEVEL 3, 6, 9, 12
    span    LEVEL 5, 8, 11

LEVEL 4 on the report card: asks 12 → 13, per-ten 1.37 → **1.49**, and
`new` 1 → **3**. One of the four worlds now teaches something of its own.

### Gates

rooms 246, fx-smoke 31, dev-menu 36, world34 passes, report 12 levels /
11 ship / 1 thin, **playthrough 25** (all twelve, since this changes SHARED
code every level runs through), clockout 21.

The proof that matters is LEVEL 4's own line: it finishes with **0 ride
losses and no page errors**, and `flooded(81,85)` is five tiles against a
`REACH.gap` of 3 — so the only way to that flag is across a trench the bot
pumped dry. **The bot's `d.flooded` branch fired for the first time since
it was written.**

## v15.68 — 2026-09-10 — worlds 3 and 4 have no verb of their own

**Design/Level lane. No game code changed** — two non-gate test tools and
DESIGN §7. Numbered at authoring; renumber at merge (PHASING §0.1).

### The finding, and it is a reading rather than a proposal

Gate C landing (15.67) unblocked DESIGN §7's first item — the second ride
machine per world, deferred *"until a world plays end to end."* Before
spending it, the rooms were read to see what worlds 3 and 4 actually ask
for. They ask for World 1's verbs:

| level | machine | job placed | verb |
|---|---|---|---|
| 3-1 | skidder | `bank` | DIG |
| 3-2 | skidder | `girderStack` + `chasm` | SPAN |
| 3-3 | **crane** | — | SWING |
| 4-1 | loader | `bank` | DIG |
| 4-2 | loader | `girderStack` + `chasm` | SPAN |
| 4-3 | **crane** | — | SWING |

World 4 is a verb-for-verb copy of World 3, and both worlds' level 3 falls
back to World 1's own crane. §8.4 permits a new machine to be a new MODEL
on the excavator's class — that is how the skidder, the loader and the
flattener all ship — but §6.6's rule is that **"a second machine that digs
is not a second machine"**, and by that rule worlds 3 and 4 have none.

`test/report.mjs` had measured the same thing from the other end all along:
3-2, 3-3, 4-2 and 4-3 score **`new: 0`**. The code and the report card
agree, which is why §7 now carries it as item 3.

### And a justification in §6.6 that has quietly expired

§6.6 sells world 2's pipe-layer (**LAY**) as *"the only machine so far that
makes geometry you keep."* That is no longer true and probably has not been
for some time: `js/level.js`'s `fillRow` already seats a girder as real
collision, and its own comment says so — *"the span is a fact too."* LAY
and SPAN land on the same tile edit. Building the pipe-layer as written
spends a machine on a verb the excavator already has. Named in §7, not
acted on: PHASING §0.1 puts a design direction with the owner.

### The report card was right for the wrong reason

Found while unifying stale `?v=` tokens in the two non-gate tools.
`test/report.mjs` imported four modules at four tokens from four different
eras, and a mismatched token is a **second instance** of that module — so
`world34-register.js` filled one copy of rooms.js's live `ROOMS` while the
report read another. On top of that it did `[...ROOMS, ...WORLD34_ROOMS]`,
counting worlds 3 and 4 **twice**.

Two bugs cancelling: a half-empty array plus a double-count printed the
correct twelve. Unify the tokens and it printed **eighteen levels in a
twelve-level game** — which is how the double-count became visible at all.
Both fixed; the report card's output is byte-identical to before, and now
for the right reason. Same "one token per module or its state splits" trap
that twice unplugged 2.7 MB of layer art, wearing a different hat.

`test/world34.mjs` carried the same drift (`parts.js?v=23`,
`world34-rooms.js?v=1`) and is unified too.

### Gates

rooms 246, fx-smoke 31, dev-menu 36. `report.mjs` 12 levels / 11 ship / 1
thin, `world34.mjs` structurally passes. The three browser gates are
untouched by this change — no game code, no `bot.cjs`, no `clockout.cjs`.

## v15.67 — 2026-09-09 — Gate C gets a gate: a world plays start to clock-out

**Design/Level lane. No game code changed — this is a gate and a shared
test module.** Numbered 15.67 at authoring; renumber at merge if the shelf
moved (PHASING §0.1).

### The hole this fills

Every BUILD item in Phase C shipped — the camera moments (15.49), World 1's
second machine (15.45), bolts, golden bolts, blueprints, level-select, the
clock-out beat. **The gate that closes the phase was never written.**
PHASING §3 states it plainly: *"Gate C: a full world plays start to
clock-out with meta counting."* Nothing asserted that, and
`playthrough.cjs` structurally cannot: it calls `goSite(i)` for each of the
twelve levels in turn, so it proves twelve levels are each finishable and
proves nothing whatever about a WORLD. A world is the unit Phase C is
about — three levels in sequence, the golden bolts banking out of each one
into the next, and a gate at the end that puts up what you built.

That matters beyond tidiness. DESIGN §7's first still-open item — the
second ride machine per world, which is the biggest remaining gameplay gap
— is deferred in its own words *"until a world plays end to end."* That
clause is Gate C. The gate was standing in front of the next tier of
content, unproven.

### What it guards that nothing else did

`test/clockout.cjs` plays World 1 from site 0 and calls `goSite` **once**,
at the start. Everything after that has to be the game moving itself,
because "a world plays" is the whole claim.

The assertion most worth having is an **absence**. From `js/main.js`'s own
comment: with World 2 built, raising World 1's big flag advanced straight
to level 4 and *"the gate — the world's whole curtain — became
unreachable."* The rule that fixed it is that a level with a gate does not
auto-advance: the flag raises and you walk out yourself. Until now that
rule was protected by a comment. It is the likeliest thing here to regress
precisely because it is nothing happening, and nothing happening is what
regresses quietly.

### One thing it deliberately does not claim

The bot banks few or no golden bolts — they are hidden, and it is the dumb
one. A gate that only ever saw `0/9` would prove the building exists and
nothing about what it READS, so the finished reading is seeded through
`debug.setGolden()`, the dev hook that exists for exactly this, in
main.js's words: *"a bot that collects nothing can only ever show the
first, so this is how the other eight get looked at."* The honestly-banked
figure is printed next to it rather than hidden, so the run says which
number is earned and which is seeded.

### The bot moved, and did not get copied

`clockout.cjs` needs the same bot `playthrough.cjs` drives. This repo's
standing lesson is that a second copy drifts from the first — the precache
list a token behind the page, the two hub pages, `dressing34.gd` still
drawing art the browser build had deleted in 15.55. So the bot moved to
**`test/bot.cjs`** and both gates require it. The extraction was verified
byte-identical to the string it replaced before either gate was run.

### A trap paid for while writing it

The first cut settled the veil and *then* sampled the curtain. Clocking out
starts a **four-second timer** that removes the card, resets `cleared` and
loads the next world, so a late sample reads the world after this one — and
would have reported "the card was never put up" when the card was put up
and taken down on schedule. The state and the card are now read in **one
evaluate** the moment the bot returns. A gate that accuses the game of
something it did not do is worse than no gate.

### What it reports, and the number that is earned

Twenty-one checks, and the one worth reading is in the middle of the run:

    (banked by the bot across the world: 2/9 — seeding 9 to read the finished building)

**2 of 9 is earned.** The dumb bot, not looking for them, walked into two
golden bolts across three levels and they banked from one level into the
next through `bankGolden()` — which is the "with meta counting" half of
Gate C actually happening rather than being asserted about. The 9 that
follows it is seeded, and the line says so in the output so nobody reads
the finished building as a score the bot got.

Gates, each run singly: **clockout 21**, rooms 246, fx-smoke 31,
dev-menu 36. `playthrough.cjs` re-run after the bot extraction, since it
now requires the module rather than carrying the string.

## v15.66 — 2026-09-07 — World 4's depot stops being grey planes

**The most visible placeholder left in the game, and its own file had been
saying so all along.** `js/world34-dressing.js`'s header: *"until the exact
large source PNGs are alpha-prepped in the art lane, this sidecar builds
the same big silhouettes from clean planes."* In practice that was about
fifteen flat panels — **a 78-unit grey wall**, grey bays, a grey office —
and it is the same class of stand-in World 3's disc canopy was, sitting in
front of the painted depot backdrop.

Three pieces generated against the house craft block and keyed:
`world4_dock_bay_v1` (a roller shutter half raised, warm light spilling
across the threshold, a hazard board, a lit window), `world4_office_v1`
(a cabin on stilts with a yellow service ladder) and `world4_cargo_v1`
(banded crates and a pallet of sacks). Corrugated card, painted balsa,
split pins — and at night the only warm light in the picture comes out of
their own windows.

**They arrive as `SCENERY.nightshift` ROWS, not as code**, which is now
simply how art arrives: the level editor can place them, and **the Godot
port inherited all six rows and three new images without a single
exporter edit** — `export-scenery.mjs` carries whole rows and `sync-data`
reads the catalogue, so both of the allow-lists that used to swallow new
content are gone. That is the seam paying for itself a week after it was
built.

Sparse on purpose — four identifiers across a room read as a place, a
wall tiled end to end reads as wallpaper (World 3's treeline paid for
that lesson).

**And a tone rule learned by getting it wrong twice.** The night shift's
foreground gantry was pale, because v15.55 lightened the daylight
occluders after they read as black UI blocks against a bright sky — right
there, and copied here without thinking. At night the sky is the darkest
thing in frame, so a pale beam over a dark depot is the same mistake
upside down: it read as a grey L pasted on the picture. **The rule is not
"light" or "dark": the nearest thing is the FURTHEST from its own backdrop
in tone.**

`node test/rooms.mjs` 246, `world34.mjs` pass, `fx-smoke.mjs` 31,
`dev-menu.mjs` 36, `smoke.cjs` 433, `playthrough.cjs` 25. Godot:
`export-scenery` 47 rows / 18 art pieces, `sync-data` 64 files,
`test_boot` 27.

## v15.65 — 2026-09-07 — a vignette, a halo, and §3.4's open question closed by measurement

**Owner approved revisiting `ART_BRIEF` §3.4 — "no bloom, no chromatic
aberration, no post stack" — for a light post pass.** What shipped is the
smallest honest reading of that permission, and one of the three parts was
rejected on evidence.

**The vignette is CSS.** A real post stack means vendoring
`EffectComposer` and shipping new files, which CLAUDE.md §2 forbids
without asking, and a second full-screen pass every frame on a phone for
what is — at this strength — a gradient. One compositor-only layer over
the canvas does the same job for no WebGL work at all. It is
pointer-transparent, so it can never eat a touch (the trap
`dev/inspector.js` already paid for), and it is sized from `main.js`'s own
stage variables so it letterboxes with the picture instead of darkening
the bare surround.

**The bloom is a halo child on the lamps.** A lamp here is already an
additive quad, so a wider, dimmer copy behind it IS the bloom — the same
technique, one more draw call, nothing new shipped. It rides as a CHILD,
so everything that already moves, dims, flickers or disposes a lamp
carries it without knowing it exists. **Capped in world units**, which
the first cut was not: a scale alone gave the night shift's big lamps
halos 38–46 units across against a frame that sees 23, and one lamp
washed twice the screen.

### ACES was tried, measured, and rejected — so §3.4 is now CLOSED

§3.4 left one question open: "`NoToneMapping` or ACES — whichever the
gate-1 shot proves, then locked." It was never answered; the default has
been NoToneMapping by omission for sixty-odd releases.

ACES **looks better**, and specifically on the night shift: unmapped, a
warm lamp over the cold depot clips flat white the moment two lights
overlap, which is why the work lamps read as paper discs. ACES rolls that
shoulder off.

**It costs too much.** With ACES on, `smoke.cjs` failed the same timed
walk (site 2 → 3) **twice in a row**; with it off and nothing else
changed, **433/0**. That is the sandbox's software renderer rather than a
phone, but the direction is what matters: this game's target is a phone,
the effect is a nicety, and it was the most expensive thing in the
release by a distance. **`NoToneMapping`, locked**, and `ART_BRIEF` §3.4
now says so with the measurement attached.

**A gate learned its own lesson twice.** `test/dev-menu.mjs` failed on the
vignette's COMMENT, which cites `dev/inspector.js` as the place a
full-viewport overlay ate touches — the identical flaw that file had
already fixed once for `main.js`, where its own note says matching any
mention "is the opposite of what the rule is for: the comment is how the
next reader learns the pack is peripheral." Both checks now match real
`src=`, `href=` and `import` references rather than prose.

**Also fixed:** the night shift's foreground gantry was near-white
(`STEEL[3]` at 0.06) and read as a grey slab pasted over the depot; it is
0.34 now.

**Noticed, not fixed:** World 4's dressing still builds its warehouse
silhouettes from plain grey planes — `world34-dressing.js` says so in its
own header, pending art. It is the same class of stand-in World 3's disc
canopy was, and it is the most visible placeholder left.

`node test/rooms.mjs` 246, `world34.mjs` pass, `fx-smoke.mjs` 31,
`dev-menu.mjs` 36, `smoke.cjs` 433, `playthrough.cjs` 25.

`?v=60` → `?v=61` across the module graph.

## v15.64 — 2026-09-06 — the platform edges stop flickering, and the body moves like Wonder

**Numbered 15.64 at MERGE, not 15.60 as authored** (PHASING §0.1: "a version
is claimed at MERGE, not at authoring"). Three releases landed while this
branch was open — the scenery seam, the port's look, and the clip-stance
measurement — so the number it was written under was gone by the time it
was merged. Renumbered rather than left to collide, which is how this
project lost a week twice.

### The flicker, found by measurement rather than by staring

**Owner: the sides of a platform, where it meets the walking part, flicker
— all of them.** Two things had to be fixed before the bug could even be
SEEN, and the first is a bug of its own:

- **`prefers-reduced-motion` never stilled the camera's drift.** Every
  other decorative motion in the game is gated by it — the background
  machine, the diorama's events, the particles, the chevrons — and the
  camera kept moving a hair every frame. That is an accessibility gap,
  and it also means every pixel in the picture changes every frame, so
  "hold still and diff the frames" could not be written. Gated now.
- **The camera had not finished easing to the player.** The probe waits
  for it to settle before sampling.

With the frame genuinely still, ten screenshots diffed showed the
instability exactly where the owner said: the ends of every run of
ground. A raycast into one of those pixels returned **two surfaces at the
identical distance**:

    cut edge   box depth 1.7  →  front face at z 0.85
    grass fringe                    a plane at z 0.85

Coplanar, so which one draws is floating-point noise and changes frame to
frame. It was on every platform end because every run of ground ends with
that edge. The dark inner line at 1.72 was doing the same against the
earth's torn edge at 0.86.

**The play lane's front faces are a ladder now**, and nothing shares a
plane: earth run 0.80 · cut edge 0.82 · its shadow line 0.83 · fringe
0.85 · torn edge 0.86 · painted shadow 0.88. Re-measured with the same
probe: the platform-end instability is gone. A faint hairline remains
along the grass and is NOT a depth fight — probed, the surfaces there are
0.03 apart — most likely the fringe's own alpha edge. Left, and written
down.

### The body, first pass toward Wonder

**Owner: "aim movement features closer to Mario Wonder, fluid but not as
fast action."** Wonder is slower along the ground than this was, and the
difference is not only the number: speed is EASED INTO rather than
switched on, the apex is long, the fall is quicker than the rise, and a
late input is forgiven.

| | was | now |
|---|---|---|
| top speed | 6.2 | 5.8 |
| ground acceleration | 42 | 30 |
| air control | 20 | 24 |
| friction | 34 | 26 |
| gravity | 30 | 26 |
| fall multiplier | 1.35 | 1.5 |
| coyote / buffer | 0.09 / 0.12 | 0.12 / 0.15 |

**THE REACH IS HELD BY ARITHMETIC, NOT BY HOPE.** Twelve rooms are
authored against 4.85 tiles of jump — Level 4's trench is 7 tiles
precisely so it cannot be jumped, which is what the plank is for — so the
new numbers were solved rather than tried: rise 12.0/26 = 0.462 s, height
144/52 = 2.77, fall √(5.54/39) = 0.377 s, reach 5.8 × 0.839 = **4.87
tiles**. Inside a twentieth of a tile of the old one.

**And the height stays under three.** The dig bank is three tiles and
World 1's whole lock is that the kid cannot jump it. At 2.77 he still
cannot. A floatier jump that cleared it would have deleted the puzzle
without touching a line of puzzle code.

This is a FEEL change and the numbers only prove it is safe, not that it
is right. It wants playing on the phone and another pass.

`node test/rooms.mjs` 246, `playthrough.cjs` 25.
## v15.63 — 2026-09-06 — the kid's height, measured properly with Blender (and a number this log got wrong twice)

**No behaviour changed. A tool, a table, and a correction.**

This log said the kid grew **15%** when he stopped running, then **8%**
after v15.57's runtime fix. **Both numbers were noise.** They came from a
SINGLE FRAME, and a run cycle's head height swings about 6% within the
stride, so one frame can say almost anything. Averaged over forty frames
in each state, on the shipped build: **0.8%**. The fix has been working
better than its own release note claimed.

**Blender, first real use** (`art-src/tools/clipstance.py`, kept). It
measures every clip's standing height on a rig, and the table is the
finding — head height above the root, mean per cycle, against `run`:

    climboff +70.6%   stomp +28.6%   climb +22.1%   climbon +18.0%
    idle     +16.2%   talk +13.3%    lookaround +9.9%   confused +8.7%
    idle2     +6.4%   hurt +5.7%     teeter +4.9%   jump +4.6%
    walk      +1.3%   run  0.0%      sit −18.0%

**`walk` and `run` agree to a tenth of a percent** — they ship together,
free, with a Meshy rig, from one author. Everything bought separately
disagrees, and `idle` is 16% of it. That is not a bug in the game; it is
what a library of clips from different hands is.

**Two source fixes were tried and both are dead ends**, written down so
the afternoon is not spent again:

- **Bend the knees** to crouch `idle` into `run`'s stance. Measured, it
  does the wrong thing: with the hips keyed, bending the knees lifts the
  FEET (0.049 → 0.065 at 12°) and leaves the head exactly where it was.
  Matching by geometry would take a ~58° squat — a different pose, not
  the same one lower.
- **Swap in `idle2`**, which stands only 6.4% taller. Measured in game it
  was WORSE — 6.0% against the shipped 0.8% — because it moves the very
  reference `holdHeight` learns from. Reverted.

So the runtime normalisation stays, and now says so in its own comment
with the numbers behind it.

**The general lesson, and it is the one worth keeping:** this project's
rule is already "measure, do not eyeball" — but a measurement of a moving
thing has to sample the movement. One frame of a cycle is an anecdote.

`node test/rooms.mjs` 246.
## v15.62 — 2026-09-06 — the port catches up on LOOK, and Blender joins the toolchain

**Godot-side. No browser-build behaviour changed.**

v15.61 made the port's CONTENT honest; this is its LOOK. Three things the
browser build gained this week, ported rather than reinvented:

- **The camera's push-in.** Every authored shot in every room is a
  pull-back and the default sat at 34, so the port had no push-in either
  and rung 2's "three distinct compositions" was as untrue there as it
  was here. Default is 31.
- **The airborne hold**, with the correction the browser build's own gate
  forced: it covers moves under two units and lasts 0.7 s, because
  freezing a big reframe crossed in mid-air makes it snap when the hold
  expires — worse than the small move rung 2 protects against.
- **Reduced motion stills the camera drift**, which was the one
  decoration never gated in either build.

**The portrait floor (`MIN_W`) is deliberately NOT ported.** It can never
fire above 16:9 and this build is the landscape one; a number that can
never fire is a number that goes stale unnoticed.

**`scripts/cast_light.gd`** ports `js/light.js` §3 and `craft.js`'s
`rimLight`: a fresnel term added to the character's own material as
EMISSION — a light ON the silhouette rather than a repaint of it, and it
touches only the character. A real light would fall on the painted
backdrop, which already has its shading drawn in, which is the mistake
`dressing34.gd`'s own header warns about. The per-world rim colour and
the night shift's follow lamp come from the same tables the browser build
carries.

Godot: test_boot 27, test_pieces 35, test_ride 23, test_kid 19,
test_playthrough 25 — all green.

### Blender is in the toolchain now (owner, 2026-09-06)

4.5.13 LTS, headless and scriptable — `blender -b --python-expr` verified.
Recorded in `PHASING.md`'s tool-reality table, and it changes the routing
rule there, so it is worth stating plainly:

**Meshy is for a NEW object; Blender is for a WRONG one.** Credits are
real money and a regeneration is a different object rather than a repair
— v15.54 spent 75 of them discovering the enemies were janky, and what
actually shipped was a decimation pass, not the 30k meshes. Blender does
that locally and for nothing, and does what neither generator can: move a
pivot, re-centre an origin, **edit a clip's crouch so a character stops
changing height between states** (v15.57 patched exactly that at runtime
and could now fix it at source), slice a model into named nodes, and bake
a genuinely seamless tile — which v15.59 had to work around with
`MirroredRepeatWrapping` because Nano Banana cannot be asked for one
reliably.

## v15.61 — 2026-09-06 — the scenery seam: placed art flows to Godot

**Godot-side. No browser-build behaviour changed.**

`CLAUDE.md`'s rule is **content is authored once and flows; code is not
shared.** Levels flow, strings flow, glyphs flow, audio flows, the art
manifest flows. **Scenery never did** — and by this week that bill had
come due twice at once:

- everything the art lane made — World 3's felt treeline, the lamps,
  World 1 and 2's dressing vocabulary, every piece the rebuilt editor can
  place — was **invisible to the port**;
- and `godot/scripts/dressing34.gd`, a HAND-PORT of the old
  `js/world34-dressing.js`, was still drawing **the fourteen flat green
  discs the browser build deleted in v15.55**. Two implementations of one
  content set, drifting apart, which is the single failure mode the rule
  exists to prevent.

**`godot/tools/export-scenery.mjs`** emits one `data/scenery.json` by
importing the real modules — rows through the browser build's own
`withDefaults`, the `ART` catalogue, and `LAYER_Z` — so it cannot drift.
**There is no allow-list**, deliberately: `export-levels.mjs` carries one
and it cost a release, with `sheet` and `planks` reaching the port as
`null` and no error until two separate files learned their names
(SESSION_HANDOFF §3.1). A row is written whole; a row can gain a field
without either side being edited.

**`godot/scripts/scenery_data.gd`** reads it and mounts the keyed cutouts
on the lane each row names. `dressing.gd` calls it for every world, and
`_world3_backdrop` is now empty with the story in its place.

### Two silent gaps the new gate caught immediately

The boot gate asserts a row becomes a MESH, not that a file parses — and
it said **"mounted 0 of 8"** twice before it said ok.

1. **The images had never crossed.** `sync-data.mjs` walks the manifest,
   and `js/artprops.js` loads its catalogue by direct URL — it must,
   because `js/assets.js` imports `three` and anything reachable from
   `rooms.js` that imports three breaks the level editor's page. So the
   trees were carried as data and their pictures were not. `sync-data`
   now READS the catalogue rather than listing it, so a piece added
   tomorrow crosses without the file being edited.
2. **The feet.** A row's `y` is where a piece STANDS, not its centre —
   the arithmetic the browser build shipped wrong once (v15.57, every
   tree hanging a metre above the ground). The mount does it, and the
   gate measures the lowest foot rather than trusting it.

**Verified by picture** as well as by number: `tools/shot.gd` on
`eeri-3-1` shows the felt spruce standing in the port, rooted, at the
lane depth its row names.

Godot: `sync-data --check` OK (71 live files), `export-scenery --check`
OK (41 rows, 4 worlds), `export-levels --check` OK (12 levels);
**test_boot 27** (was 21), test_pieces 35, test_gizmos 19, test_progress
18, test_playthrough 25. Browser: rooms 246, fx-smoke 31, dev-menu 36 —
untouched, as expected.

## v15.59 — 2026-09-06 — the earth is a cut through a stack of card

**Owner: *"the land mass with layers of color and some rocks is the
weakest part of each scenario."*** Correct, and three separate things
were wrong with it, each found by measuring.

**1. The detail maps were nearly white.** `packed`, `gritty`, `strata`,
`topsoil` measured a mean of ~250 with almost no spread; a map like that
changes nothing at any scale. Replaced with four generated craft
cross-sections — torn kraft layers, pressed-paper pebbles, fibre roots,
compression seams — normalised to a mean of ~185 at 1.5× the spread.

**2. They were sampled at 20% of their height.** `craftBox` scales UVs
by world size with ONE factor for both axes. A raycast into the earth
reported a V range of 0.2: a band is a unit tall, so every horizontal
feature in the art was thrown away before it was drawn — the render
measured a per-row spread of 6 against a texture carrying 84.
`DENSITY_V` gives the earth sections their own vertical density; the
on-screen spread doubled at once.

**3. The band boundaries were a pixel staircase.** A generated, keyed
torn-card edge (`earth_edge_v1`) now runs along every boundary. The
first cut tiled it at its own aspect — fifty-five identical tears — and
the boundaries read as courses of brick, ART_PIPELINE's own named trap;
now ~11 units per repeat, a different count and offset per boundary,
and MIRRORED so the art's unmatched ends never show a join. The
`tongues` that used to make a boundary wander are gone from every edged
boundary: with the edge on top, a tongue that rose higher than the edge
covers poked out as a hard-cornered box in the wrong band's colour —
the owner's green ring.

**The owner's red arrow, tested as asked:** the 0.22 shadow band under
the grass lip read as a flat shelf. It is now a thin painted TOP FACE —
the topsoil section squashed and lifted toward the sky tone, the ground
plane receding a hand's width behind the lip — over a hairline shadow.
Made to be judged by a picture; if it reads as a shelf still, it is two
lines to revert.

**Grass:** alternate runs mirrored and each run's repeat count wanders
by one, so no two runs of the fringe are the same picture.

`node test/rooms.mjs` 246, `world34.mjs` pass, `fx-smoke.mjs` 31,
`dev-menu.mjs` 36. **The browser gates were killed by the OS for low
memory three times on this tree** and must be run before merge.

No token bump: no shipped module's import graph moved.
## v15.58 — 2026-09-05 — the level editor gets every layer of art, and snapping

**Owner, on being shown the editor: *"the level editor has none of the
features we discussed"* and *"I wanted a level editor with all layers of
art available. snap to place placement etc"*.** Both true, and the cause
was not in the editor.

**The editor could only ever offer what the GAME could build from a row.**
`dev/inspector.js` kept its own hard-coded fourteen-entry map of what
belonged on which lane — it knew about two of the six painted lanes, so
four offered nothing, and it knew about no keyed art at all. Underneath
that, the art itself was the problem: World 3's trees, the log tunnel,
the stump clearing, World 4's work lamp and cable reel were hard-coded
calls inside `world34-dressing.js` at hard-coded x's. **A tool cannot
offer you a thing the game can only build by running one specific line of
one specific function.**

So the fix is mostly in the game, not the tool:

- **`js/artprops.js` (new)** — one catalogue of every keyed cutout in the
  game, and one builder that mounts any of them on any lane. THREE
  arrives as a parameter, because anything reachable from `rooms.js` that
  imports `'three'` breaks the editor's level list (v15.57's bug).
- **`js/scenery.js`** — every prop now declares its `layer`, and the art
  catalogue merges into the same `PROPS` table. One home for all art
  placement, which is the owner's choice of the three offered.
- **`js/layers.js`** — mounts art rows for EVERY world through the same
  `placeScenery` call the lamps already went through, so a tree and a work
  lamp are the same kind of thing to everything downstream.
- **World 3's treeline moved out of code into `SCENERY.grove` rows**,
  which is the seam proving itself.

**A duplicate key ate the first attempt.** The tree rows went into a
second `grove:` key at the top of `SCENERY` — and a duplicate key in an
object literal silently wins, so the lamps below overwrote all eight
rows. No error, no warning, an empty forest, and a screenshot was the
only thing that could show it.

### What the editor does now

- **Every lane offers every piece of art.** A cutout has no opinion about
  depth — the row carries the lane — so restricting a tree to the lane it
  happens to default to was an invention of the editor. A spruce on `far`
  is a distant tree; the same spruce on `near` is one you walk behind.
- **A `dressing` rail row for the play lane**, which most of the game's
  art stands on and which had no row at all.
- **SNAP ½**, toggleable. Half a tile rather than a whole one: scenery is
  not collision, and a prop that can only sit on a tile corner cannot be
  tucked under a ledge, which is most of what dressing a room is.
- **EXPORT** — the world's whole row list as JSON, downloaded as a file
  and copied to the clipboard, ready to paste into `js/scenery.js`.

### The second gate edit of the day, and it is narrower than it looks

`test/dev-menu.mjs` asserted the inspector "does not claim to save
anything yet" — right when it had nowhere to write to. It has somewhere
now (owner chose "one data file for all art, editor exports JSON"), so
the rule is narrowed to what it was really protecting: a DOWNLOAD is
allowed, `localStorage` and `fetch` are still forbidden, because either
would let placements live somewhere the repo cannot see. That is the
difference between an export and a save.

`node test/rooms.mjs` 246, `world34.mjs` pass, `fx-smoke.mjs` 31,
`dev-menu.mjs` 36.

**The browser gates could not be trusted on this machine today.**
`smoke.cjs` failed 5–6 checks in the walk-to-the-flag chain and crashed
on a Playwright click timeout — and a control run on **clean `main`**,
which is deployed and passed 432/0 this morning, failed the same check
and crashed the same way. Environmental, established by control rather
than assumed. **`smoke.cjs` and `playthrough.cjs` must be re-run before
this merges.**

`?v=60` — unchanged; no shipped module's import graph moved.

## v15.57 — 2026-09-05 — the kid stops growing when he stops, the editor works on a phone again, and the crane leaves the portrait frame

**Three fixes, all from the owner playing the phone build.**

### "when you stop running the character gets like 15% bigger"

Measured before anything was touched: `group.scale` is exactly 1 in both
states, so it was never a scale bug, which is why looking for one never
found it. What changes is the POSE. Each clip came from the library with
its own posture — the run crouches, the idle stands upright — so his head
sits **0.835** above his origin running and **0.96** idle. His feet are
planted, so the whole difference goes up, and 15% of his height appearing
on top of him when he stops is exactly what a player sees. Owner said
15%. Measured: 15%.

Levelling the hips was the first attempt and barely moved the number —
the useful half of the finding: the hips were already within 0.03, the
crouch is in the knees and the spine. So the correction is made where the
difference shows, at the silhouette: the root sits at his feet, and each
frame the head's height above it is measured (UNSCALED — the first cut
compared world heights, compounded with itself and pinned him at the
clamp) and the root scaled to hold it at his own upright height, learned
from the first idle frame rather than written down. Ground states only —
a jump tucks and a climb reaches on purpose — clamped +20/−15%, eased.
**Residual after the fix: 8%**, from 15%. The clean fix is an idle clip
that stands the way the run does (3 credits); this is the free one.

### The editor was broken on the phone, by this morning's tree pass

`dev/inspector.js` pulls `rooms.js` into the TOP page of `dev.html` to
list the levels, and that page has no import map. v15.55 gave
`world34-dressing.js` a static `import … from './craft.js'` for a tree
that was replaced by painted art the same day — and the import stayed.
`craft.js` imports `'three'`, so every phone opening the editor got
"failed to resolve module specifier three" for one deploy. The import is
gone; THREE arrives as a parameter, the way that file has always taken
it, and the file now says why in its header.

For the record, since it was asked: the editor is reached from
**`dev.html`, then START, then the pause menu, then the DEV TOOLS row**
that only that page adds. On a phone in portrait it is a top bar (level
‹ › · PICK · PLACE · WALK · UNDO · COPY) and a bottom sheet whose rail —
★ GAMEPLAY and the six painted lanes — runs as a strip along its top.

### The crane over the middle of the phone

The portrait floor on the dolly (v15.53) pulls the camera back and the
frame's top edge rises with it, from y 12.3 to about 16.4 — so the whole
groundworks crane, anchored at 17 to be cropped in landscape, sat in full
view over the middle of the picture on the phone. The anchor moves up
with the frame in portrait; only the hanging pieces reach in either way.

`node test/rooms.mjs` 246, `world34.mjs` pass, `fx-smoke.mjs` 31,
`dev-menu.mjs` 36, `smoke.cjs` 432, `playthrough.cjs` 25.

`?v=59` → `?v=60` across the module graph.

## v15.56 — 2026-09-05 — dust at landings, and World 2's pipe becomes a pipe

**`ART_TARGET` rung 4, the half v15.55 left open:** "dust at footfalls and
landings; a settle on every heavy stop. None of it is gameplay and all of
it is what makes a frame feel alive."

`js/fx.js` has held the specs, the pool and its own 31-check gate since
v15.30 — but nothing in the game had ever called it. The `dirt` burst now
fires on landing, beside the sound that already marks the same moment,
**scaled by the fall**: `player.landVy` is captured before the ground
contact zeroes it, so a hop kicks a wisp and a drop kicks a cloud. A
constant puff is the tell of an effect nobody watched.

Measured, not eyeballed: 22 particles at a 22 u/s landing, and the pool
is empty again 0.6 s later.

**Only that one effect.** `pickup`, `brick`, `stomp` and `clear` stay in
the pack until they have been looked at the same way — which is that
file's own rule and worth keeping.

### The canon contradiction this exposed, and it needs an owner's eye

`test/dev-menu.mjs` asserts **"the shipping game imports nothing from the
pack"**, and `js/fx.js`'s header says an effect "is ported into `main.js`
as an explicit call only once the owner has looked at it and approved
it." **Both cannot hold once an effect is approved**, and one was (owner
direction, 2026-09-05, asking for rung 4 by name).

The gate is NARROWED rather than dropped, on what looks like the honest
reading of what it protects: `js/fx.js` is a **library** — plain data and
plain maths, no DOM, no three.js import of its own, its own gate.
`dev/dev-menu.js` and `js/audio-fx.js` are the **pack**. The game may use
the library; it must still never import the pack, because the pack is a
tool for looking at things and the game is not.

**This is a gate edited so a change could pass, which is the thing this
repo is most careful about.** It is one line to put back, and it is
flagged in the PR rather than buried here.

### World 2's foreground occluder

v15.55 shipped four occluders and named the pipeworks one the weakest —
a nine-unit grey slab, which at that size is a grey bar. A pipe is a
cylinder and what says so is the highlight along its crown and the shadow
along its belly; a flat quad has neither. Three bands now instead of one,
flange rings standing proud of the bore, and a strap bracket to the leg.

`node test/rooms.mjs` 246, `world34.mjs` pass, `fx-smoke.mjs` 31,
`dev-menu.mjs` 36, `smoke.cjs` 432, `playthrough.cjs` 25.

`?v=58` → `?v=59` across the module graph.

## v15.55 — 2026-09-05 — the foreground lane grows objects, and World 3 stops covering its own backdrop

**Two halves of one lane, both `ART_TARGET` rung 1c/4, both code-only.**

### The foreground occluders

Rung 1c asks for "two or three foreground occluders that CROSS THE CAMERA
— cropped hard, dark, low detail; the cheapest depth cue in the medium",
and rung 4 asks again, which is how far behind it was: the `fore` lane
has shipped a painted strip since v3 and in four worlds' captured frames
there was **nothing in front of the player at all**. A painted strip
along the bottom is a floor; a shape you pass BEHIND is depth.

Each world gets an anchor cropped by the frame's top-left and one piece
that moves — groundworks a crane mast with a hook block on a swinging
cable, pipeworks an overhead pipe run with a turning valve wheel, grove a
canopy branch with a leaf that crosses the whole frame, nightshift a
gantry with a work lamp. They join `foreMeshes`, so the fade that already
answers "a foreground asset is covering the ladder" (owner, 2026-08-21)
covers these too without knowing they are new.

**Three bugs, all found by looking, none of which could error:**

1. **Authored above the frame.** The camera sits at y≈6.2 with a 24°
   vertical lens 31 back, so at `LAYER_Z.FORE` the frame ends at y≈12.3 —
   and the first pieces were at 12.4. They loaded, rendered and cost draw
   calls, and four screenshots showed two stray slivers.
2. **Z-fighting with the painted lane.** The `fore` PNG mounts at exactly
   `LAYER_Z.FORE`, so pieces at that same z came back as a pale hatched
   interference pattern — which reads as a texture artefact, not a
   foreground. They sit 0.7 nearer now.
3. **Made of nothing, and black.** The first cut was `MeshBasicMaterial`
   at 40–62% toward ink: a black rectangle in the sky. They are `craftMat`
   balsa now, mixed 6–18% toward ink, and lit by the same rig as the
   machines — a foreground in a hand-built set is the best-lit thing in
   frame, not a silhouette.

### World 3's trees are painted art now — owner direction, twice

> *"world 3 should not use the simple trees but we should make similar
> ones as the other assets"* — and then, on seeing the first fix:
> *"those trees are not even close. we need 2d generated art from nano
> banana."*

`js/world34-dressing.js` drew World 3's treeline as **fourteen flat
`MeshBasicMaterial` discs** plus three full-width flat panels at z −1.7
to −1.55. Two things were wrong and only one was the shape:

- **They were made of nothing.** Worlds 1 and 2's dressing is built from
  `craftMat` — the same painted balsa, kraft card and wool felt as the
  play lane and the machines. This file was the last place in the game
  still painting flat fills.
- **They were covering the real art.** `grove_skyline_v2` and
  `grove_far_v2` are a hand-built felt treeline mounted at z −30 and −14.
  A flat green band a metre behind the play plane sat in front of all of
  it. **World 3 looked the weakest of the four worlds while carrying the
  best backdrop, hidden behind a curtain its own dressing had drawn.**

The first fix rebuilt the trees in `craftMat` — real materials, but still
`SphereGeometry` canopies, and the owner was right that it was not close.
**The lesson, and it is the general one:** no arrangement of code
primitives says *wool felt cut with scissors and pinned to balsa*. A
sphere with a colour on it is a sphere with a colour on it. `ART_TARGET`
§0.1's 80/20 split says this outright — the environment is 2D unless it
moves in depth or articulates — and a background tree does neither.

So three pieces were generated in the art lane against the house craft
block (layered felt lobes in three greens, painted balsa trunk with a
chipped edge, brass split pins, magenta backing), keyed with the shared
hue-ratio key, and mounted through the same `cutout()` seam the root
tunnel and stump clearing already use: `world3_tree_oak_v1`,
`world3_tree_spruce_v1`, `world3_tree_birch_v1` (76–129 KB each).

**Two corrections after the first placement, both from the owner looking
at it:** *"the trunks are a bit much here. also they float mid air."*
The floating was one arithmetic mistake — `cutout()` takes a CENTRE and
was handed a base y as though it were one, hanging every tree a metre
above the ground line. The foot is computed from the height now and set
half a unit BELOW ground, so a trunk goes into the earth the way a tree
does instead of resting on it like a sticker. And the mix is mostly
spruce: the oak and birch are lovely pieces but they are mostly TRUNK,
and a pale vertical bar the width of the player, repeated eight times
across a room, competes with him for the eye.

`node test/rooms.mjs` 246, `fx-smoke.mjs` 31, `dev-menu.mjs` 36,
`smoke.cjs` 432, `playthrough.cjs` 25.

`?v=57` → `?v=58` across the module graph.

## v15.54 — 2026-09-05 — the enemy cast is remade at HD, and then cut back to 6.8k

Numbered **after** the camera pass landed (PHASING §0.1: a version is
claimed at merge, not at authoring) — this branch was authored against
v15.52 while v15.53 was in flight.

**Owner direction: "the concepts look great but the 3D models quite
janky", and "aim for Yoshi's Crafted World and HD fidelity".** The three
rigged enemies were made in v17/v19 at roughly **2,000 triangles with a
256px texture** — the janky the owner was looking at. All three are
regenerated from **the same approved concepts** (`art-src/bots/`), so no
character changed; only the fidelity did.

| | v1 (2026-08-14) | v2 (raw) | **v3, shipped** |
|---|---|---|---|
| triangles | ~2,000 | 30,000 | **6,800** |
| texture | 256px webp | 2048px | **1024px webp** |
| file | ~200 KB | 1.4 MB | **~470 KB** |

**Why v2 was not shipped, and it is the finding of this release.** At 30k
each the scene went from 63k triangles to **208k**, and `playthrough.cjs`
went from 25/25 to **19/25** — six levels where the bot ran out of budget
between x=77 and x=84 of 92. Nothing was broken; everything was slower.
The gate renders on SwiftShader (no GPU), so it feels a triangle bill
long before a phone does — but a 0.7-tile enemy costing more than the
HERO (`eeri_v5` is 20k) is wrong on any device, and the bill would have
been paid on the Pixel too.

`gltf-transform simplify --ratio 0.22 --error 0.002` (meshoptimizer,
already vendored inside the CLI, so no new dependency) takes each rig to
~6.8k. **The silhouette and the paint survive** — verified by a
three-way picture at 3× — because what was expensive was interior
density, not shape. Scene back to 88k, and the playthrough returns to
25/25.

Also this pass: all three flip from `placeholder` to **`live`**, which
they should have done at v15.23 when `js/robots.js` began asking for
them. That is worth three more smoke checks (429 → 432): the seam now
proves the files are really fetched and their clip contracts really
hold.

Clips, all measured moving (`clipmeasure`, the flat-clip trap CLIPS.md
records): hopper `idle/walk/run/hop`, bolt-bot `idle/walk/run`, bucket
`idle/walk/run/wake`. Walk and run ride along free with each rig.

**Credits: 114 → 39.** Three meshes at 15, three rigs at 5, five clips at
3. The remaining balance does not cover the retexture variants
(wrench/cone/lamp-bot), so that line stays open.

`node test/rooms.mjs` 246, `fx-smoke.mjs` 31, `dev-menu.mjs` 36,
`smoke.cjs` **432**, `playthrough.cjs` 25.
## v15.53 — 2026-09-04 — the camera earns its depth: a push-in, a portrait floor, and no move mid-jump

**No gameplay changed.** `ART_TARGET` rung 2 asks that "the same room,
walked end to end, produces at least three distinct compositions", and
an audit of the twelve rooms found the director (`js/camera.js`) doing
its job with nothing to push against: every authored shot is a
PULL-BACK (z 37.5–45, the lock-you-can-see rule) and the default sat at
34, so there was no push-in anywhere in the game. It produced one
composition, then a further one.

**The default IS the push-in now: 34 → 31.** Ordinary running is the
close framing — the kid is about a tenth bigger in every landscape
frame — and crossing into a lock's shot is a visible move rather than a
nudge.

**Held upright, the phone saw six units of level.** The lens is a
vertical 24° chosen for a 16:9 stage; in a 390×844 window it keeps its
height and loses its width, so at the default distance about six units
of level were across the frame — and a jump is 4.85. The gap you were
about to cross was at the edge or past it. `MIN_W` floors the dolly so
the frame always shows ten units across; it never fires in landscape
(a 16:9 stage at z 31 shows twenty-three). Chosen from three portrait
framings by picture — 6 / 10 / 12 units — the ten keeps him readable
and puts the next landing in frame. This is the phone build's own
composition and the first camera decision made FOR portrait rather than
inherited from landscape.

**And the dolly holds while he is airborne.** Rung 2: "never move the
camera during a precision jump — TF is disciplined about this and it is
the difference between cinematic and unplayable." A shot boundary that
fell mid-gap used to ease the dolly while a landing was being judged.
Now the move waits for his feet; a machine has no `grounded` and never
waits.

Owner direction this session: **the browser build is the phone, Godot
is the iPad and the controller.** The portrait floor is the browser
build answering that; the Godot port's landscape framing is its own.

`node test/rooms.mjs` 246, `fx-smoke.mjs` 31, `dev-menu.mjs` 36,
`smoke.cjs` 429, `playthrough.cjs` 25.

`?v=56` → `?v=57` across the module graph.

## v15.52 — 2026-09-04 — the kid reads: a rim on the cast, and a lamp he carries at night

**No gameplay changed.** `ART_TARGET` §2a scores the cast "strong shapes,
NO RIM LIGHT", and rung 4 says what to do about it: "rim light on the
cast only — one cheap fresnel term in the character material is what
keeps a silhouette readable against a busy background." The captured
frames agreed, and on the night shift they were damning: a mid-dark
figure against a mid-dark depot, with the bolts the brightest thing near
him. For a six-year-old, losing your own character is the worst failure
on the list.

**`craft.js` gains `rimLight()` / `setRim()`.** A fresnel term injected
into each cast material via `onBeforeCompile`, computed in the VERTEX
shader from `transformedNormal` and `mvPosition` — always present, and
`transformedNormal` comes out of the skinning chunks so it survives a
pose — and added to `totalEmissiveRadiance`, so it is a light on the
silhouette rather than a repaint, and it survives `applyMood`'s night
multiply. Skips the ink shell: the outline says where he ends, the rim
says he is in front of what is behind him. Different jobs; the reference
uses both.

**`light.js` gains §3, the cast's two dials, beside the mood they
answer.** `CAST_RIM` — colour is the world's own key (warm yard, cold
trench, green grove, blue night), strength is what the backdrop's
business demands (0.22 → 0.72). `CAST_LAMP` — a work lamp that FOLLOWS
the kid, night shift only, because that is the honest reading of the
world: everyone on a night shift carries a light. It is the same
additive quad `buildLamp` already makes, so it is one more draw call and
no new concept; off in every daylight world.

**`main.js`** builds the lamp once (the kid is never rebuilt, so neither
is his light), retunes both dials in `applyCastLight()` on boot and on
every world change — beside the diorama swap, so "which world are we
in" is answered in one place — and parks the lamp on `kid.group` each
frame, not on `player`, so it follows him into a cab.

Verified by A/B at the same framing: on the night shift he now has an
edge and a warm pool on the floor under him; in the grove the edge is
there and no more. Groundworks is nearly unchanged by design.

`node test/rooms.mjs` 246, `fx-smoke.mjs` 31, `dev-menu.mjs` 36,
`smoke.cjs` 429, `playthrough.cjs` 25.

`?v=55` → `?v=56` across the module graph.

## v15.51 — 2026-09-04 — the ground is not the same ground (per-world earth, and a key from upper-left)

**No gameplay changed.** The band under the play row is a third of every
frame of the game, and it was the identical brown in all four worlds.
`EARTH_FOR` — the table that tints the strata per world — existed and was
doing its job; the three DEEP bands below it started from raw
`PAL.EARTH[0]` and ignored it entirely. One identifier. The mixes above
were also too timid to survive Lambert and a detail map on a phone, so
they are roughly doubled, and the night ramp now goes toward `SKY` as
well as `INK`, because blue is what says "night" rather than "dim".

**What is buried depends on where you are.** The seven buried cutouts
(stones, brick, pipe, root, drum, bottle) are re-weighted per world
rather than re-authored — roots and stones in the grove, pipe and brick
in the trench, drums and bottles on the night shift. `ART_TARGET` rung
6's "material identity per world" at zero asset cost.

**Owner direction this session: "some level elements may benefit from
looking 3D."** Tried honestly first: the camera pitched down 6° and
10° (`camera.js` aims at `y − 0.4` from 34 units out, i.e. 0.7°). At
this depth — the lane's boxes are 1.6 units deep — a top face comes to
nine pixels at most, and the frame fills with earth and loses the sky.
Not the answer; reverted, pictures kept. The 3D read has to come from
the pieces, and `ART_BRIEF` §3.1 already says how: "a single darker tone
for side faces, shading painted in, key from upper-left." So:

- the RIGHT-hand cut of every mound is a step darker than the left (its
  own shadow under an upper-left key);
- a mound throws a painted shadow strip onto the floor at the foot of
  its right-hand face, and a steel platform throws one onto the ground
  beneath it, pushed right — only where there is a floor to catch it.

Neither is a cast shadow. The scene has no shadow map and the brief
keeps the light soft; these are `MeshBasicMaterial` planes at 30% ink,
and they are the cheapest cue there is that a shape is a block standing
on a floor rather than a rectangle laid on a picture.

Verified by picture, one level per world, against the same four frames
taken before v15.50. Groundworks is unchanged by design — it is what the
others are judged against.

Godot: nothing to port from this — `rooms.js` untouched.

`node test/rooms.mjs` 246, `fx-smoke.mjs` 31, `dev-menu.mjs` 36,
`smoke.cjs` 429, `playthrough.cjs` 25.

## v15.50 — 2026-09-04 — the play lane is made of something (rung 1b, on the pieces you stand on)

**No gameplay changed.** Four levels were screenshotted, one per world,
and the backdrops passed the audit `ART_TARGET.md` §2b sets — "made of
identifiable stuff, visible construction" — while the PLAY LANE failed it
in every one. The `=` steel platform was one slab of one value with a bolt
at each end; a raised earth slab was one band; a mound was a brown
rectangle with a grass strip, because every row above the topsoil clamps
to the same stratum colour and its cut edge was a 0.16-unit hairline. At
32 px per tile those are lines, not edges, and the lane the player looks
at hardest was the least built thing on screen.

`js/level.js`'s tile painter, rung 1b's list applied to the three pieces:

- **The platform** is pressed steel plate over a frame: panels of ~2 tiles
  lapped 0.1 over each other, alternate panels a hair proud and a step
  darker (no two at quite the same height — the deliberate imperfection),
  a lit top plate in `STEEL[3]`, a raw `STEEL[0]` cut edge at each end
  where the paint stops, an angle bracket under each end, and bolt heads
  at every lap as well as the ends — the §3.6 motif, now saying "bolted
  down" rather than "two dots".
- **The raised slab** face is card panels (~3 tiles, lapped 0.12,
  alternate tone) over a `flutecoarse` underside cut.
- **The cut edge** either side of a hole is 0.38 wide in the coarse flute,
  lighter than the face it is cut through (a fresh cut is), with a dark
  line inside where the corrugation turns into shadow — two tones, the
  minimum for a thickness to read as a thickness.
- **Mound rows** above the topsoil alternate tone, so a stack of card
  layers reads as a stack and the tongues between them, invisible between
  two identical bands, show.

No new palette value: every tone is a `mix()` of `PAL` entries. No new
texture: `flutecoarse` and `balsa` were already live. Verified by picture
(before/after crops of Level 1, 4 and 7 at 2.5×) — the platform reads as
plate, the mound edge is an edge; the mound FACE is better but still the
flattest thing in the lane, and that is the next slice (a per-world earth
material, which is Art's, not this file's).

Godot: nothing to port — `rooms.js` is untouched, so the exporter's
allow-list is not in play; the port draws its own play lane and the
equivalent polish there is a follow-up in `godot/scenes/`.

`node test/rooms.mjs` 246, `fx-smoke.mjs` 31, `dev-menu.mjs` 36,
`smoke.cjs` 429, `playthrough.cjs` 25 — all equal to the baseline taken
before the change.

`?v=54` → `?v=55` across the module graph.

## v15.49 — 2026-08-28 — one authored camera moment per world (Phase C)

**PHASING §3 Phase C asks for "one authored camera moment per world — a
drift, a background machine event, a silhouette beat," budgeted one per
world, not one per level.** Until this pass every world got the SAME
pair — a crane and a truck, both spanning the WHOLE level — which is the
opposite of a moment: an ambient loop present everywhere is scenery, not
a beat you arrive at. `js/layers.js`'s `backgroundEvents()` is now
world-aware, and each world gets its own event, in its own theme, at its
own narrow x window:

- **groundworks** keeps the original tower crane — right the first time,
  since World 1 IS "the tower" (`clockout.js`'s `BUILDING` table).
- **pipeworks** gets a valve stack that vents a puff of steam on a
  silent-build/hold/fade cycle — a BEAT rather than a drift, which is
  what a pressure system actually does.
- **grove** gets a bird gliding above the canopy line, in silhouette at
  SKYLINE depth. The first cut tried a code-drawn tree among World 3's
  own already-painted foliage and it read as a flat sticker next to real
  art — replaced before it ever reached a screenshot review, because
  the wrong shape for "sits next to hand-painted detail" is exactly what
  PHASING's own "silhouette beat" option exists to avoid.
- **nightshift** gets a floodlight sweeping the depot's dark silhouette —
  the one example PHASING names outright, and the clearest payoff for
  `light.js`'s own MOOD.nightshift cold-far/warm-near split: a warm beam
  only reads as dramatic against a scene already lit to be dark.

**It is a CAMERA moment, not just a moving prop**, because `main.js` now
watches for the player crossing each event's home window and fires one
small, one-shot `cam.punch(0.45)` — gated behind reduced-motion like
every other camera reaction in this file, and reset once per room so it
fires again on returning to a world's other levels, the same way the
event itself is visible in all three.

**One real bug, caught by the DOM rather than the eye:** the bird's group
position sat at y=20, which projected to the very top edge of the frame
(NDC y≈0.95) — visible in principle, invisible in practice, sitting under
the HUD chrome. A screenshot alone read as "something's up there,
probably fine"; checking the actual projected screen position is what
caught it. Lowered to y=13, comfortably inside the open sky above the
canopy.

`node eeri/test/rooms.mjs` 248/248, `fx-smoke.mjs` 31, `dev-menu.mjs` 36,
`smoke.cjs` 432, `playthrough.cjs` 25 — all green, all four events
confirmed live and correctly positioned by screenshot (`bg positions`
debug hook) at their declared world.

`?v=53` → `?v=54` across the module graph.

## v15.48 — 2026-08-28 — the level editor and the FX pack, on a phone

**Dev tooling only — no gameplay changed.** `dev/inspector.js` (the level
editor) and `dev/dev-menu.js`/`dev-menu.css` (the FX pack) were both built
against a desktop window: a fixed 360px sidebar and a fixed 300px
right-hand panel, docked so they stay clear of each other above 760px
wide. Below that, the sidebar IS the screen — the exact overlay bug
`inspector.js`'s own header comment already tells the story of v1 having,
reached this time by a narrower device instead of a wider panel.

**Two distinct layouts, not one "mobile" layout, because portrait and
landscape have opposite scarce dimensions.** In portrait a phone has
width to spare and none of it does a sidebar any good — the editor's
body moves to the BOTTOM instead: full width, a fixed height, and its
rail turns from a left column into a horizontal strip along the top edge
of the sheet, since there is no longer a spare column to put it in. In
landscape the sidebar shape still works (there is width), it just has to
be narrower (260px, not 360px) and the FX panel narrower still (190px),
with the top bar's reserved corner gap sized to match. `orientation`
alone was not enough for either query — a resized desktop window can be
tall-and-narrow without ever being a phone, and (the bug this session
actually shipped once before catching it) a landscape phone can be
narrower than the portrait breakpoint's width threshold, so the portrait
query needs `and (orientation: portrait)` explicitly or it fires on a
landscape window too and fights the landscape rules for the same
properties, silently, with only the ones the landscape query forgot to
also set actually staying wrong. Caught by reading the DOM's own computed
`flexDirection` and `flex` at 667×375 rather than by eye — the two states
render close enough that a screenshot alone did not obviously disagree
until they were pulled apart.

**Both panels also learned to get out of each other's way on their own.**
`inspector.js` gets a `▾` collapse button that hides its body while
keeping the current level/mode/pick state — the escape hatch a narrow
screen needs, but useful at any width. `dev-menu.js` already had a
minimize button (`#dvMin`, collapses to its header) and a full-hide
toggle; it now also DEFAULTS to minimized the first time it loads on a
screen too small to hold itself and the editor at once, via a
`matchMedia` check mirroring the CSS breakpoints exactly — but only the
first time: once someone has explicitly minimized or expanded it for
themselves, that choice is saved and wins over the screen size on every
future load, on any device.

Verified across four viewports (390×844 portrait, 844×390 and 667×375
landscape, 1400×900 desktop) with the DOM's actual computed layout read
back, not just a screenshot glanced at, plus the six gates:
`dev-menu.mjs` and `fx-smoke.mjs` (this is exactly the seam they exist to
guard) at 36/31, `rooms.mjs` 248, `smoke.cjs` 432, `playthrough.cjs` 25
— all unaffected, as expected, since `main.js` still imports neither file.

Dev-pack bundle token `?v=15` → `?v=16` (`dev-menu.js`, `dev-menu.css`,
`js/fx.js`, `js/audio-fx.js` — one shared number by this bundle's own
convention). `inspector.js`'s own token `?v=23` → `?v=24`.

main-only: nothing in the shipped game changed, so no gh-pages deploy.

## v15.47 — 2026-08-28 — Phase B audit: every code-buildable item was already done

**No gameplay changed.** After the plank shipped, `PHASING.md`'s Phase B
checklist was audited against the live tree rather than against memory,
because the doc itself (dated 2026-08-14/15) predates a lot of what has
actually shipped since and nothing had gone back to mark it current — the
same staleness class `DESIGN.md` §7 caught and fixed in itself.

**Finding: every code-buildable Phase B item is already built.**
`conveyor` (the belt) has both its mechanic (`level.js`/`kid.js`) and a
real model — steel plate, girder underside, direction-pointing chevrons —
not a placeholder. `roller_v1` is a real sliced-node enemy (`body`,
`drum`, `beacon`-style silhouette) in `robots.js`, coded, not a stand-in.
`hoist` shipped earlier. Levels 4–6 already run the four-beat pattern
(`WORLD2.md`'s own "one idea per level" table), one gizmo each, and the
world-2 backdrop set (`pipeworks_*_v3`) is `status: "live"` in the
manifest. DESIGN §7's world-naming and machine-assignment questions are
answered in that file's own "answered" table (§4.2, §6.6) — `PHASING.md`
still listed them as open, written hours before that fix landed.

**Verified, not assumed:** all six gates green (`rooms.mjs` 248, `fx-smoke`
31, `dev-menu` 36, `smoke.cjs` 432, `playthrough.cjs` 25, `hub-smoke`
166), plus fresh screenshots of Level 5 (the pipe run), Level 6 (the
hoist over the pumphouse) and World 4's belt (THE NIGHT SHIFT loading
dock) — all read as a hand-built Crafted-World toy set, the actual bar
Gate B sets.

**What is genuinely still open, and it is not code:** the "two more bot
variants by retexture" line (wrench-bot / cone-bot / lamp-bot) needs real
Meshy retexture calls against `bolt-bot`. No session working this repo
has a Meshy credential configured, so this line stays blocked until the
owner runs that pass, same as `hopper_v1`/hero-rig work was blocked in
Phase A. Gate B's "does it read as a toy set" check is satisfied by what
exists; the bot-variety line is extra polish on top of an already-passing
gate, not a blocker to it.

`PHASING.md` updated in place with this finding under both Phase A and
Phase B, so the next agent reads current state instead of re-deriving it.

## v15.46 — 2026-08-28 — the tipping plank: World 2's own gizmo (Phase B)

**A rigid beam over a trench, pivoting at its own centre — no held verb,
no cycle, the newest of this game's "answers weight, not a button" family
with the flattener. Standing anywhere but dead centre sinks that side and
lifts the other; crossing is one committed walk through the tip. World 2's
Level 4 (THE WET TRENCH) gets the first one: a 7-tile gap too wide for a
running jump (4.85 tiles) even dry, with a roller waiting on the far bank
so arriving still moving is the point.

**`js/plank.js`** is the whole entity: `buildPlankModel()` draws a scored
balsa deck, an underside, a fulcrum stub, and painted end caps so a flat
board reads as a *thing* rather than more floor; `Plank` tracks `tilt`
(−1…+1) and eases it toward whatever the rider's own offset across the
half-width asks for, `PLANK_DROP` (1.2 tiles, `js/parts.js`) scaling how
far either end actually sinks. Reduced motion snaps straight to target —
no settle to watch, just be there.

**Who drives the tilt is main.js, not the plank** — the same rule as THE
DIG, THE GIRDER and THE FLATTEN: `update(dt, riderX, riderHw, reduced)`
is called from the per-frame loop with the player's own position handed
in, never read by the entity itself. A plank that reached into `Player`
to find its own rider would be the one entity in this codebase that knows
about the thing riding it.

**`top(x)` generalises `js/hoist.js`'s own platform contract** the one
way a hoist never needed to: a hoist's deck is flat, so `top()` never
looked at *where* on the deck you stood. A tipped plank's deck genuinely
is not flat, so `top` became a method taking `x` (both `hoist.js` and
`kid.js`'s platform-carry pass were touched to match) — the contract
`level.platforms` promises stays the same for every entity on it, flat or
tilted.

**The room prover needed the plank taught to it in FOUR separate places**,
which is the "one token per module" trap's own shape showing up in
validation logic instead of imports: the bolt-reachability bypass, the
generic obstacle-passability walk, the generosity/slack check (all three
in `js/parts.js`'s `check()`) — and a FOURTH, because `test/rooms.mjs`
carries its own independent duplicate of the obstacle-passability walk
(the `orphan` filter) that does not read `parts.js`'s output and needed
the identical bypass written a second time. A gizmo that provides reach
without being stamped into the tile grid (hoist, pipe, tarp, now plank)
is invisible to the checker until every one of these knows to look for it.

**Level 4 was retimed to fit it** — the level was already at 89 of a
96-tile room cap with only 3 tiles of slack, and the owner chose to
retime the existing, already-shipped level rather than build a
stand-alone test room first (an accepted risk, not a discovery). The
wading/bolt beat before the trench was tightened by 2 tiles, a second
guide-bolt row (`boltRun(7, 51, 55)`) was added directly over the
crossing to bring the count back to exactly 100/3, and the far-bank
roller now sits right where the plank hands you off — landing still
moving into the next obstacle rather than a dead stop.

`node eeri/test/rooms.mjs` → 248/248. `smoke.cjs` 432/432,
`playthrough.cjs` 25/25 (Level 4 finishes clean). Confirmed by screenshot,
not just the gates: the deck sits under the kid's feet at centre, and
tips symmetrically toward whichever end he stands on, with the far end
rising to meet the bank behind it.

`?v=52` → `?v=53` across the whole module graph.

## v15.45 — 2026-08-28 — the flattener: World 1's second machine (DESIGN §8.4)

**A road roller.** World 1's excavator has carried both of its own levels'
machine jobs alone since the game had four; this is the second one, and it
answers the design's own contract: no aiming, no hold, the drum is the
tell, the verb is DRIVING somewhere rather than parking and holding a
button at a target. Level 2's excavator+girder span is replaced by the
flattener driving a `sheet` — mangled aluminium in the road, its buckled
edges too tall to jump, the same 'step' shape a bank uses but cleared by
DWELL TIME over it rather than a bucket stroke: park near it and it
flattens a pass every 0.9s, no verb held, exactly like every other machine
in this level's back half except that one difference.

**The model is a new MODEL, not a new class** (`js/flattener.js`) — the
Excavator class drives it unmodified, same as the skidder and loader
already do (`js/rigs.js`'s own stated philosophy). The one wrinkle: a
flattener never digs, so nothing ever sets `digging`, and `boomUp`/
`boomDown` are gated off for it in main.js's ride loop — but that alone
does not hold the boom at rest. `Excavator.animate()`'s own non-digging
branch recomputes `stickTarget` from `boomTarget` every frame and clamps
`boomTarget` to a 0.08 rad floor regardless, so the boom settles there
rather than at 0. Composing that through boom → stick → bucket by hand to
keep a visible drum level would mean chasing three formula-derived
angles; instead `bucket` stays an EMPTY contract marker (every joint in
the chain has zero position offset, so its world position — what the
flatten trigger reads via `bucketWorld()` — never moves no matter how the
chain rotates) and the real drum hangs directly off `boom` one joint up,
with one known, stable angle to counter-rotate against.

**`js/pieces.js` gets a `Sheet` class**, the same shape as `Bank`
(`rect`/`dug`/`remaining`/`cleared`/`show()`, `clearRow` one row at a
time) because the map edit is identical — what differs is who calls
`flatten()`: main.js's own drive loop, on dwell time over the
un-flattened rows, never a held button. `buildSheetModel()` draws the
"read the change" rule in a different material from the bank's earth:
buckled, kinked panels with a rivet line and a hazard stripe untouched,
duller drum-pressed plate once passed, torn scrap curling off the
leading edge throughout — a half-flattened sheet keeps its jagged edges
rather than just getting shorter.

**Two whole-repo hygiene catches, found while building this and both
matching the exact "one token per module" trap this project has paid for
before:** `js/rigs.js` (world 3/4's skidder and loader) was importing
`palette.js`/`craft.js` at the SAME token as everything else, which is
correct — but it was one edit away from becoming a second, disconnected
module instance during this session's own investigation, and got double-
checked rather than blindly "fixed" against a stale assumption. More
usefully: `test/world34.mjs` genuinely WAS stale (`rooms.js?v=1`,
`parts.js?v=23` against a codebase at `?v=51`), silently exercising a
disconnected copy of the module graph exactly like `rooms.mjs` did once
before — re-pointed at the live tokens.

**Found only by looking, not by the six gates** (this project's own
house rule): the first geometry pass assumed the boom/stick/bucket chain
would sit at whatever `main.js` set `boomTarget`/`stickTarget` to
(`0`/`0`), when the shared Excavator code actually clamps and recomputes
those every frame regardless — the drum would have hung at a real,
if modest, uncontrolled tilt. Restructured before it ever reached a
screenshot once the formula was traced through by hand.

**A CONTAINER-LEVEL ROLLBACK happened mid-session** (silently reset the
working tree back to a commit from 2026-08-20, eight versions behind) —
the same failure mode this file's own Eeri section has recorded at least
three times before. `origin/main` was unaffected; recovered with
`git fetch && git reset --hard origin/main`, and this version's own edits
(made blind against the stale tree, using `?v=37` — that snapshot's own
then-live token) had to be re-applied by hand against the real, current
tree at its real token (`?v=51`, bumped here to `?v=52`) rather than
merged mechanically, since eight versions of real, unrelated work sat
between the two trees in exactly the files this change touches.

`test/smoke.cjs`'s and `test/playthrough.cjs`'s own SITE 2 sections
rewritten for the new machine (the girder-specific assertions no longer
describe what is there); `playthrough.cjs`'s bot gets one new line in
`need()` for `d.sheet`. Gates: rooms 248, fx-smoke 31, dev-menu 36,
world34 (legacy) passing, smoke 432, playthrough 25 — the last two
verified in ISOLATION, one at a time, after running them concurrently
produced cascading stalls on levels this change never touched (levels
5/7/8/9, all clean alone) — CPU contention between two full Chromium
suites, not a regression; recorded here because it looked exactly like
one until re-tested in isolation.

## v15.44 — 2026-08-27 — World 1 gets its own dressing, off its own catalog

The next art lane worlds were "worlds 1, 3, 4 offer lamps only" — no
dressing module, so the editor's art layers had nothing to place beyond a
lamp. World 1 (GROUNDWORKS) is the first to get one, and it did not need
inventing from scratch: `art-src/world-1-library/CATALOG.md` already names
the vocabulary — a hazard barrier, a material yard, a scaffold bay, a
gabled half-built frame, a taped billboard, a crate cluster — the same
prose reference `world2-dressing.js` was built from for pipeworks.
`js/world1-dressing.js` builds all six in code (`craftBox`/`craftMat`,
no promoted art needed — none of world-1-library is production yet), and
they place live from the editor exactly like world 2's, through
`A.debug.dressingBuilders()`.

**A first placement pass put the two biggest pieces (a gable frame,
billboard/crates) inside the busiest 20 tiles in the game** — every one
of the three levels' checkpoint, girder-or-wall, machine and final
obstacle crowd into x 46–90, and a screenshot at those exact x values
showed a landmark fighting a checkpoint marker for the same few pixels
rather than reading as a landmark. Caught by looking, not by a gate — the
same lesson this project has written down before about art changes.
Repositioned: the landmark gable frame moves to x=20, near the front where
nothing else is competing for attention; the back half keeps one crate
cluster past the climax and stays otherwise quiet, because the levels
already fill it without help.

Gates: rooms 248 (33 scenery rows now), fx 31, dev-menu 36, smoke 433,
playthrough 25/25.

## v15.43 — 2026-08-27 — GAMEPLAY places live, and PICK was never really reaching it

The editor's GAMEPLAY layer moves from reference to real: a skitter,
hopper, roller, bucket bot or steam vent now PLACES for real, the exact
same way lamps and world 2's pipe vocabulary already do — click the
palette entry, click the picture, and a genuine `Robot`/`SteamVent` is
pushed onto the SAME live array (`site.robots` / `site.vents`) the update
loop already walks every frame. A placed one patrols, stomps and blows
like any other, because it IS any other. COPY hands back a real
`robot(12.6, 14.6, 'hopper', 8),` line — a `parts.js` CALL, not the
`{prop, x, y}` object shape scenery rows use, since that object is not a
thing `rooms.js` reads and handing it back would read as pasteable when
it is not.

**Building it surfaced a bug that was never about gameplay placement at
all: PICK has likely never reliably reached anything behind the diorama.**
`intersectObjects` tests the full geometric plane of every mesh it is
given, alpha or not — a diorama lane is a texture on a big flat quad, and
the FORE lane sits at z 2.2, nearer the camera than the kid, every
machine, every enemy. A click anywhere on the picture hit that plane
first, however empty the pixel looked, and PICK silently selected the
backdrop instead. Worlds without a foreground lane, or a click that
happened to land on a genuinely transparent gap, would have looked fine —
which is exactly how this stayed invisible through the whole editor
rebuild. The fix: candidates fed to `intersectObjects` now exclude every
diorama lane except the one currently selected (`pickableUnder()`), which
is also the fix for picking WITHIN an art lane past a nearer, dimmed one.

**Two more, found chasing the first one down:**

- A robot's SHADOW is a SIBLING of its group, not a child of it (robots.js
  adds both straight to the room) — a ray landing on the shadow, a large
  flat disc right under the robot and an easy thing to hit, found no
  ancestor tag and picked nothing useful. It carries the same
  `liveEntity` tag now, and picking either one always resolves to
  `entity.group` — the object `update()` actually repositions from `.x`/
  `.y` every frame, so selecting anything else would have silently
  snapped back the instant the next frame ran.
- `scene.remove()` on an undone SPAWN was a no-op for anything that was
  not a direct child of the scene — true for a lamp, false for a
  world2-dressing prop (parented to that module's own group) — so undoing
  a placed pipe stack looked like it worked and left the mesh sitting
  there. `parent.remove()` now, which is correct regardless of how deep
  the thing actually lives.

Two classes never call into the top page's own module registry, unlike
everything placed before them: `A.debug.Robot()` / `SteamVent()` /
`loadRobotAsset()` hand back the SAME instances `main.js` already has
loaded, the same reason `dressingBuilders()` exists — an `import()` run
from `dev/inspector.js` resolves in the TOP PAGE's own realm, which is a
SECOND copy of `robots.js` (and of `three` inside it) than the one the
iframe is actually running, and the first cut of this built robots out of
that copy before anything caught it.

Gates: rooms 248, fx 31, dev-menu 36; smoke and playthrough re-run below.

## v15.42 — 2026-08-27 — a playtest screenshot, four fixes

One screenshot of Level 1-2 (THE SCAFFOLD) carried four separate notes.

**"foreground on the left and right... left blocks ladder."** The fore
lane already faded for a climb (v15.36), but only once `player.climbing`
was already true — which is backwards. The strip only has to get out of
the way once you are BEHIND it; you have to be able to SEE a ladder to
know it is there in the first place. It now also fades while standing
within reach of one (`js/main.js`), not only while on it.

**"the girder is not too readable and needs some visual guide like arrows
again."** The bank already wears exactly this sign (v15.15-era: a ▲▼
chevron pair built from two boxes, no text, reading at 32px because it is
a shape) — the girder never got one. It now carries the same language: a
single ▼ chevron on the stacked state (`js/pieces.js`, `buildGirderModel`)
— one arrow, because ▼ is the only button this puzzle uses — and a small
bobbing pair of down-chevrons hung over the gap's near lip, visible only
while the span is slung, so "pick up here" and "put it here" are both
answered by looking rather than by reading a HUD line.

**"the kid animations for climbing aren't working."** The code-drawn
placeholder rig's climb pose (used when the live GLB fails to load) was a
fixed lerp target — arms and legs settle into a climbing hold and then
never move again, which reads as broken rather than as climbing. It now
runs an actual hand-over-hand cycle at a slower cadence than the run gait
(7 vs 11), each side a half-cycle behind the other.

**"run and stand are different sizes."** `updateVisual()` set
`k.group.scale` and THEN called `k.pose()`, which ends by driving the
skinned rig's animation mixer — and eeri_v5's fifteen clips do not agree
with each other on the root scale. Idle and run were each quietly
re-stamping their own baked value onto the group a moment after the code
set it, so standing and running silently rendered at slightly different
sizes. The scale assignment now happens AFTER `k.pose()`, overriding
whatever the clip just wrote, every frame — the fix is in the game rather
than in fifteen animation re-exports.

## v15.41 — 2026-08-27 — the editor: top bar, layers on the left, and two bugs it took to get there

The owner's shape for the level editor: *"current levels choosable, layers
of assets like a slider or numbered layers on the left of the screen and
main options buttons on the top. gameplay layer has all the physical
objects so more menus, but other layers only have background or
foreground art assets."*

`dev/inspector.js` is rebuilt to that shape. A **top bar** — level picker,
PICK / PLACE / WALK, UNDO, COPY — and a **left rail**, seven numbered rows:
GAMEPLAY first (the layer with the physical objects — its own reference
menu, twenty-nine kinds grouped terrain / gizmo / enemy / machine /
reward), then the six painted lanes in depth order underneath it.
Selecting a lane dims every other one and swaps the palette below for that
lane's own vocabulary; selecting a lane with a live builder (a world's
dressing module, or a lamp anywhere) arms **PLACE** — click the picture,
the prop is built by the exact same closure an authored one would call,
tagged with the row that made it, and pushed onto an **UNDO** stack.

**Three bugs, in the order they were found, and the first two are worth
knowing about elsewhere in this file:**

**1 · A cache-busting token a module behind is a second module — again.**
`test/rooms.mjs`, the room prover, has been running `rooms.js?v=3` beside
`levelid.js?v=15` this whole session: two tokens, two separate instances of
the SAME file. `levelid.js` triggers `world34-register.js`'s side effect —
pushing worlds 3-4 onto `rooms.js`'s own exported array in place — and that
mutation landed on an instance `rooms.mjs` never read, so the file's own
`const ROOMS = [...W12, ...WORLD34_ROOMS]` was standing in for a
registration that, at a consistent token, would have already happened.
It only ever looked correct because the untouched copy still held exactly
six. One token now (`?v=47`), and the explicit concat is gone — `ROOMS`
already holds all twelve by the time it is read, the same pattern
`spec.mjs` and `report.mjs` already used correctly. 248 checks, same
count, now against the instance the game itself runs. `dev/inspector.js`'s
own level list had copied the OLD (wrong) shape and was reading 18 levels
until this was found.

**2 · A CSS backtick inside a JS template literal closes the string, not
the comment.** Writing `` `.ed` `` inside `const CSS = \`...\`` ends the
template two words into a header comment; everything after it is parsed as
JavaScript. `node --check` cannot catch this — the STRING is still valid
JS, it is just the wrong, shorter string, and the CSS that survives is
whatever came before the accidental close. Twice, in this file, before it
was caught by an actual page load throwing `".ed is not a function"`.

**3 · The click-catcher was the wrong shape, and the fix untangled a
second bug.** v1's picker used a full-viewport catcher div in the TOP
page, sitting BELOW the panel in z-index. v2's panel is wide — a top bar
plus a rail plus a palette, per the layout above — and a click meant for
the far side of the picture landed ON THE PANEL instead, because the
panel's own z-index put it on top. The click that was meant to place a
lamp instead re-clicked whatever palette row happened to be under it and
silently toggled PLACE mode back off. Fixed two ways at once: the panel is
now two independently-positioned, content-sized pieces (a top bar that
hugs its own buttons, a ~360px left sidebar) inside a non-interactive
full-viewport wrapper, so most of the screen is never covered by anything;
and picking/placing now binds straight to the game's own canvas inside the
iframe (`capture: true` + `stopPropagation`) instead of a synthetic
overlay, which is provably correct rather than coincidentally correct —
the old approach only worked because the iframe happened to fill the
viewport at (0,0).

**One more, found placing the first lamp: the topbar reaching the right
edge collided with the dev/FX pack's OWN panel**, which docks 300px in the
top-right corner and is visible by default on every fresh load. The topbar
now hugs its own content instead of stretching edge to edge.

**And one thing that turned out not to be a bug in this code at all.**
Changing level through the editor took up to twenty real seconds in this
sandbox — `site()` and `transitioning()` sat frozen the whole time, with
the render loop ticking normally throughout. The game's own level-change
fade (`veil()` in `main.js`) is a bare `setTimeout` wrapped in a Promise,
and every symptom matches a browser throttling timers that belong to an
iframe which just lost focus — which this one always does, since the
click that starts a level change necessarily lands on a button in the top
page. `gotoLevel()` cannot fix the game's own timer, so it stops pretending
the wait is short instead: the level number reads `…` and both arrows
disable until the game actually finishes, however long that takes, rather
than giving up on a fixed clock and leaving the panel showing a level the
game had already left.

**MOUNT() had one more race, unrelated to any of the above.** `dev.html`
calls `mount()` without awaiting it, and the pause menu can open the
instant the framed game boots. The first cut of this file fetched the
level list with `await import(...)` before building any DOM at all — so on
a slow load, the menu could open and close again before the
`MutationObserver` that adds the DEV TOOLS row even existed, and the row
would silently never appear for that load. The DOM and the observer are
now built synchronously, first; the level list loads after, in the
background.

## v15.40 — 2026-08-21 — light, and it is a prop rather than a system

Straight on from v15.39, and only possible because of it: **a light is now
a row in `js/scenery.js`**, placed exactly like a pipe stack, saved to the
same file, carried to the Godot port through the same spec. That is the
whole design argument — the thing the owner asked for ("the editor
placement gives us options to add light sources") is not a lighting engine,
it is an (x, y) an editor can drag.

**The fact that decided the approach:** the diorama is UNLIT. `layers.js`
mounts every lane as a `MeshBasicMaterial` with a texture, so nothing in
the scene lights a backdrop — the kid and the machines are the only things
under the `DirectionalLight`. Good news, as it turns out: the two cheapest
options are also the two that need **no new art**, which matters because
the art lane is the queue everything else waits behind.

**1 · MOOD.** A `MeshBasicMaterial`'s `.color` multiplies its map and is
white until told otherwise. So tinting a lane costs one assignment and no
draw call, and the ramp is read off the lane's **z** rather than its name —
a lane added later gets the right tint without the table knowing it exists.
Depth also darkens, not just cools: a far lane at night is further from
every lamp in the picture. World 1 stays daylight (`MOOD.groundworks` is
`null`); world 4 goes deep and cold, which is the only way a work lamp has
something to be brighter *than*.

**2 · LAMPS.** One radial-gradient quad, additively blended, at a z
*between* two lanes — so occlusion is free from the layer order, and a
lamp at −8 is behind the near lane while one at −1 is in front of it. One
shared 128px gradient canvas for every lamp in the game. Two stops in the
middle of the falloff rather than one, because a single linear ramp reads
as a flat disc with a hard rim, which is the tell of a fake light.

Thirteen lamps placed: two in world 1 that only say a machine is running,
two in world 2's pump hall (the one interior read in a world of open
trenches), three in world 3 that are daylight through a canopy gap rather
than fixtures, and six on the night shift — one per beat, so the level
reads as a chain of lit places with dark between them instead of an evenly
grey room, plus one cold unreachable window on the horizon so the dark has
depth.

**What is deliberately not here.** Normal maps: correct for a light moving
across a surface, and they cost an authored map per lane before one pixel
changes — and normal-maps-on-parallax is a known rough edge in engines that
do it natively, so it is also the option that would cost the port a week.
Rim-from-alpha is the next rung and it comes after there are lights worth
rimming.

**Two disposal rules, both learned here before.** The lamps go down with
the world; their gradient texture does **not** — it is one canvas shared by
every lamp in the game, so disposing it with world 1 would leave world 2's
lamps pointing at a dead texture. And flicker is frozen entirely under
`prefers-reduced-motion`, because a pulsing lamp is motion like any other.

`placeScenery` also learned that **a consumer builds what it knows**: lamps
are mounted by `layers.js` for every world, world 2's pipe vocabulary by its
own dressing module. One list, two readers — so an unknown prop is somebody
else's row rather than a crash. `rooms.mjs` is what catches a typo, and it
now checks lamp rows too.

## v15.39 — 2026-08-21 — scenery becomes data, which is the whole editor blocker

The owner asked for three things — an editor that works on a phone, light
sources to lift the visuals, and a UI that can carry both — and they are one
piece of work with one thing in front of it.

**The levels have been data since `parts.js`.** A room is a list of parts,
the prover reads it, and `spec/eeri.json` hands all twelve to the port.
**Scenery never was.** A prop was a call inside a function body:

```js
pipeStack(7.2, 3.65, 0.82);
```

which is exactly why `dev/inspector.js` can point at a prop and drag it and
**cannot save** — there is nowhere to write to, and no way to say which call
made the thing under your finger. Its own header says so and calls saving
"step 2, and it is the real work".

**`js/scenery.js`** is that step. The builders do not move — they are the
art lane's vocabulary and not one shape changed — what moves is the
PLACEMENT: the fourteen calls at the bottom of `world2-dressing.js` are now
fourteen rows, each naming a prop type and its numbers, beside a `PROPS`
table declaring which fields each type carries, with ranges. An editor that
has to guess shows eight unlabelled numbers, which is the loop this is
getting away from.

**The numbers were moved and not retuned.** A refactor that also improves
the picture is a refactor nobody can review.

Three things fall out, and they are the three that were asked for:

- **The inspector can name the row.** Every built object carries the row
  that made it, so the panel shows `pipeworks[7] walkway` and the read-out
  hands back a pasteable `{ prop: 'walkway', x: 57.0, y: 9.6, w: 8.2 },`
  instead of three numbers you still have to turn into one line.
- **A light is no longer a new system** — it is a prop type with a colour
  and a radius, placed by the same tool and saved to the same row. That is
  the next step, not this one.
- **The port gets scenery through the seam it already reads.** `spec/eeri.json`
  now carries `scenery.placed` and `scenery.props`: where a prop stands is a
  composition decision, not a rendering one, so the rows travel and the
  shapes stay here.

And it is **checkable**, which a function body never was: `test/rooms.mjs`
now asserts every row names a real prop type, sits inside the room, and
keeps every number inside the range its type declares (247 → 248). Nothing
in this suite could previously have caught a prop parked at x=140.

**Lane note:** `world2-dressing.js` is art-lane territory and this crosses
into it. The diff there is mechanical — an import, and twenty literal calls
replaced by one walk over the rows — and no shape, colour or number moved.

## v15.38 — 2026-08-21 — the port seam, and a module graph that had split in two

Owner: *"Eeri now has a separate repo where the Godot port is produced from
your version updates. JavaScript is aimed at testing VERTICAL and Godot the
LANDSCAPE formats."*

Two builds of one game, and this one is upstream — so the question is what
crosses between them. **Prose is a fine way to say why a number changed and
a terrible way to carry it.** This log says the dig stroke is 0.46 s in a
sentence; a port reading that sentence has copied a number by hand, which is
the same class of failure as a precache list a token behind the page, and
this repo has shipped that one more than once.

**`node eeri/tools/spec.mjs` → `spec/eeri.json`** (48 KB), emitted from the
modules the game itself reads and never re-typed: the reach budget, every
enemy clock including the 1.0 s telegraph floor, and all twelve levels
**compiled** — each with its tile grid (one string per row, `solidChars`
saying what stops you), every part with its position, and the report card's
numbers for what the level is FOR. A port does not have to reimplement
`parts.js`; the grid is the collision truth.

Deliberately absent: everything about how this build looks on a screen —
the cutout diorama, the FX pack, the craft materials, the pad plates, the
orientation CSS. That is the half the two builds are dividing between them.
`PORT.md` is the contract and says so in full.

**It cannot go stale.** `test/rooms.mjs` rebuilds the spec and compares the
bytes (246 → 247 checks), the same discipline as the arcade asserting
`sw.js`'s derived shell list. A drifted spec is worse than none: it is a
number the port has already trusted.

**And writing it found a live bug in yesterday's report card.** `report.mjs`
imported `rooms.js?v=3` beside `levelid.js?v=15` — and `levelid.js` is what
pulls in `world34-register.js`, which appends worlds 3 and 4 to the rooms
array at runtime. Two different tokens are two different module instances,
so the register ran against a **different copy of `rooms.js`** than the
report read. The report then spread the world-3/4 array back in by hand and
totalled twelve, which is the worst kind of wrong — right answer, wrong
graph. `VERSIONS.md` has warned about this exact trap since it unplugged
2.7 MB of layer art twice; it turns out a *test* can split a module graph
just as easily as a page can. Both files now use one token, and the spec is
built from the same single instance the game runs.

**Recorded for the lane, not shipped as code:** this build is judged in
**portrait** from now on. Both orientations still ship — the Game Boy DMG
face plate and the arcade control-panel strip are both there — but portrait
is where the readability, HUD and camera questions get answered here, and
landscape is the port's to answer. DESIGN §8.6.

## v15.37 — 2026-08-21 — the report card, and the back half stops being quiet

The owner's call: *"we can always make more levels and skip some if they are
not usable."* That is only a workable policy if **not usable** is something
you can read rather than argue about — and nothing here could say it. Twelve
levels pass `rooms.mjs`, twelve levels finish under `playthrough.cjs`, and
neither of those has an opinion about whether a six-year-old would put one
down. A gate that certifies *works* cannot see *dull*; this project has
written that sentence about art three times and it is just as true of levels.

**`node eeri/test/report.mjs`** is the missing reading. It is deliberately
**not a gate** — it never fails a build — it prints one line per level off
measures the code already keeps: asks per ten tiles, the worst dead-air run,
the learned-run estimate, the share of that which is not the ride, how many
DISTINCT things the level asks for, and how many of those the game has not
said before. The last two columns are the point. A level that is thin is
merely quiet; a level that is thin **and says nothing new** is the one to
cut, and that is the only combination the verdict calls `CUT`.

Run against v15.36 it named four of them immediately — levels 8, 9, 11 and
12, every one in the back half:

```
3-2  LEVEL 8    9 asks  1.02/10   6 words  0 new   CUT
3-3  LEVEL 9    7 asks  0.84/10   6 words  0 new   CUT
4-2  LEVEL 11   9 asks  1.02/10   7 words  0 new   CUT
4-3  LEVEL 12   9 asks  1.08/10   8 words  0 new   CUT
```

**Then the second finding, which the vocabulary column made obvious and no
amount of playing had:** worlds 3 and 4 were quiet by FORGETTING. The skitter
— the game's first enemy — appears in level 1 and never again. Water is
taught in world 2 and never asked for after level 6. Level 10 asked four
things across eighty-nine tiles and one of them was its own ride. The back
half was not short of ideas; it was not using the ones already paid for.

So the density pass adds twenty parts across the six back-half rooms and
**every one of them is a word the game already speaks**: skitters back on the
floor and on the high decks, a shallow stream through the timber lift, a
bounce under its second shelf, a hopper standing on the belt that pushes
back, two steam vents on the night shift, the hanging load returning for the
final exam. Worlds 3 and 4 now measure **1.32–1.36 asks per ten tiles**
against the front half's 1.24–2.04, and no level reads `CUT`.

Nothing was invented to do it, which is the part worth keeping: the room
prover passed all 246 checks on the first run, because twenty parts made of
verbs the game has already proved cannot break rules the game already
enforces.

**One rule the ruler needed.** Level 1 measures 1.13 asks per ten tiles and
that is correct — it says eight things the game has never said, and a level
doing that has to leave room between them. A teaching level is quiet on
purpose, so a level introducing three or more new words is exempt from
*thin*. Measuring it otherwise is the ruler failing to see the job, which is
the same failure Kindling's band-brightness gate made twice.

## v15.36 — 2026-08-21 — five playtest notes, and two of them were one-word bugs

Everything here came off the owner playing it, and the two worst-looking
problems turned out to be a wrong string and an unstopped animation.

**"Riding a machine looks wrong, should be sitting in the right spot."**
`eeri_v5.glb` ships fifteen clips and one of them is **`sit`**. `CLIP_FOR`
asked for **`ride`**, which is not a name in the file, so `play()` fell back to
`idle` — a STANDING pose — and the kid has ridden every machine in this game
standing on it. The seat was never the problem: the game was asking for the
wrong animation. He also sat 0.2 too low once the right clip played, with his
shoulders inside the cowl; ART_BRIEF §1.2 forbids the rider being swallowed by
the mount, so he is lifted clear.

**"Animations can get stuck while climbing."** A one-shot plays with
`clampWhenFinished`, so when it ends it HOLDS its last frame — at effective
weight 1, for ever, because nothing ever stopped it. `current` was then nulled,
which killed the crossfade that would have weighted it down. So the state clip
came back blended 50/50 with a frozen `climbon` and he climbed in a pose that
was half of each. Every one-shot did it: stomp, hurt, teeter, both idle breaks.
Stopping the action is the entire fix.

**"Climbing clips and isn't as attached to the ladder as it could."** Two
things. The rungs are drawn at z 0.35 — in front of the wall they are bolted
to — and the kid was at z 0, so he climbed BEHIND them and the rails cut across
his body. He rides at z 0.62 while climbing now, eased so stepping on and off
is not a jump in depth. And he was only within half a tile of the ladder's
centre, which looks like holding air beside it; `level.ladderAt()` gives the
column and the climb pins him to it.

**"Some foreground assets block view of ladders."** The fore lane fades to 0.24
while climbing and eases back. A climb is the one move that parks you behind
that strip for seconds while standing still — everywhere else you are moving
and a beat of occlusion is depth rather than a problem. It fades rather than
being cut, because a hole punched per ladder is a second set of coordinates to
keep in step with the levels, and this repo has written down what happens when
one number lives in two files.

**"Animations in general very minute, so don't communicate actions well."** The
clips are the art lane's to re-author; what this lane can add is the secondary
motion, and it is the part that carries a read at 40 px tall. **`walk` was in
the file and unused** — at a stroll the run clip reads as a mime of running, so
there is a walk under 3.4 now and the clip rate follows the real speed inside
each band. On top: a **lean** into the run proportional to speed (a body that
leans is moving; one that stays upright is being slid along) and a **stretch**
going up to match the squash that already existed on landing.

Gates: rooms 246, fx 31, dev-menu 36, smoke 433.

## v15.35 — 2026-08-21 — the excavator does the digging, and blueprints exist

**The dig was a timer, not a move** (owner: "takes a long time to push up and
down for the block to disappear with very little indicators… it doesn't look
like an excavator at work"). All three complaints were the same line of code.

You drove the boom down yourself — with the SAME button that digs — held it,
and 0.7 s later a row of the bank vanished. Three rows meant wrangling a
control and then two seconds of a still arm while a number counted. Nothing on
screen was digging.

Now holding the verb runs a **stroke**, and the machine drives its own arm:
reach out and open, plunge into the cut, **curl the bucket through it — the
bite lands there**, which is where a bucket actually takes earth — then lift
and swing back out, repeating while held. 0.46 s a bucketful, so a three-row
bank is under a second and a half of continuous digging.

Three things it fixes at once:

* **the fiddle is gone** — `canDig` no longer asks the boom to be below 0.3.
  Park beside the bank and hold; the arm is the machine's business. That
  control was the first thing the game asked a six-year-old to solve before it
  would let him dig.
* **the bank says it is diggable** before you press anything: in range it
  lifts and breathes (`Bank.arm()`). A thing you can act on has to look
  different from a thing you cannot, and nothing said which was which until
  the first row had already gone.
* **it throws twice the dirt** (12 clods a bite against 6, pool 18 → 26) and
  the screen punch is bigger on the last row than the middle ones, so the
  bank coming down has an ending.

**Blueprints are collectables now** (owner: "blueprints can just be
collectables for now, we can add a secret art and gallery later"). One per
world — a rolled sheet with a band, unmistakably not a bolt at 32 px — held to
the same two rules as a golden bolt: reachable, and never on the walking line,
because one per WORLD should be worth a climb. The count only appears on the
HUD once you have one: a 0/4 from the first second is a chore printed on the
screen. World 4's first placement sat 1 tile off the deck and the prover said
so.

Also recorded: **DESIGN §8.4** — the Flattener (world 1's second machine: a
roller that flattens a mangled aluminium sheet by DRIVING over it, which is the
first machine job in this game done by going somewhere rather than by holding a
button at a target) and six easy puzzles for the machines that already exist.

Gates: rooms 246, fx 31, dev-menu 36, smoke 433.

## v15.34 — 2026-08-20 — half the levels were never proved, and it showed

A pass aimed at the build being worth playing rather than at it having more in
it, and it starts with a hole in the gates.

**The room prover covered six of twelve levels and reported green.**
`js/world34-register.js` pushes worlds 3 and 4 onto the roster at RUNTIME, and
`test/rooms.mjs` imported the static list — so half the game had no reach
budget check, no "is about ONE thing", no bolt or checkpoint rule and no pacing
figure. The prover takes the same roster the game does now: **147 checks became
245**, and the six new levels passed every existing rule.

They passed while being **half as dense as the six that had been measured**:

| | asks per 10 tiles | longest stretch asking nothing | enemies | hazards |
|---|---|---|---|---|
| worlds 1-2 | 1.0 - 1.9 | 10.5 - 14 tiles | 2 - 4 | 1 each |
| worlds 3-4 | 0.7 - 0.9 | **18.5 - 21 tiles** | 1 | **0** |

Every world-3/4 level had a twenty-tile hole in the same place — between its
second beat and its checkpoint — and nothing in the suite objected. A gate that
certifies WORKS cannot see DULL, which this repo has now recorded three times.

**`deadAir()` is the rule that closes it.** It walks a level and finds the
longest run of tiles between one thing that ASKS something of you and the next
— a step, a gap, a small machine, a hazard, a gizmo, water, a ladder, a pipe
mouth, the ride. **Bolts are not asks**: a trail is a breadcrumb collected by
running, so a stretch with bolts and nothing else is still a stretch of holding
right. The floor is **15 tiles**, taken from the levels that already play
rather than invented — worlds 1-2 measure 12-14.

Seven levels failed it. All twelve pass now, and worlds 3-4 read 12.5-14.5
against the front half's 10.5-14.

**Filling holes may not make the game harder.** Age six, generous: the beats
added are things to play with before things that hurt — three tarp bounces, a
belt that helps, a last pipe that carries you to the flag, one hopper between
two pipes — and only then the enemies and the **two steam vents that give
worlds 3 and 4 the first telegraphed hazards they have ever had**. Until now
the back half of the game had no beat you wait for, only beats you run at.

**Then the new rule found two defects in the levels that have shipped all
along.** A skitter in Level 1 patrolled 74…80 and a roller in Level 3 patrolled
70…76 — both squarely inside their machine's run from its park to the job it
clears. A hit takes the RIDE, so both ended the ride on the way to the thing
the ride exists for. Level 1's own source comment records moving the WRECKING
BALL out of that exact corridor for that exact reason; a robot was left
standing in it, because the prover asked about balls and vents there and never
about small machines. It asks now, and both robots moved past the job.

**And the rule itself was wrong first, in a way that produced the bug.** The
first cut counted the stretch from a machine to its job as empty — sixteen
tiles of nothing — so it demanded a beat there, and a beat there is exactly an
enemy between a machine and its job. The playthrough caught what that did on
Level 10 (the bot reached x=93 of 92 and never cleared). The drive is not dead
air: you are riding through it, and that span counts as occupied.

**Two more defects the prover caught mid-authoring**, both of which would otherwise
have shipped: a tarp under a shelf that **bounces you into the ceiling**, and a
step under a bolt trail that **buries the trail in the floor it raises**. Also
found: one edit landed twice on Level 10 because its anchor text was not unique
to it, putting a tarp inside a belt — the level's own report is what showed it.

Recorded in DESIGN §8.3.

## v15.33 — 2026-08-20 — the golden bolts build the world's building

DESIGN §4.3, which has been written down since 2026-08-14 and absent from the
build since. The premise is that Eeri is on a worksite; twelve levels went past
and **nothing on that site ever got finished**, which is the quiet hole in the
whole thing. The golden bolts were a count, and a count that buys nothing is a
chore with a sparkle on it.

**They build the world's building now.** A world is three levels, each hides
three, so a world holds nine — and those nine are the nine parts of the thing
this world was working on. Clocking out at the gate puts it on screen: nine of
nine and the roof goes on and the windows light, four of nine and it stands
four-ninths built with the rest showing as steel frames.

Four things decided the shape of it:

* **A missing part is a FRAME, not a hole.** "The gaps visible" has two
  readings and only one of them is a building — an absent part leaves nothing
  to look at, so the eye reads a *smaller* building rather than an unfinished
  one. Every part you have not earned is drawn as its own steel outline, which
  is what an unfinished storey looks like on a real site and tells you exactly
  what is missing and where it would go.
* **Parts fill from the bottom left**, the way a building actually goes up. You
  cannot have a third storey with no second, so a partial building is always a
  plausible object rather than nine floating cubes.
* **It is built into the scene, not drawn on a card.** A building described in
  text is a score; a building standing past the gate is a building.
* **It never gates anything**, which §4.3 states outright and the gate now
  asserts: you clock out either way and the next world opens either way. Age
  six, generous — the reward for finding them is *seeing more of the thing*,
  never being let past a door. The check runs on the low-count path precisely
  because that is the one that would break if anybody later made the building
  a requirement.

The count is the WORLD's, not the run's: banked when a level ends, reset when
the world changes, and keyed on the world rather than the level index so a deep
link into the middle of world 3 cannot arrive carrying world 2's nine.

Each world builds something different — the tower, the pumphouse, the lodge,
the depot — and the difference is in proportion and fill, never in the part
COUNT. Nine bolts is nine bolts, and a meter whose denominator moves per world
stops meaning one thing.

**Two things found by looking rather than by a gate.** The building first stood
at gate + 7.5, which is past the room's end — and the camera CLAMPS to the level
width, so it was placed somewhere the camera is not allowed to look and rendered
half out of frame at the right edge. It sits at gate + 1.7 now, where Eeri is
standing when he clocks out. And `debug.setGolden(n)` exists because a building
has nine readings and a bot that collects nothing can only ever show the first.

Still open: **blueprints, one per world** (§4.2) — the last Tier 3 item. The
asset exists (`token_blueprint`), and what it unlocks does not, so it is a
feature and not a wiring job.

## v15.32 — 2026-08-20 — the level inspector, and the blind loop ends

**Owner direction:** *"do you think we could make a level editor that allows me
to place assets and backgrounds in a more deliberate way?"* — yes, in four
steps, and this is step one. Reached from the pause menu, as asked.

**The premise, corrected, because it decides the design.** The levels are not
placed randomly. Every number in them was chosen. They are placed **BLIND**: a
prop in this game is a line like

    panel(THREE, root, 48, 10.0, 124, 22, 0x14263c, -1.72)

so composing a picture means typing eight numbers, reloading, looking, and
typing them again. Nobody composes anything that way, which is exactly why
nothing looks composed. Step one changes **no format at all** — it makes that
loop SIGHTED. Point at a thing, find out what it is, drag it, read the
corrected numbers back out.

**It lives entirely outside the game.** `dev.html` FRAMES `index.html` rather
than copying it, so what is inspected is byte-for-byte what ships, and
`dev/inspector.js` is loaded by the dev page alone. `index.html` gains no
import, no button and no branch — the gate now asserts all three, plus that
`js/menu.js` has never heard of it. **The pause-menu row is added from OUT
HERE**: `openMenu()` builds its card fresh each time, so the inspector watches
the framed document for one appearing and appends `DEV TOOLS` to it. That
keeps the rule the whole dev pack is built on — the pack reads the game, the
game never learns the pack exists — and it means no shipped build can ever
show a six-year-old a button marked DEV.

**One handle the game had to give up.** `camera`, next to `THREE, scene` on
`window.__eeri`. "What is under this pointer" is a raycast; a raycast needs the
camera the picture was drawn with, and `debug.camera()` returns a *position*.
`test/dev-menu.mjs` now names it, because the whole reason that file exists is
that the pack reads hooks nothing in the game depends on — rename one and
nothing else fails, the tool just quietly stops selecting anything.

**What it does.** PICK selects by raycast and drags in the object's own z
plane — depth is the one axis you must not change by accident in a 2.5D game.
Arrow keys nudge (shift = whole tiles). x/y/z are editable fields. REVERT
restores where a thing started, remembered on first select, because otherwise
an afternoon of dragging is unrecoverable — the real numbers only exist in
source. WALK moves the player, which moves the camera: the game's own `Camera`
writes the position every frame and fighting it from a second rAF is a race, so
the view is changed by the one route that cannot desync. And a **visibility
switch per scene group**, which answers the question that costs the most time
by hand: *which layer is that thing on*.

**Naming the layers is half the value.** Every lane plane was an anonymous
`Mesh` sitting directly in the scene — fine for the renderer, useless to a
person. The first pick reported `Mesh` in `(scene)` at z 2.20 and that was all
it could say. They now name themselves `groundworks/fore`, with the tile
number on a tiled lane (`near:1/2`) because *which half of `near` has the seam
in it* is a real question. The first thing the tool said once they had names
was that the object covering the middle of level 1 is the **fore** lane — which
is the owner's own complaint about long foreground objects, answered by
pointing at it.

**What it deliberately does NOT do.** It does not save: scenery is code, not
data, so there is nowhere to write to, and a Save button that writes nowhere is
worse than none — the gate fails on `localStorage`, `fetch(` or `download` in
this file. It does not name the source CALL, because half those numbers are
computed inside a loop and there is no single line to correct. Both are step 2,
which is the real work: **73 dressing call sites across 500 lines** become
data. The editor UI was always the small part.

**A gate of mine was lying.** The height checks added in v15.30 imported
`./js/assets.js?v=35` as a literal, so once the graph moved to 37 the import
404'd, `getModel` returned null, and two checks failed claiming the models had
no height. The gate now reads the token out of `js/main.js` — nobody
hand-keeps a number another file already owns, which is the same rule that
produced `scripts/deploy-hub.mjs`.

Tokens: every module 36 → 37; `dev/inspector.js` starts at 1.

Gates: rooms 147/0 · fx 31/0 · dev-menu 36/0 (six new) · smoke 430/0, plus a
headless drive-through of the tool itself — open the pause menu, click the row,
pick, drag, revert, zero page errors — and **playthrough 25/0**, twelve levels,
no stalls, no ride losses.

That last number was left blank when this was committed rather than written
ahead of the run. Nothing here touches the update half of the loop, so there
was no reason to expect it to move — which is a reason to check, not a reason
to claim, and this session had already put an unverified gate number in a
commit message once. It is written now because the run finished.

## v15.31 — 2026-08-20 — the hint stops covering the game

**Owner's report: on a phone held sideways with a controller plugged in, the
helper box stretches from the top of the screen to the bottom and you cannot
see the game.** Measured on an 844x390 viewport it is **368 px of 390** — a
one-line hint occupying 94% of the picture.

It is a two-property collision and neither property is wrong on its own.
Landscape anchors `#hint` to the TOP (`bottom: auto; top: 10px`) because in
landscape both bottom corners are full of drawn controls and a hint buried in
the control cluster is a hint nobody reads. `html.padded` — set when a real
controller is present — then puts `bottom` back, which is also right: with a
pad there are no drawn controls to clear, so the hint belongs at the bottom
where it always was. What it never did was release `top`. A `position: fixed`
box with **both** edges pinned and `height: auto` does not sit at one of them;
it stretches between them.

`top: auto !important` is the whole fix.

Why nothing caught it: it needs **all three** of coarse pointer, landscape
orientation and a connected pad, simultaneously. Every desktop run has a fine
pointer, every touch run in the gate had no pad, and the pad runs were on a
desktop. The gate now plugs a pad into the landscape phone it already opens
and measures the hint's **height** — the height is the bug, and there is more
than one way to cause it, so asserting on a CSS property would only catch this
one route back in. Verified by reverting the fix: 368 px, one check red.

Gates: smoke 429/0 (two new) · rooms 147/0 · fx 31/0 · dev-menu 30/0.

## v15.30 — 2026-08-20 — three defects nobody could see, and a flip that did not earn it

**RENUMBERED FROM v15.29, AND THAT IS THE FOURTH TIME.** The design lane
shipped its own v15.29 — the ground and the canopy — within the same hour this
was written, so two entries carried one number again. CLAUDE.md's rule exists
for exactly this and I did not follow it: *fetch and read the other lineage's
VERSIONS.md before writing a new heading*. Nothing was lost this time because
the collision was caught at the rebase rather than after both had shipped, but
it is caught by luck rather than by a gate, and it will keep happening while
the number is chosen by hand. The three entries below it moved up one with it.

**RENUMBERED FROM v15.28, which is the collision CLAUDE.md warns about and it
happened anyway.** `main` shipped its own v15.28 an hour apart, same integer,
and picked the same module token (35) and the same `manifest.json` token (32)
with it. The rule that catches this is *fetch and read the other lineage's
`VERSIONS.md` before writing a heading* — and it only works if you do it
immediately before PUSHING rather than when you start, which is the amendment
this cost.

**THE HEADLINE IS A NEGATIVE RESULT: the four enemy models stay
`placeholder`.** The task was to take the enemy seam live — `robots.js` has
asked `getModel` for a model since v15.27 and got `placeholder` back every
time, so the code path shipped and nothing came through it. Flipping the four
is one line each and every gate stays green. It is still the wrong call, and
the A/B is the reason: photographed in the same spot in Level 1, the code box
is a solid machine-orange brick you cannot miss, and the model is a small
yellow figure that sits into pale timber and sand. main's v15.28 measured the
same thing from the other end — *"the small robots read as brown blobs at
gameplay scale"* — flipped nothing, and handed the decision here with a stated
bar: **an enemy that hides in the scenery is worse than the box it replaces.**
It does not clear that bar yet, so it does not ship.

What would clear it is a paint job, not a line. The enemy needs to be lit by
the CAST's contrast rather than the site's — the box wins because it is
`PAL.MACHINE_DK` against sand, and the mesh brings its own hi-vis yellow which
happens to be the value of everything it stands in front of. That is the art
lane's next piece of work and it is now scoped by a picture rather than a
hunch.

**Getting to that answer turned up three real defects, and every one of them
was invisible to every gate in the repo.** This is the useful half of the
release.

**1. The tell was 0.002 tiles across.** DESIGN §3 says the telegraph IS the
enemy design. On a skinned rig it is a lamp parented to the `Head` BONE — and
a bone is not in world units. Meshy rigs its skeletons at roughly 1/90 scale,
so a sphere authored at radius 0.075 came out **two thousandths of a tile** on
all three skinned enemies: in the graph, absent from the screen. The offset
went the same way, putting the lamp a millimetre inside the head rather than
on its face. The bone's world scale is divided back out of both, and the
placeholder's eye is now named `tell` as well, because the rule is about the
GAME having a telegraph you can see and not about which art is behind it.

**2. `height` was only honoured for skinned rigs.** The manifest,
`assets/README.md` and the audit tool all document it as the field the seam
rescales to — and the rescale sat inside the `rig: "skinned"` branch, so a node
rig or a prop could declare it and silently not get it. `rollerbot` declared
0.5 and arrived 0.76; **`token_bolt` declared 0.85 and arrived 0.62, and that
one is live**, so honouring the field makes every collectable bolt in the game
37% bigger. That is the correct direction — if 0.85 is the wrong number the
fix is to change the DATA, not to go back to ignoring the field — but it is a
visible change and it is stated here rather than discovered.

**3. THE SHELL OUTLINE DOES NOTHING ON A SKINNED MESH.** `outlineShell` pushed
its back-face shell out by SCALING it (×1.045). Rendered on the enemy rigs
that produced **no visible line at all**, and the measurement says why: the
shell's world box comes out **0.009 tiles** against a body of 0.7 — it
collapses inside the model rather than wrapping it. Displacing along the
normal in `begin_vertex`, ahead of the skinning chunks, gives a line that
survives the pose, and the same picture then shows one.

The honest limit on this finding: `kid.js` has used the same helper since
v15.25 said *"the kid has an edge"*, so his edge is at best unverified and
most likely was never there. I do NOT have a clean measurement of it. My first
one — comparing the shell's box against its parent's — was **circular**:
`Box3.setFromObject(parent)` expands over the parent's descendants, and the
shell is one of them, so it was measuring the shell against itself and would
have reported a match whatever the truth was. Recorded because a wrong ruler
that agrees with you is the most expensive kind, and this release also fixed
two gates that had the same shape.

Two details there are load-bearing, and I got the first one wrong in the most
visible way possible before getting it right. The width is in tiles and has to
be divided by the scale the mesh is DRAWN at — and for a skinned mesh that is
not its node's scale. Meshy hangs `char1` under a 0.01 cm→m node, so the node
reads 0.008 while the thing on screen is 0.7 tiles tall; dividing by 0.008
asked for a 180% inflation and put a black shell across the entire sky. The
honest ratio is what the model MEASURES on screen over what its geometry
measures in bind space. And the shell is LAMBERT, not BASIC: `objectNormal`
only exists in the basic shader behind `USE_ENVMAP`, so a basic shell compiles
silently with nothing to push along.

An honest limit on that one: at the gameplay camera an outline of a believable
thickness is **one to two pixels**, which is why it is not the answer to the
enemy-readability question above. It is worth having — it is the kid's stated
edge finally existing — and it is not a contrast fix.

**Gates: two new ones, and both were run against the bug before being
trusted.** A ruler that cannot fail is not a ruler and this project has shipped
two of those. `smoke.cjs` now measures every tell's world size off the live
scene (fails at 0.0013 on the old code) and every live model's declared height
against what it actually stands at (fails at 0.76 for `rollerbot`). Neither
question can be asked anywhere else: the first only has an answer once the
scene exists, the second only after the loader has applied the node transforms
— which is why the bare-node audit cannot see it. The outline has **no** gate,
deliberately: the displacement is a shader uniform, so no `Box3` can see it,
and both of its failure modes — absent, and swallowing the screen — were found
by looking at a picture. `__outlineFrac` is recorded on each shell for whoever
does find a way to measure it.

**Cross-lane, declared.** `outlineShell` moved out of `js/kid.js` and into
**`js/craft.js`** — the module that decides what a surface in this game looks
like — because the enemies need the same line and two copies of a silhouette
rule is how two silhouettes start; `kid.js` imports it now instead of owning
it. `js/robots.js` gains the tell fix and names the placeholder's eye.
`test/smoke.cjs` gains the two checks and one tour stop (site 5 — `bucket` is
the only enemy in no world-opening room, so the fetch check fails on
`bucket_v1.glb` alone the moment it goes live; kept now so the gap is not
rediscovered the hard way).

Tokens: every module 35 → 36. `manifest.json` stays at 32 — its bytes are
main's, unchanged here, since the four enemies went back to `placeholder`.

Gates: rooms 147/0 · fx 31/0 · dev-menu 30/0 · smoke 427/0 · audit 31/31
contracts, 15 unreachable · **playthrough 25/0**. That last one is not a
formality here: the outline draws every mesh a second time and this sandbox
rasterises in software, so doubling the draw calls on the kid was a real risk
to a gate that has already been misread once this week. Twelve levels, no
stalls, no ride losses.

## v15.29 — 2026-08-20 — the ground answers the world, and the canopy stops being circles

The last two items off the visual diagnosis, and both are on screen in every
single frame.

**One brown band served all four worlds.** The strip you stand on was the
identical `PAL.EARTH` ramp under a sunlit construction site, a flooded trench,
a forest and a night shift — the backdrops changed completely and the floor
underneath answered none of it, which is most of why four worlds read as the
same place with different wallpaper. The `Level` never knew which world it was
in: `main.js` computes `worldOf(i)` for the backdrop and did not pass it on.
It does now, and `EARTH_FOR` tints the ramp per world — pipeworks cooler and
greyer, grove peat-dark with humus in the topsoil, nightshift carried toward
INK, because a warm brown goes **blue** before it goes black at night.
Groundworks is untouched on purpose. The grass lip goes with it (`LIP_FOR`):
it is the brightest thing on the floor and so the first thing that gives the
reuse away.

Measured off captured frames rather than judged by eye, because a night scene
fools you into thinking everything is already darker: the band samples
**#745538** in world 1, **#584330** in world 2, **#57482b** in world 3 and
**#3d2c1c** in world 4. No new palette constants — every colour is
`PAL.EARTH` mixed toward something the palette already has, so if the art lane
wants real per-world earth, this is the one table to replace.

**The Grove canopy was fourteen circles.** Making them smaller was the
previous attempt and it does not work, because what gives a disc away is that
its EDGE is a perfect arc all the way round in a single value. Two changes,
both about breaking the arc: a tree is now a **cluster** of three or four
overlapping lobes at different radii and off-centre from each other, so the
silhouette has notches in it; and it carries **two values**, a darker mass
with a lighter crown up and to the left — §3.1's "key from upper-left" applied
to a shape that had no shading in it at all. Every second tree gets a thin
dark trunk, since a canopy floating with nothing holding it up is the other
half of why they read as decals.

Cross-lane, declared: `js/world34-dressing.js` is the art lane's file. The
canopy change is small, self-contained, and stays inside that file's own
colour range; it is called out here so it is not a surprise.

**A working note, because it cost this session an hour twice.** The container
running this branch has rolled the repository back to a two-day-old commit
**four times**, and the dangerous shape is not the obvious one: the tree comes
back stale while files you edited moments ago survive on top of it, so you are
patching a v15.19 `level.js` that looks fine and gates green against a tree
nobody will ever ship. The tells are a `?v=` token that disagrees with the
rest of the tree and a `VERSIONS.md` missing its newest entries. **Check
`git log --oneline -1` against `origin/main` before trusting any gate result**,
and commit as soon as an edit is coherent rather than after the gates.

## v15.28 — 2026-08-20 — worlds 3 and 4 stop borrowing worlds 1 and 2's machines

**Why they were not made: there were only ever two machine classes.**
`MACHINE_SPEED` names a pump and a pipelayer, DESIGN describes them, and
`main.js` said *if it is a crane build a Crane, otherwise build an
Excavator*. So World 2's "pump ride" is an excavator wearing the word, and
Worlds 3 and 4 borrowed Worlds 1-2's machines outright — a forest clearing
and a night earthworks worked by the same yellow digger.

**The cheap part is the class; the expensive part is the silhouette.** The
Excavator animates NAMED NODES — house, boom, stick, bucket, seat, step,
wheels, beacon — and knows nothing else about what it is driving. So a new
machine is a new MODEL against that contract, not a new class. `js/rigs.js`
adds two:

* **the SKIDDER** (World 3) — tracked, wide and low, a two-jaw grapple where
  the bucket goes, a stack tall enough to read against a treeline and a
  brush guard over the cab. It drags fallen timber, which is the same
  close-and-lift the bucket does, and that is why the node is still called
  `bucket`.
* **the LOADER** (World 4) — wheeled, a wide blade, an arm that lifts from
  the front and rests nearly flat, and a mast with two work lamps. The lamps
  are what make it the night shift's machine.

`main.js` builds by TYPE now, and picks the class by the machine's VERBS
rather than its name — `smash` is the crane's arc, everything else is the
excavator's arm — so the next machine is a table entry plus a builder.

Both keep the excavator's verbs on purpose. §8.0's warning is about a ride
being a fetch-quest, not about a verb being reused, and World 2's pump is
already the bank's shape re-dressed. A machine that lights a dark stretch or
lifts you up a face is a **new mechanic** and wants its own room rules — not
smuggling in as a model swap.

Body colour stays `PAL.MACHINE` for both. A green skidder would read as a
different cast rather than as another machine on the same site, and the
house rule puts the difference in the **silhouette** anyway.

**What the wiring found, which is bigger than the wiring.** The art is not
missing — it is switched off. Twenty-five model entries, twenty-five files
on disk, **twenty-two of them `placeholder`**. Flipping all twenty-one
flippable entries `live` and walking eleven levels produced **no contract
warnings at all**, and fetched five files; the other sixteen were never
requested, because nothing places them. Three findings went to the art lane
in DESIGN §6.3.1, each measured rather than guessed:

1. **`crane_v1.glb` cannot go live as it stands** — the node names match, so
   the seam accepts it, and then the crane renders about a third size with
   the ball hanging in open air. Nodes right, **offsets and scale wrong**:
   the excavator_v2 trap exactly.
2. **The small robots load, and read as brown blobs at gameplay scale** —
   the placeholder is the cast's orange, the mesh is a mid-brown against
   pipe stacks of the same value. The kid's INK outline fixed the same
   problem in v15.25.
3. **Sixteen props are unreachable because nothing PLACES them**, which is
   the dressing layer's job and the cheapest visible-quality work left.

Plus a live defect: World 3/4 dressing logs `forestTunnel` and
`forestClearing` failing on every boot of those worlds.

Nothing was flipped live in this release. A crane that renders wrong and an
enemy that hides in the scenery are both worse than the box they replace,
and both are the art lane's call to make, not this lane's.

## v15.27 — 2026-08-20 — the lights go down between levels, and the art lane lands

Two things: a merge and a transition.

**A level change now happens with the lights down.** It used to be a hard cut
— the old room pulled out of the scene and the new one appearing mid-frame,
with the level card over the top of it. Two things were wrong with that. It
reads as a **glitch rather than as an ending**: a six-year-old cannot tell
"you finished the level" from "the game broke" when the picture simply becomes
a different picture. And it made the **loading visible**, because `buildSite()`
is async and a room with unfetched models pops in piece by piece as they land.

So `#veil` goes down over 260 ms, the whole swap happens in the dark, and it
comes up over 420 ms on a room that is already built and already framed. Down
is quicker than up on purpose — the cut should feel like an ending and the new
room like an arrival. The card sits **on** the veil (z 8 over z 7), so what
you read on black is the level you have just finished.

Two details that are the difference between a fade and a bug. The veil
resolves on a **timer, not `transitionend`** — that event never fires when the
value does not change (a second call while it is already down, a browser that
folds a 0 ms transition away), and a promise that never settles here is a
black screen forever. And `transitioning` is cleared **after** the lights are
up, because it is what the flag, the pause menu and the gate all read to mean
"the change is finished"; clearing it early lets a press land in the dark.
Under `prefers-reduced-motion` both durations are 0 — the same path run
instantly, never a branch that could skip the step that brings the lights back.

The colour is the game's own ink (`#17130f`), not `#000`: the scene is a craft
table and a pure-black hole in it looks like a hole in the screen.

`test/smoke.cjs` measures all four states — clear and pointer-inert at rest,
opaque **while** the change is in flight (sampled during, not after), clear
again once the room is built, and the card above it. `test/playthrough.cjs`
stopped waiting a flat 1200 ms for a new room and now waits for the game's own
`transitioning` to go false: a fade the bot walks into would be reported as a
wall.

**PR #291 is in** — the art lane's look pass, three-way merged at v15.26. Two
conflicts, both the same shape: an import block where their side adds a name
(`layerPx`, `loadRobotAsset`, `getModel`) and mine carries the newer token.
What it brings: **robots.js stops drawing a box and asks the seam for a
model** (the fix the owner named), 16 new or recompressed GLBs with it, the
close lanes retiled at 73 px/unit, cleaned edges, a wider foreground, more
contrast in the map, layer art v4 → v5 with mid and near split into a/b tiles,
an audit of all 31 shipped models, and the enemy asset seam shipped inert.
The deletions under `assets/2d` are those replacements, not losses.

Gates: rooms 147, fx 31, dev-menu 30, smoke 417, playthrough 25, hub green.

## v15.26 — 2026-08-19 — worlds 3 and 4 stop wearing the same trail

Second pass on **placement**, which in a platformer means the collectables
before it means anything else.

Levels 7-12 were greyboxed with one shared helper, `hundredTrail()`: four
quiet 25-bolt blocks at columns 6-79, laid identically in all six rooms
whatever stood there. That was honest scaffolding and the code said so — the
comment called the count "mechanically boring… intentional in a greybox" —
but it meant **the bolts said nothing**. They hung over pits, ignored every
shelf the level had built, and stopped dead at column 79, so the whole ride
beat of six levels was bare.

Each room now lays its own trail, to the rules Level 1 already set:

* a **run out of the gate** — the level saying which way it goes before it
  asks you for anything;
* an **arc over each hazard**, because following the bolts IS the jump's
  timing rather than a sign about it;
* a **column** wherever the answer is up — over a tarp, beside a hoist
  shaft — since a stack of bolts is the only shape that says *the floor
  throws you here*;
* a **run along every deck**, at feet and head height, so a climb is paid
  for instead of merely permitted; and
* bolts **past the thing the machine clears** — behind the bank, across the
  chasm — which cannot be reached until the ride has done its job. That is
  the ride's receipt, and Level 1 has always had it.

Two of them turned into the level's own lesson rather than decoration.
**Night Shift** lays the same seven bolts on the same row on the helpful belt
and then on the one that pushes back: twice the work for the same pay is what
a conveyor teaches, said without a word. **The Lit Scaffold** runs its row
straight under the swinging load, so those bolts are taken on the ball's
clock and not yours.

Still exactly **100 a room with 3 golden ones off the walking line** — the
prover refuses ninety-nine under a HUD that says a hundred, and refuses a
golden bolt you would collect by walking. No geometry moved: same rooms, same
beats, same machines.

**One check outside this lane, and it is a fix to the check.** `test/hub-smoke.cjs`
asserted that switching the hub to Finnish reached a game's own words by
keyword-matching one cabinet's tagline (`paja|Vektorinen|Selain`). Suds Jack v5
rewrote that tagline, so the gate went red for everybody over copy that is
perfectly correct. It now compares the tagline before and after the switch and
against the catalogue's own fi string — a test of the language switch should
not be a test of anybody's prose.

Recorded because it cost an hour: **the container rolled this working tree
back to a commit from two days ago, twice.** Everything already pushed was
safe; what was in the tree was not. The tell is a token that disagrees with
itself — `?v=29` in files that should read 31 — and the recovery is
`git fetch origin main && git reset --hard origin/main`, after copying any
uncommitted file somewhere outside the repo first.

## v15.25 — 2026-08-19 — the slab has thickness, the kid has an edge, landscape loses its board

Three of the four things the captured frames said were wrong, plus the
landscape rework.

**The playfield reads as built.** A run of earth with air under it was one
flat topsoil rectangle with a grass strip on top — the least finished thing on
screen, against backdrops that are layered, hazed and lit. It now steps down
in tone below the lip and takes the lane's darkest tone along its underside,
which is §3.1's "a single darker tone for side faces" and "shading painted in,
key from upper-left" applied to the surface the player actually stands on.

**The kid has an edge.** A back-face shell in INK on every mesh, built from
the model itself so it follows the pose and the bones for free. Not a post
effect — §3.4 forbids a post stack, and a shell obeys that while giving the
same silhouette. He was a small mid-toned figure against busy pale backdrops
and in Nightshift nearly his own value; losing your own character is the worst
failure available in a game for a six-year-old.

**LANDSCAPE DROPS THE BOARD** (owner: "the screen wider", "the controls cover
the screen along", "smaller and lower", and the one that decides it — "if the
buttons have a and b on them, the board doesn't need them").

The drawn panel was solving a problem the buttons already solve. It carried
its own A and B, so held sideways you read the same two letters twice, and it
charged 141 px of a 390 px-tall phone for it — a strip the stage then had to
fit above. So landscape keeps the controls and loses the plate: glyph buttons
along the bottom corners, over the picture rather than under it, and
`fitStage` stops reserving a panel's height because a hidden `#pad` measures
zero. **The stage goes 443 × 249 to 693 × 390 — 56% wider.**

**The face is arrows and A/B** (owner: "just arrows and a b please").
`glyphs.js`'s illustrated figures are right on the 13px hint line where they
describe a VERB; on a 54px control they are the wrong register — a button
face should say which button it is, not mime what it does. Not a key cap and
not a mouse icon (§6.4 forbids both): an arrow and a letter are what is
printed on a controller.

Two things the gates caught rather than the eye. SELECT and START first went
top-right and **overlapped the HUD**, so they moved to the bottom centre under
the hint, between the two thumbs and under neither. And they were drawn 30 px
tall — `test/smoke.cjs` measures the 44 px floor and was right to object.

**Portrait is untouched.** Held upright the picture is a window above a
handheld's face and the DMG plate is the charm of it; there the board earns
its room.

**The nine animations that were loaded and never played.** `eeri_v5.glb`
carries fifteen clips; the game had only ever named six, so the other nine
were parsed, skinned and stepped every frame with nothing selecting them.
Five have a moment this file already knows about, and they are wired to it:
`climbon` / `climboff` on either side of a ladder, `teeter` when he is idle at
the lip of a drop of more than 1.6 (throttled, or he teeters every frame he
stands at an edge), and `idle2` / `lookaround` as idle breaks on a re-rolled
4-8 then 6-12 second timer. `talk` and `confused` stay unwired on purpose:
there is no beat in play that means either, and inventing a trigger to use up
a clip is how a character starts doing things for no reason.

**Two rules in the landscape block were losing a specificity fight.** A media
query adds no weight of its own, and both rules it has to overturn
(`html.plated #stick`, `html.plated #touch #tL`) sit further down the sheet.
Measured on a 750×340 phone the result was a zero-size stick on top of four
`pointer-events: none` arrows — **no way to move at all**. Both are now
written heavier than what they replace, and the gate asserts the landscape
design directly (board away, stick away, arrows live, faces set in CSS)
instead of asserting the plate that is no longer there.

**The playthrough gate was timing the jump on the wrong clock.** It held jump
for 420 ms of *wall* time; the loop clamps `dt` to 33 ms, so under a software
renderer at 13 fps the game clock runs at under half real time and 420 ms is
five frames — 0.17 s of his time. His jump is variable height, so every jump
the bot made was a hop, and it sat under the first two-high step in seven of
twelve levels reporting a wall that is not there. Held in `player.t` now, the
same clock the jump is integrated on. **No level changed; seven went from
"unfinishable" to finished.**

Still open from the diagnosis: one dirt band still serves all four worlds, the
Grove canopy is still flat discs, and tone mapping is still the undecided
§3.4 call.

## v15.24 — 2026-08-19 — every live model was rendering as dark metal

Second-pass visual work, and it starts with a bug rather than a preference.

**Every Meshy export ships `metallic 0.5, roughness 0.5`** — half metal, half
gloss. Surveyed across `assets/3d`, that is 22 of 30 models; the hand-built
ones (`eeri_v5`, `boltbot`, `bucket`, `hopper`, `workerbot`) are correctly
`metallic 0, roughness 1`. This scene has one hemisphere fill, one directional
key and **deliberately no environment map** — and a metal with nothing to
reflect renders DARK.

That is why the collectable bolts read as specks of dirt on the ground rather
than as the thing you are in the level to pick up. `bolt` went `live` in an
earlier release and its placeholder had been bright `PAL.MACHINE` orange, so
flipping the seam to the real asset made the pickup *harder to see* — the one
thing a collectable may not be. Every machine would have arrived the same way
as it got wired.

ART_BRIEF §3.1 already says it: **"no PBR gloss anywhere."** It is now
enforced at the seam in `js/assets.js` (`paintedToy`) rather than hoped for
per asset — metalness 0, roughness 1 on every loaded model, levelling the two
families to one language. baseColor and textures are left alone: this changes
how a surface answers light, not what colour it is.

Measured before/after on captured frames rather than judged by eye: in
Pipeworks the changed pixels brightened **74.2 → 94.3 mean luma (+27%)**,
concentrated in the play band (y 334-464) where the bolts and pieces sit.
Groundworks +8%. Nothing else moved.

**What the frames also showed, and what is NOT fixed here** — recorded so the
next pass starts from a diagnosis instead of a blank page:

1. **The playfield is the least finished thing on screen.** The backdrops are
   crafted, layered and lit; the platforms the kid actually runs on are flat
   slabs with a hard top edge. §3.1 asks for "a single darker tone for side
   faces" and "large radii" and the platform faces have neither.
2. **The kid does not read.** He is small, unlit against busy backdrops, and
   has no rim or outline guaranteeing contrast. For the six-year-old this is
   built for, that is the most important failure in the list.
3. **One dirt band serves all four worlds.** The night dock sits on the same
   sunlit brown earth as the construction site, with the same pipe and brick
   inclusions repeating at a visible interval.
4. **The Grove canopy is flat discs.** The code painter's fan of circles reads
   as green balloons in front of library art that is much better than it.
5. **Tone mapping is still undecided.** §3.4 leaves it explicitly open —
   "NoToneMapping or ACES, whichever the gate-1 shot proves, then locked" —
   and the renderer sets neither, so it is defaulting rather than deciding.
   Worth its own pass, not a change to slip in at the end of another.

## v15.23 — 2026-08-19 — the pieces stop being placeholders

`assets/manifest.json`'s `pieces` block had six entries and **not one file**.
Three of them now have one: the flag that ends a level, the gantry that ends a
world, and the midway checkpoint. All Meshy image-to-3D, cut by `slice.mjs`,
`live` and loading through `getPiece`.

**One mesh per flag, not three.** The flag BUILDS in three steps, so phase1 has
to be the SAME flag as phase2 with less of it finished. Three separate
generations of "a flag at stage N" come back as three DIFFERENT flags — same
prompt, different object — and the build then reads as a cut between two props
instead of one prop being assembled. So: one mesh, sliced once, and the new
`art-src/tools/phasemerge.mjs` composes `pole` + `phase0/1/2` from CUMULATIVE
SUBSETS of its parts. A third of the credits, and honestly the same object
three times. 90 credits for all three pieces; balance 798.

**And the phases now read at a glance**, which is their stated contract
(DESIGN §6.3) and the thing the code-built flag failed: its phase2 added a
0.2-unit ball and a small plank, invisible at a run. The mesh adds a chunky
caged lamp standing above the pole. `flag_big` is a **different shape** rather
than a bigger one — a two-post gantry with the cloth slung between — because a
size difference is not tellable without the small flag beside it to compare.
Its footprint is 4.2 x 3.8 against the small flag's 2.3 x 3.8; that number is
the part Design/Level may want to argue with, and it is in the manifest note.

**Four traps, and three of them shipped silently before anything caught them.**

1. **A leaf node has to BE its mesh.** `slice.mjs` wrapped every cut in a
   Group holding a `<name>_mesh`, which is right for a machine — the game only
   rotates those. But pieces are RECOLOURED: `js/flag.js` does
   `nodes.lamp.material.color.set(...)`, and a Group has no `.material`, so
   the checkpoint threw the first time it was lit. Nothing had ever caught it
   because **no node-rig piece had ever been `live`** — every one was still a
   placeholder, so that contract had never once been exercised. New opt-in
   `flatten` on the spec; all fifteen machine rigs cut byte-identical.
2. **`GLTFExporter` prunes invisible nodes.** `phasemerge` rested the file on
   phase0 and hid the rest, and the exporter dropped phase1 and phase2 from
   the file entirely. The GLB loaded, `pole` and `phase0` both resolved, the
   file was a plausible 1.5 MB — and the flag simply never built. `statemerge`
   escapes this only because it never sets `visible` at all. Fixed with
   `onlyVisible: false`.
3. **Capping is for a seam, not for a footprint.** `capHoles` closes the
   boundary a cut leaves behind, which is right when a wheel comes off an axle
   and leaves a coin-sized hole. The gantry's cloth is welded across its beam
   and both uprights, so the "hole" was the whole area the cloth occupied and
   the fan filled the bay with a solid grey web. New `cap: false`.
4. **`getObjectByName` returns the first match and stops.** The banner is
   cloned into phase1 and phase2, and under one name `housePaint` would repaint
   one and leave the other on its Meshy texture — the flag would change colour
   as it built, on the last step only. Clones are suffixed `_p1`/`_p2` and the
   tool prints the paint keys so the manifest is written from the file.

Also: `phase2`'s children are ordered `[lamp, banner]` because `js/flag.js`
waves `phase2.children[1]`, and the checkpoint's `lamp` is deliberately left
OUT of its paint map — `slice.mjs` gives every node of a model one shared
material, so painting body and cloth leaves the lamp the only user of the
original, and `lamp.material.color.set()` can no longer turn the whole post
green.

**Cross-lane, declared:** two entries added to `ROLE` in `js/assets.js`
(`HAZARD`, `GREEN`) — the two state colours the pieces need and the machines
never did, and `js/flag.js` already builds its placeholders from exactly those
two. The manifest token moved 25 → 26 in both places it is written.

**Compressed with the rest.** v15.22 landed `compress-models.mjs` the same day
this branch was cutting new meshes, so all three went through it rather than
re-inflating the directory a release later: 1.78 / 1.82 / 2.00 MB → 0.91 /
0.91 / 1.00 MB, about half, in line with that release's −46%. The tool's own
guard is the point — it compares node names, clip names and skin count before
and after and refuses a file whose contract moved — and all four contracted
node names survive on each piece. Only the three new files are rewritten here;
re-running the tool over already-compressed models buys about 1% and would
have put 27 files of pure diff noise in this change.

**And an audit, which found the number that should stop the art queue.**
`art-src/tools/audit-assets.mjs` checks every shipped `.glb` against the
promise the manifest makes about it — every `nodes` name, every `clips` name,
every `paint` key, a skin for anything `rig: skinned` — and then asks the
question no other gate asks: **can the game reach it at all?**

**31/31 keep their contract. 18 cannot be reached.** Nothing under `js/` names
them in a `getModel()`/`getPiece()` call, because `js/robots.js` builds every
enemy in code and does not import `assets.js`. Every enemy mesh and every kit
prop is a correct file answering a question nobody asks. `smoke.cjs` cannot see
this and it is not its fault: it checks the assets the game asks for, and an
asset nothing asks for is, to that gate, not there.

It reads the GLB's own JSON chunk, so it runs in **bare node** like `rooms.mjs`
— a check you can afford on every edit is a check that runs.

Two of its own first-run findings were the TOOL being wrong, and both are
worth keeping: it reported six models as 65534 units tall, because v15.22
quantized them and the accessor min/max are in quantization space rather than
world space — so the height check is skipped on a quantized file rather than
guessed at; and it called a `placeholder` entry with no file BROKEN, when that
is precisely what placeholder means. Same shape as the band-brightness ruler in
`kindling/`: the page was right and the ruler was wrong, twice.

**One real defect.** The crane's `paint` map named `hook`. That node was
renamed `ball` — and `sheave` renamed `arm` — when the crane was cut, to match
what `js/crane.js` drives; the paint map never moved with them. `housePaint`
warns and skips an unknown name, so the ball would have kept its Meshy texture
while everything around it took the palette. No gate could see it because the
crane is `placeholder` and nothing loads it. Fixed, with `arm` added alongside.

**The enemy seam is in, and deliberately switched OFF.** `js/robots.js` never
imported `assets.js`, so all four enemy models were unreachable. It does now:
`loadRobotAsset(kind)` maps the game's kinds onto the catalogue
(`skitter→boltbot`, `roller→rollerbot`), `adoptModel` dresses a robot and
returns the same `{group, eye, legs}` `buildRobot` always returned, and a
skinned rig gets an AnimationMixer with the clip chosen by the game's own
state. Behaviour is untouched: the clock, the speeds, the telegraph timings
and `buildRobot` are byte-for-byte what they were, and `adoptModel` returns
null for anything it cannot dress — so the fallback is the code that was
always there. **This is a CROSS-LANE edit** (`js/robots.js` is Design/Level's)
made with the owner's explicit go-ahead, and it is declared in a banner at the
top of that file as well as here.

Two traps it had to solve, both already known from the pieces: `rollerbot`'s
`eye` is a Group wrapping `eye_mesh` (it was cut before `flatten` existed) so
it is resolved to its mesh; and `slice.mjs` gives every node of a model ONE
shared material, so the eye's material is cloned or brightening it would
brighten the whole robot. The three skinned enemies are a single `char1` mesh
with the eye painted into the texture — nothing to brighten at all — so the
tell is added as a lamp parented to the `Head` bone.

**The four entries stay `placeholder` because the playthrough gate fails with
them live**, and the cause is NOT understood yet. Four long levels stall on
foot part-way (3, 6, 7, 8, 9 — all of them machine-job levels). A performance
theory was measured and REFUTED: frame rate is 13.8-16.3 fps with the models
live and 13.8-15.5 with them off, which is software-renderer noise either way;
level build costs about +780 ms, which is real but nowhere near a stall. The
meshes were decimated anyway (20k → 2k triangles, indistinguishable at the
size they are seen — 10x lighter is worth having regardless) and it did not
fix it. So: the seam ships inert. Turning it on is four words in the manifest,
once somebody finds what actually blocks the bot.

**The look pass is TOOLED BUT NOT RUN.** Three defects were measured in the
booted game against the owner's report of 2026-08-19 ("the art cuts out and
has rough edges … foreground images often block too much … the earth is not
textured"). All three are real and all three are in the compositor, not the
pieces:

1. **Rough edges are keying residue.** Every library piece was cut with a hard
   threshold, which keeps the boundary pixels CONTAMINATED — a ring of colour
   halfway to the old backing, which reads as a dark speckled fringe and, at
   the fore lane's magnification, as a torn edge. `build-worlds.mjs` gains
   `cleanEdges`: erode 1px, decontaminate the rim from its solid neighbours
   twice, then one 3x3 blur on the alpha alone. It runs on BOTH keying paths,
   because the library pieces arrive pre-keyed with somebody else's fringe
   already baked in — which is where the in-game fringe came from.
2. **The foreground was a fence.** Fore verticals were `w` 2-3 world units
   against a 1.62-unit character, magnified ~1.25x by depth, arriving every
   ~25 units — one per screen, every screen, at eye level. Narrowed to <= 1.6
   in all four worlds (a fore vertical is a window MULLION: never wider than
   the character it crops) and the gap opened from [4.5, 4.0] to [7.0, 6.0].
   `js/layers.js` already said a foreground occludes IN PASSING; the numbers
   did not.
3. **The earth's maps are applied and too faint to survive.** 312 materials
   carry a detail map, so nothing is missing — but a map MULTIPLIES the
   palette colour, and multiplication scales variance by the surface's own
   brightness. The earth sits near luminance 55 with maps at std/mean 0.09-0.12,
   so about 5 levels of variation reach the screen; measured on the same
   frame, sky and midground read at std 21 and the earth at 8.6. The maps were
   authored on white, judged on white, and died on brown. `punch-maps.mjs` is
   a mean-anchored contrast stretch (mean-anchored because the mean IS the
   surface brightness under multiply) taking the earth sections to 0.21-0.25,
   with a wrap-blend on the edges because the stretch amplifies any seam the
   source already had — `packed` grew a visible one — and a 3x3 tiled contact
   sheet, because "tile it and LOOK" is the only test that shows tiling.

**RESOLUTION IS THE HEADLINE and it is a rebuild, not a redraw.** The close
lanes were stored at 30 px/unit and are shown at ~57 (play plane) to ~69
(fore, magnified by depth). Everything near the camera has been displayed at
roughly twice its painted resolution through a LinearFilter, which is the
soft, smeared read that "not HD" names. `LANES` now carries 48 px/unit for
fore and near and 36 for mid; skyline and far stay near 26, where softness is
the aerial perspective doing its job.

**RUN, and here is what it cost to get right.** All four worlds rebuilt
(`groundworks_v5`, `pipeworks_v3`, `grove_v2`, `nightshift_v2`) and the eight
detail maps regenerated. Two corrections along the way, both worth keeping:

- **`w` in a pool entry is the draw WEIGHT, not the width** (build-worlds.mjs
  line 98 says so). The first pass "narrowed" the fore verticals by editing
  `w`, which changed how OFTEN they appear and not how wide they are, and the
  render came back with a pillar filling the middle third — worse than before.
  A piece's width is `h x its source aspect`, so HEIGHT is the only lever, and
  halving it (17 → 9) halves the width while still crossing the frame: the
  fore ground line is 5.4 and the rect ends at 14, so a 9-unit piece still
  runs off the top, which is the property `js/layers.js` actually asks for.
- **4096 IS THE CEILING and the first numbers ignored it.** The close lanes
  were set to 5376 px, which would have been a texture a modest phone GPU can
  refuse — and a layer that fails to upload is not a soft layer, it is a
  missing one. Capped, that is 36.6 px/unit over a 112-unit rect: a 22% linear
  gain, not the 60% first claimed here.

`js/layers.js` grows `LAYER_PX`, an explicit per-lane size table. It is a
table and not a formula on purpose: the far lanes are NOT square-pixeled —
they are painted at 30 px/unit vertically and squashed horizontally by the
cap — so a derivation clean enough for the close lanes silently disagreed with
the three that already shipped. Three places now have to agree (this table,
`LANES` in build-worlds.mjs, the table in assets/README.md) and `smoke.cjs`
holds all three to each other.

**The close lanes are TILED, which is the way past the 4096 cap.** One texture
over a 112-unit rect carries 36.6 px/unit; the play plane is displayed at
about 57 and the fore lane at about 69, so a single tile could never be sharp
no matter how it was painted. `mid` and `near` now ship as **two textures
each**, laid left to right across the rect by `mountLayer` — 67 and 73
px/unit, past the camera at last.

Tiles are CUT FROM ONE FULL-WIDTH PAINTING, never painted twice: a piece
straddling the boundary would otherwise get a different neighbour on each side
of the seam, and the seam would show. The cost is decoded MEMORY rather than
disk — two tiles are twice the RGBA whatever they compress to — so it is
opt-in per lane. `fore` stays single: it is 89% transparent and only an
occasional occluder, so it would pay full memory for very little picture.

The seam widened in four places and `smoke.cjs` now checks every one of them,
which is why it went from 368 checks to 408: each tile must exist, each must
be the documented size, each must stay inside `assets/`, each must actually be
FETCHED, and the tile COUNT must match the rect. A lane that silently lost its
second tile would render the right half of every level as nothing.

Three bugs of my own on the way in, all found by the gate rather than by
reading: the tile height was set from the old single-tile numbers (470/293
instead of 940/586, so the tiles were half the picture); the README's tile
marker was parsed with a trailing-`×N` regex that matched the HEIGHT of a
single-tile lane, so `fore` demanded 585 files; and three separate places in
`smoke.cjs` read `e.file` directly and threw on a lane that only has `files`.

**Resolved, without spending anything: `ladder_v1`/`scaffold_v1` are not going
to be meshes.** The ladder is already built per tile in `js/level.js` and meets
every clause of its contract, including the hard one — seamless vertical
tiling — **by construction**, because it is generated per tile and has no seam.
An image-to-3D result has no reason for its top cross-section to match its
bottom, so a mesh would arrive with a visible joint every tile, which is the
one defect the contract names. The reasoning is written up in `ASSET_PLAN.md`;
the tool-reality table already says *deformation → code*, and a repeating
modular tile is code for the same reason.

## v15.22 — 2026-08-19 — the models lose half their weight, contracts intact

`assets/3d` had reached **56 MB** across two releases, immediately after the
layer art went the other way (31 MB → 5.9 MB). Measured rather than guessed:
only ~23% of it was texture. The rest was vertex data stored as raw float32,
and the machines had **no indices at all**.

`art-src/tools/compress-models.mjs` rewrites every shipped `.glb` with two
passes and no new runtime dependency: **`quantize`** (KHR_mesh_quantization —
float32 positions/normals/UVs become int16/int8; a data layout, not a codec)
and **`webp`** (EXT_texture_webp). Both are decoded natively by the vendored
GLTFLoader. **55.7 MB → 30.2 MB, −46%**, across 28 files.

**Draco and meshopt would beat both and are deliberately not used.** Each
needs a decoder module that is not in `vendor/`, and adding a runtime
dependency to save disk is the wrong trade for a game that must boot on a
phone with no build step.

**The trap, and the reason this is a tool rather than a one-liner.** The
obvious command is `gltf-transform optimize`. Run on the crane it took the
model from **19 nodes to 1** — because `optimize` bundles `join` and
`flatten`, which merge nodes. Those node names ARE the seam: `assets.js` looks
up `house`, `boom`, `stick`, `bucket` by name and `js/excavator.js` drives
them, so a merge silently turns a rigged machine into one welded lump the game
cannot articulate. It would have passed a visual check and failed in a level.
So the tool runs the two safe passes only, and **compares node names, clip
names and skin count before and after, refusing to write a file whose
contract moved**. A tool that needs a gate to catch it is a tool aimed at your
foot.

Also removed: `eeri_v3.glb`, two character generations back and referenced by
nothing. `eeri_v4.glb` stays — it is the skeleton v5's clips were retargeted
onto — and so does `excavator_v2.glb`, which is parked on purpose and says so
in the manifest.

Verified after: `eeri_v5` keeps its skin and all fifteen clips, `excavator_v1`
its twenty nodes. Gates green.

## v15.21 — 2026-08-19 — three enemies, a site kit, and the theme has a home

Three PRs merged in order onto v15.20. All three are art and reference; no
gameplay module changed, and no world's dressing moved.

**#286 — three enemies and a nine-piece site kit, all rigged.** `vacbot`
(the Roomba: first stomp fires its spring and pops you up, second breaks it),
`workerbot` (a skinned humanoid, too tall to stomp from level ground) and
`rollerbot`, plus compressor, generator, cable drum, gas cart, jackhammer and
wheelbarrow. `ENEMY_BRIEFS.md` states what each new enemy is FOR — the frame
is that hopper reads timing, roller reads spacing, bucket reads proximity and
skitter reads provocation, so **a new enemy that does not add a new read is a
reskin**. It also records two owner calls from 2026-08-18: the material
language for tools and machines is **moulded plastic toy** (the cardboard and
felt stay the backdrop's), and **faces on machines are dropped unless they
work** — the jackhammer is the single trial, because Meshy grew it two rivet
eyes uninvited and they suit it.

Every one of the nine lands as **`placeholder`**, which is correct and not an
oversight: `js/robots.js` builds every enemy in code and never calls
`getModel`, so a `live` entry here would be an asset nothing fetches and the
smoke gate would rightly fail it. They are ready for the gameplay lane to ask.

**#239 — the theme seed, finally playable.** The owner's approved *Eerin peli*
take, stored under `art-src/audio/` where it does not deploy and does not
touch the shipping game. It arrived as five Base64 fragments plus a rebuild
script because the connector that opened that PR could not upload a binary;
that constraint does not apply here, so it is decoded back to the real
33,988-byte m4a and the fragments are gone. The decoded SHA-256 matches the
one the fragments declared, byte for byte. **The procedural-audio rule is
untouched** — `assets/audio/` still holds nothing but the README explaining
why it is empty, and `dev-menu.mjs` still fails a binary dropped in there.
Eeri still has no music in game; this is the seed, not the wiring.

**#288 — hyperdagger's three-mode platform.** `PLATFORM.md` plus `js/truck.js`
and `js/mesh-enemies.js`. Recorded honestly: **nothing imports either module
yet** — no caller for `TruckTrack`, `preloadMeshEnemies` or `cloneMeshEnemy`
anywhere in the tree. It is groundwork for a TRUCK mode, not a TRUCK mode, and
it changes no existing file.

**Also closed, because they had already landed by other routes:** #243 (the
Feel Lab — both its branches are zero commits ahead of main), #277, #278,
#279, #280.

**Merge note for whoever hits this next.** #286 conflicted on
`assets/manifest.json` and `art-src/tools/slice.mjs`, two hunks each, purely
because it was branched before #283 and #285 landed. Every hunk was additive —
main's eight machines against #286's bots and kit — but the cuts run **through
a `paint` block and through a `nodes[]` array**, so a naive keep-both produces
invalid JSON and unparseable JS. Each needs its own closing glue (`},` and
`],` `},`) before the second side starts. Resolved that way, then verified by
parsing both files rather than by eye.

**assets/3d is now 56 MB** and only three models are ever fetched. That is the
second release running where this has grown; the mesh-compression pass noted
in v15.20 is now overdue.

## v15.20 — 2026-08-18 — the machines are modelled, and Eeri has idle breaks

Two art-lane PRs, merged in order onto v15.19.

**#283 — the eight machines, modelled and rigged.** Eight new `.glb` under
`assets/3d` (forklift, roller, pipelayer, dumptruck, cherrypicker, hopper,
floodlight, and an `excavator_v2`), each joint-verified, with the rig contract
written down in `art-src/machines/RIGS.md` and the drive ranges in
`art-src/machines/drive.js`. Thirteen new art-src tools came with them, and
the World 1/2 libraries gained an `INDEX.md` apiece plus the **elevation
test** — *a circle is either a true circle or a straight line, never an
ellipse* — which is the plane rule restated as a consequence rather than as a
camera angle, because naming the angle had already failed six times out of
twelve.

**Two of those machines ship UNUSED, on purpose, and that is the right call.**
`excavator_v2` stays behind `excavator_v1` and the crane stays
`placeholder`: `excavator_v1` was deliberately built to match the code
placeholder pivot for pivot, so game code cannot tell which it got, while v2
is a different machine whose proportions break the girder pickup — and the
crane's reach differs enough that the ball stops short of the brick wall.
Both need `js/excavator.js` / `js/crane.js` constants retuned to the asset,
which is gameplay-lane work. Handing them over beats swapping them in and
breaking the wrecking sequence.

**#285 — seven new clips on the same character** (`eeri_v5`): `idle2` and
`lookaround` (idle breaks), `climbon` / `climboff` (mounting a ladder and
topping out), `teeter` (edge hesitation), and `talk` / `confused` (the
to-camera beats). Clip count 8 -> 15. Meshy's task history had expired, so
the source mesh was re-rigged and the clips retargeted onto v4's skeleton by
`art-src/tools/addclips.mjs`, which refuses any clip with an unresolved bone
target; every clip is measured moving, because a flat clip renders exactly
like a rig at rest and one bought idle was exactly that.

**One merge conflict, and it is worth recording what it was:** both PRs
rewrote the same `_note` paragraph on the `eeri` model. #285's won, because
#285 is the PR that bumps the file to `eeri_v5.glb` and a note has to describe
what is on disk. Nothing else collided — neither PR touched the v15.19 layer
block.

## v15.19 — 2026-08-18 — four worlds, four sets of art, and 25 MB less of it

Owner's report: *"all World 1 is unoptimized and has old graphics/assets,
World 2 is filled with World 1 assets, World 3 and World 4 are not available
on the pause menu."* All three are one fact — there was **one pool of art and
two worlds pointing at it** — so this is one change.

**`art-src/tools/build-worlds.mjs`** composes every world's five parallax
lanes out of `art-src/world-N-library/`, the libraries the owner approved and
handed over. Its first rule is the fix: **a world may only draw from its own
library.** World 2's old set was built largely from World 1's pieces, which is
why it looked like World 1 at a different tint; it is now pipe walls, culverts,
valve junctions and wet concrete, and it shares nothing with the site.

**Worlds 3 and 4 are in the pause menu because they are dressed, not because
a flag was flipped.** `main.js` `dressed()` walks the manifest and stops the
game at the last room whose world has live art — that gate was doing its job,
and the honest way past it was to paint the art. Grove is conifer stands, root
tunnels and timber shoring; Nightshift is a lit dock under a painted night sky,
the one sky that cannot be shared. `SHOWN` goes 6 → 12.

**WEBP, and the size gate had to learn to read it.** The layer set was 31 MB of
PNG — `groundworks_sky_v1.png` alone was 4.2 MB — for pictures that are soft
craft render, which PNG stores a pixel at a time. Same images, same documented
sizes, **5.9 MB**. `test/smoke.cjs`'s `pngSize()` is now `imageSize()` and
parses PNG IHDR plus all three WEBP encodings; guessing one and calling the
rest unreadable is how a size gate quietly stops gating. The pad plates and the
logo came along for the same reason (6.9 MB → 400 kB).

`test/playthrough.cjs` finishes all twelve levels (25 checks, 0 failed) and
no level throws you out of the cab repeatedly — so Worlds 3 and 4 are not
just dressed, they are finishable.

Traps found building it, all the same shape — **a generated layer defaults to
looking generated**:

- **The ground line is not a free choice.** The first build put `near`'s at 1.5
  and sank every prop two units into the floor. The right numbers are measured
  off the code painter in `js/layers.js` (`base` per lane: 3.0 / 3.4 / 3.8 /
  3.9, `FORE_GROUND` 3.4) — a live layer and its placeholder have to put the
  horizon in the same place, or flipping `status` to `live` moves it.
- **`ground` and `band` are different things.** They were one field, so the
  fore lane painted its 5.4 units of standing height as earth and walled the
  playfield off behind a brown slab.
- **A parallax lane is mostly empty.** At a gap of 0.62× piece width every lane
  came out solid: the foreground was a picket fence the kid ran a whole level
  behind, and the far lane had no sky left in it. The pieces are punctuation.
- **Haze is not one number for every world.** The city tints run a forest milky
  — green mixed toward pale blue is the colour of nothing — so a world may damp
  the table (grove 0.68, nightshift 0.55).
- **`_note` cannot sit beside the layer entries.** `dressed()` calls
  `Object.values(set).every(e => e.status === 'live')`, so a bare string there
  reads as an undressed world and hides that world's levels. Caught before it
  shipped; the note is now inside an entry and says so.
- **A rule that starts failing is not always a rule to soften.** "every live
  asset is actually fetched" — the check that caught 2.7 MB of layer art
  silently unplugged, twice — went red on eleven files the moment Worlds 2-4
  were dressed, because the run never leaves World 1. The fix is a **world
  tour**: one room per world before the check, which makes the rule true again
  and is also the only coverage the grove and nightshift swaps have.
- **The version is 15.19, not 16.** `origin/eeri-address-backup` already spent
  "v16" on the old integer scheme. Never reuse a number, even across a scheme
  change.

## v15.18 — 2026-08-17 — the Grove paints itself, the libraries have art, the gate is honest

**World 3 stops borrowing World 1's backdrop.** `PLACEHOLDER_DRAW` was one
world-agnostic set, so `buildLayers(scene, 'grove')` dressed a forest in
half-built concrete frames and scaffold bays — the actual reason World 3
read as greybox. The Grove has its own five painters now: treeline ridge,
canopy with sky between the crowns, a cut bank with root ends and timber
shoring, moss lip and stumps, one cropped trunk in the occluder lane.
Forest AND dig, because this world is a worksite in a wood.

**And the green blobs were the dressing's, not the backdrop's.**
`world34-dressing.js` drew its treeline as seven discs of r 5.3–6.3 at
z −1.55 — barely behind the plane the game is played on, so each one
spanned from below Eeri's feet to above the frame in one flat colour.
Fourteen smaller, higher discs instead. Depth magnifies; the fore lane
needed the same correction in the same sitting.

**The World 3 and 4 libraries have art in them** — eleven approved pieces
imported to the paths the pack's own notes name. Until now both were
catalogs with NOTHING behind them: World 3 named 17 files and shipped 0,
World 4 named 9 and shipped 0, under headings reading "approved". Source
library only; production `assets/**` and the manifest are untouched, and
`art-src/` does not deploy.

**The smoke gate went from 25 failures to 0, and none of it was the game.**
The mount cluster was a real race — the kid was re-placed a tenth of a tile
above the floor and the action press was consumed on an airborne frame,
identically on all forty retries. The gap check waited on a clock where it
needed a state, then failed him for standing on the lip rather than
crossing the hole. Both now measure what they claim to.

Not deployed with this: `art-src/` (source, 21 MB) and worlds 3–4, which
stay hidden until their layers are painted.

Gates: rooms 147 / world34 pass / fx 31 / dev-menu 30 / **smoke 282** /
playthrough 25 / hub.

## v15.17 — 2026-08-17 — Worlds 3 and 4 get their second art pass (still hidden)

PR #276: `world34-dressing.js` rebuilt gameplay-aware — the Grove and the
Night Shift dressed around what the rooms actually ask you to do, rather
than decorated evenly.

**Nothing player-visible changes and it is NOT deployed.** Both worlds are
still undressed at the LAYER level — no `grove` or `nightshift` layer set
exists in the manifest — so v15.15's rule keeps them out of the menu and
out of the run. Looked at through a deep link, `3-1 THE CUT BANK` is
honest greybox: flat tree discs and a root feature against a bare sky,
because a world's backdrop is five painted planes and those are the art
lane's next item, not this.

That is the right order. What this PR moves is the playfield furniture,
which is the half that can be built before the paintings exist.

Gates: rooms 147 / world34 pass / **smoke 282** (×1.5) / fx 31 / dev-menu 30.

## v15.16 — 2026-08-16 — the smoke gate stops lying about the machine (test only)

**Not a release — nothing shipped changes.** `hub/versions.json` is left at
15.15 deliberately, because there is nothing to deploy.

The gate returned **6, 5, 3 and 30 failures** on four separate occasions
against trees that passed on the next run. Every one was a timeout and none
was a bug. Its waits were written on a machine with a GPU; the same page
under SwiftShader renders a twelve-level game at a handful of frames a
second, so a 1.5 s wait for a jump to peak can expire before the jump has
had five frames to happen in.

**Re-running until green is the worst available answer** — it is exactly
the habit that hides a real failure, and I had started doing it.

So the gate measures the machine instead of assuming one. The first boot is
a direct read of how fast this box is; every wait after it scales by
`boot / 1200 ms`, clamped to 1.5…8, and `EERI_SLOW=n` forces it. Observed
here: 2129 ms → ×1.77 cold, 457 ms → ×1 warm. **The floor of 1.5 is the
part that matters**: the boot is one measurement at one moment, and these
failures came from load arriving *mid-run* — a warm cache can boot in
450 ms and then meet a busy machine forty checks later.

It costs nothing when the machine is fast. Every wait here ends the moment
its state arrives; none of them is a sleep waiting out a clock, so a longer
ceiling is only ever an unused ceiling.

Four consecutive runs since: ×1.77, ×1, ×1, ×1.5 — **282 / 0** each.

## v15.15 — 2026-08-16 — Worlds 3 and 4 exist, and the game ends where the art does

**Twelve levels are built** (PR #265): the Grove and the Night Shift as
greyboxes, with their own structural gate (`test/world34.mjs`) and their own
dressing module ready for art. The playthrough bot now finishes **all
twelve** — 25 checks, zero ride losses — so these are rooms, not sketches.

**But six of them are undressed, and greybox is not something to hand a
six-year-old through a menu.** So the game ends at the last room whose
world has **live art**, and the rule is derived rather than declared:

```
dressed(world) = every layer in the manifest is `status: "live"`
SHOWN          = rooms up to the first undressed world
```

That is `LAST_LEVEL` (what the flag advances into, and where the world's
curtain becomes an ending) and the menu's level list. **The moment the art
lane flips a world's layers to `live`, its rooms appear on their own** —
no flag to remember, no second list to keep in step. The seam already knew
which worlds are finished; it just had not been asked.

Deep links still reach them (`/eeri/#eeri-3-1`), which is the lane's way in
to keep working.

The four worlds are named in code for the first time — `groundworks`,
`pipeworks`, `grove`, `nightshift` — because `WORLDS` had two placeholder
'groundworks' entries standing in for worlds that did not exist yet, and
they would have quietly dressed World 3 as World 1.

**Also merged:** #268's art-library structure (art-src only).

**A gate that had to move with the edge:** *"an address for a level that is
not built yet"* pointed at `2-1`, then `3-1`, and both got built. It is
`5-1` now — there are four worlds, so that one cannot exist. A test written
against the edge of what exists has to move as the edge does.

Gates: rooms 147 / world34 pass / fx 31 / dev-menu 30 / **smoke 282** /
**playthrough 25** / hub.

## v15.14 — 2026-08-16 — World 2 stops being grey boxes, and a deep link brings its own sky

**The Pipeworks is dressed** (PR #258). `js/world2-dressing.js` builds the
world's identity on the playfield rather than only behind it — pipe stacks,
a service wall with a valve, a standpipe, pump hardware, and buried pipe
cut-faces using the live `f_pipe` asset. It sits mostly at z −0.72, behind
the plane the game is played on, which is the rule that keeps a dressed
level readable: **the traversal stays unobscured in front**.

Seen at close range it is the difference between "World 1 with different
bolts" and a place: gas holders, a water tower, pipe racks and a chimney
against the pipeworks backdrop.

**AND A DEEP LINK NOW BRINGS THE RIGHT SKY.** `/eeri/#eeri-2-1` came up in
World 1's site — my own bug from v15.11. The diorama is built before the
address is read, which is correct (it is the persistent layer), and only
`goSite()` swapped it, so *walking* into World 2 was dressed and *linking*
into it was not. The boot now compares the room's world against the one
just built and swaps before the first frame. Anything that can start you
somewhere other than room 1 — a link, the menu's level jump across a
reload — needed this.

**Also merged:** PR #268, the World 2–4 reusable art-library structure and
the World 3/4 handoff — `art-src` only, no production seam.

Gates: rooms 147 / fx 31 / dev-menu 30 / **smoke 282** / playthrough 13 / hub.
Tokens unified at `?v=25`.

## v15.13 — 2026-08-15 — 16:9 is a landscape rule, and a real pad clears the screen

Two corrections from the owner, and the second is the more interesting one.

**16:9 WAS AIMED AT HORIZONTAL MOBILE, NOT VERTICAL.** v15.12 pinned the
aspect in both orientations, which letterboxes a portrait phone *twice
over* — bars beside a picture that already has the pad below it — and
wastes the only dimension that shape has. Held sideways the picture is the
whole screen and its shape is the composition, so it stays pinned. Held
upright it is a **window above the pad** and simply fills what is there.
On a 390 × 844 phone that is 390 × 650 instead of 390 × 219.

**A REAL CONTROLLER MEANS NOTHING DRAWN.** The plate is a picture of a
controller; holding a real one and looking at a drawn one is the same joke
twice, and in landscape that joke was a third of the screen. The first pad
input strips both plate and hit areas and the stage takes the space back —
693 × 390 instead of 443 × 249, the full window at 16:9.

Two things that make it honest rather than clever:

- **The first TOUCH puts it back.** A pad going quiet is not a pad going
  away; only a thumb says that. Without it, unplugging a controller
  mid-run leaves a phone with no way to move.
- **The menu takes the pad too** — direction moves, Ⓐ picks. A controller
  that can open a menu and not move inside it is worse than one that
  cannot open it. It drives real DOM focus rather than a parallel
  "selected index", so the pad, the keyboard and a screen reader all agree
  on what is highlighted and the focus ring IS the highlight.

Measured, all three states, both orientations: landscape 443 × 249 above
the pad → 693 × 390 padded → back on a thumb; portrait 390 × 650 → 390 ×
844 → back.

**The sandbox flake, again and worth a number:** `smoke.cjs` returned
252/30 and then 282/0 on the identical tree, minutes apart. Every failure
was a timeout. It has now done this four times today at 6, 5, 3 and 30
failures. The gate is honest but its waits assume a machine that is not
also rendering six levels in software; the fix is to judge state with
longer ceilings, not to re-run until green.

Gates: rooms 147 / fx 31 / dev-menu 30 / **smoke 282** / playthrough 13 / hub.

## v15.12 — 2026-08-15 — a menu on START and SELECT, and the game is 16:9

Three owner notes, and the third turned out to govern the other two.

**THE GAME IS 16:9, ALWAYS.** A level is *composed* — the reach budget,
where the camera pulls back, where a hazard sits relative to the lip you
read it from — and all of it is composed at one shape. Letting the viewport
decide the aspect means a tall phone shows less of the room ahead than a
laptop does, so the same jump is a different question on different
hardware. The stage is now a fixed 16:9 box; the rest of the window is the
room it hangs in, painted near-black because a light surround reads as the
game being the wrong size while a dark one reads as a screen.

**AND THE PAD IS NOT ON THE PICTURE.** A 16:9 stage with a control strip
laid over its lower third is not a 16:9 stage. When a plate is up it owns
the bottom of the screen outright and the stage fits into what is left —
the arcade arrangement, screen above panel. The trade is real and worth
stating: on an 844 × 390 phone the picture is 443 × 249 with black either
side, because 16:9 *plus* a visible panel cannot be wider on that screen.
The alternative is the panel back over the picture.

**THE LANDSCAPE PANEL WAS EATING 72% OF THE SCREEN** (owner: *"covering
too much"*). Same treatment portrait got, same measurement:
`padplate_landscape_v1.png` is 1400 × 466 with the drawn panel at y
204…463 — more than half the image is transparent air. Cropped to the
panel itself it is **141 px instead of 281**, every control exactly where
it was, and centred (the panel's own centre is x 758 against the image's
700).

**THE MENU** (`js/menu.js`), on SELECT *and* START — both plates have drawn
those pills since the art landed and neither did anything, which is worse
than not drawing them: a control that is pictured and dead teaches a child
that pictures are not controls. Both open the same menu, deliberately —
nobody should have to remember which of two identical pills is the one
that helps. Carry on · start this bit again · go to a level (all six) ·
language · back to the arcade. Esc and the pad's Select/Start reach it too.
**The pause is real**: it gates the update half of the loop and the clock,
not just input, so nothing on a timer creeps while you read.

**Three traps, all specificity or floors:**

- The unplated fallback (`#touch #tSel`, two ids) **outranked** the plated
  rule (`html.plated #tSel`, one id + one class), so on a real plate the
  pills jumped back to the top of the screen. Plated rules now carry two
  ids of their own.
- `min-width: 44px` is why they overlapped Ⓐ. A pill declared at 4.6% of
  the plate is 37 px on a 750 px phone and the floor lifts it to 44 — so
  the drawn pill's share does not decide the box, the floor does. Centres
  are now spaced from the floor, not from the art.
- `menu` joined the input map, so the glyph contract had to grow with it —
  and the bound list needed deduping, because TWO buttons bind one control.

Gates: rooms 147 / fx 31 / dev-menu 30 / **smoke 282** / playthrough 13 / hub.

## v15.11 — 2026-08-15 — World 2 looks like World 2, and the world's curtain works again

Wiring `#250`'s levels revealed two things that were only ever true while
three levels existed.

**THE GATE WAS UNREACHABLE.** A flag ends a level, a gate ends a WORLD
(DESIGN §4.2) — and while World 1 was the whole game those were the same
moment, so nothing had to tell them apart. The instant level 4 existed,
raising World 1's big flag auto-advanced straight into it and the gate,
the world's entire curtain, could never fire. **A gated level does not
auto-advance**: the flag goes up and you walk out yourself. And the
curtain is now a *beat* rather than an ending when there is a world behind
it — CLOCKING OUT holds, then World 2 loads.

**THE BACKDROP FOLLOWED NOTHING.** `main.js` built the diorama once at
boot with `buildLayers(scene, 'groundworks')`, so levels 4–6 played World
2 in front of World 1's site. The layer set had no teardown, because
nothing had ever needed one — six full-width planes left in the scene are
not hidden by six more, the near ones are opaque. `layers.js` gains
`dispose()` (every plane, its geometry, material and texture, plus the
background events' own meshes), and `goSite` swaps sets when a room
crosses into another world. Which world a level is in is arithmetic —
three to a world — until a world wants a name that is not its backdrop's.

**And so `pipeworks_*` goes LIVE.** Painted and parked since art lineage
v16, blocked ever since by the gate that fails a live asset nothing
fetches. Now something fetches it. Manifest `v: 25`.

**A test trap worth keeping.** The gate walked out of World 1, then
navigated back to `/eeri/?skip#eeri-1-3` to finish its World 1 checks — and
three of them failed. That URL differs from the open one only in its HASH,
so it is a same-document navigation: the page never reloaded, the run
carried on in World 2, and the checks read the wrong room while the
address bar said 1-3. Every other address check in that file carries an
`?a=N` for exactly this reason. It is not decoration.

Gates: rooms 147 / fx 31 / dev-menu 30 / **smoke 282** / playthrough 13 / hub.

## v15.10 — 2026-08-15 — World 2 has levels (PR 4 of 4)

**Levels 4, 5 and 6 — the Wet Trench, the Pipe Run, the Pumphouse.** The
world's three beats in the order `WORLD2.md` set them: water alone, then
pipes over water, then all of it plus the hoist as the world's exam. The
gizmos were each proved in the `LAB` before a level spent one, which is
what the LAB is for.

**The playthrough gate is the reason to believe it:** a bot finishes all
**six** levels now, and loses the ride zero times in each. `rooms.mjs` is
at 147 — the prover grew with the rooms rather than after them.

**What this unblocks, and it is the point:** World 2's backdrop has been
painted and parked since art lineage v16, and the `pipeworks_*` manifest
entries could not be flipped to `live` because the smoke gate fails any
live asset nothing fetches — and nothing asked for world 2. Now something
does.

**Still to wire:** `main.js` builds the diorama ONCE at boot with
`buildLayers(scene, 'groundworks')`, so levels 4–6 currently play in front
of World 1's site. The layer set has no teardown, so swapping worlds is a
real change to `layers.js` (Art lane) rather than a one-line argument.
Named here so it is not mistaken for the levels being wrong.

Gates: rooms 147 / fx 31 / dev-menu 30 / smoke 274 / **playthrough 13** / hub.

## v15.9 — 2026-08-15 — the hoist: the first solid thing that is not a tile (World 2, PR 3 of 4)

> Submitted as v15.4 — a number already spent, and four releases behind
> by the time it merged. Renumbered at the merge per LEVELCRAFT.md §7.

**The expensive item of world 2, and it is expensive for one reason.** Every
other floor in this game is a character in the grid: collision is a lookup,
meshes are built once per room, and nothing in `Player` has any concept of
standing ON something — entity contact has only ever been a one-frame
impulse (`bounce`, `struck`) after which you are airborne. A floor that
MOVES can be none of those, which is why the gizmo kit stopped at the tile
line on purpose (v14) and why this is its own release.

**`js/hoist.js`** is an entity shaped exactly like `robots.js`'s — it takes
the room's group, adds its meshes to it, answers `update(dt, reduced)`.
Everything it makes lives inside that group or it leaks on a level change.
It moves **vertically only**: a lift is what level 6 asks for, and one that
also slid sideways would have its carry arguing with the player's own run.

**The motion is a TRIANGLE, not a sine**, and that is a design decision
rather than a shortcut. You have to *wait* for a hoist, and waiting is only
fair if the arrival is predictable — a sine spends most of its time near the
ends and reads as a lift that hesitates.

**The carry is one pass in `Player.update`, after the tile pass** — so a
tile always wins, and standing on real ground is never overridden by a hoist
passing underneath. It distinguishes two cases that look the same and are
not:

- **LANDING** — falling, and the feet *crossed* the deck between frames.
  Tested as a crossing rather than an overlap, or a fast fall tunnels
  straight through a platform one tile thick.
- **RIDING** — already carried, still over it, not jumping. **This is the
  one that matters**: a rising hoist comes UP into the feet, so the crossing
  test can never fire, and without this branch the player sinks through a
  lift travelling towards them. `player.carrier` is kept across frames
  because that is the only way to tell the two apart.

**Four rules, four rooms broken on purpose** — the ladder's contract
generalised, plus one a ladder never needed: a hoist that tops out with
nowhere to step off · one whose shaft runs through solid tile · one that
carries you into a **ceiling** (a ladder is static, so if it clears once it
clears forever; a hoist is only wrong for the half of the cycle you are not
watching) · one that goes nowhere.

**And the reach model learns it**, paid on the way in rather than after the
lab complains: anything within a jump of any height the hoist passes through
is reachable. That debt is now paid three times — tarp, pipe, hoist.

`prefers-reduced-motion` **parks it at the bottom** rather than freezing it
mid-shaft, where it would be a floor nobody could reach and a level nobody
could finish. The game stays completable with the animation off.

Gates, each run singly: rooms **103/0**, smoke **265/0**, playthrough
**7/0**. The browser gate proves physics rather than a state flag: he lands
on it, it carries him up, a jump lets go, and he is never left inside a tile.

**Still open, and deliberately PR 4's:** the playthrough bot does not know
how to wait for a lift — it holds `right` every tick on foot, which walks it
off a platform. No level has a hoist yet, so nothing stalls today; it must
land with levels 4–6, which is where it can actually be exercised.

**SHARED files touched:** `js/main.js` (build, update, debug hooks).

## v15.8 — 2026-08-15 — the bucket wakes, and the dev pack gets its five rows

**A fourth enemy: the bucket.** `WORLD2.md` §3 level 5 asks for it and the
behaviour was simply absent from `robots.js`, so the beat could not be
written. It is a **proximity** test, which is the one axis the other three
do not cover — hopper is timing, roller is spacing, skitter is provocation.
An abandoned digger bucket asleep on the floor: it wakes when you **land**
beside it, lifts its head for 0.55 s without moving, chases for 2.2 s, then
settles.

Three rules make it fair rather than merely present:

- **It wakes on a LANDING, not on a radius.** Walking past a sleeping one
  is safe. A radius would teach "never go near the pipe mouth", and then
  the pipe stops being the way across, which is the whole of that beat.
  The landing edge is computed in the robot from the kid's `grounded`
  flag — main.js passes it, nothing new is invented.
- **Asleep and waking, it cannot hurt you.** Otherwise the head-lift is
  decoration: a tell you cannot act on teaches nothing.
- **It gives up.** DESIGN §4.1 has no lives and no death; a pursuer that
  never stops is a different game. The answer is always go round, or wait.

Proved in the `LAB` beside the pipe's far mouth — come out of the pipe and
it wakes, which is level 5's beat in one object. The GLB (`bucket_v1.glb`,
skinned, four clips) stays `placeholder`: `robots.js` is still code-built
for every kind, and the gate rightly fails a live asset nothing fetches.

**The dev pack gets the five rows from PR #235** (`dev/README.md` named
them): warps by fraction of the room, take-the-machine, dig-one,
invincible, hitboxes, copy-state. Four new debug hooks carry them —
`tame` `dig` `invincible` `boxes` — and `dev-menu.mjs` now names all four,
because a hook the pack reads and nothing else does is exactly the silent
break that gate exists for. Two notes on how they are built: invincibility
is an **unexpiring mercy timer** rather than a second path through damage
(a debugging aid must not change the thing being debugged), and the hitbox
preview draws `debug.boxes()` — the numbers the collisions actually use,
not a guess at them.

**Not done, and correctly blocked:** flipping World 2's `pipeworks_*`
layers to `live`. All five PNGs are on disk and the sixth reuses the
groundworks sky, but the smoke gate fails any live asset nothing fetches
and no room asks for world 2 yet. That flip belongs to the level lane's
PR 3, in the same change as the first World 2 room.

**A flake, recorded rather than buried:** *"holding the bucket in the stack
slings the girder on"* failed on one run of `smoke.cjs` and passed on the
next two against the same tree. It is wall-clock sensitive under sandbox
load. It should be re-cut to judge game state, like the rest of that gate.

Gates: 99 / 31 / 30 / **269** / 7 / hub.

## v15.7 — 2026-08-15 — he turns around, and the d-pad becomes a stick

**He was moon-walking, and it is the +z/+x confusion for the third time.**
Running left played the run clip on a body still pointed screen-right.
`pose()` mirrors the facing with `π − θ`, which is correct for the
**code-built** kid — he is modelled facing +x, and `π − θ` sends +x to −x.
It is wrong for the **skinned** rig, which is modelled facing +z: a
rotation of θ about Y sends +z to `(sin θ, 0, cos θ)`, and
`sin(π − θ) = sin θ`, so his x component never changes sign. For a
+z-forward rig the mirror is simply **−θ**, which lands him screen-left
with the same tip toward the camera. One line, and the third symptom of
the same root: the first two were facing the camera while running and
sitting backwards in the cab.

**The d-pad is a stick** (owner: *"the d-pad part should be a larger
on-screen stick like in other games in this repo"*). Every other cabinet
here that takes a thumb reads a stick, and the reason is mechanical:
four rectangles have three seams, and a thumb that drifts onto a seam
stops steering with nothing to feel. `input.bindStick()` is one zone with
a generous deadzone, direction measured from the control's **centre**
rather than from where the thumb landed — a self-centring stick would walk
away from the drawn d-pad within a few presses — plus a knob that follows
the thumb, since the painted cross cannot move. The four zones stay in the
DOM for the keyboard, the accessible names and the unplated fallback, and
go **pointer-inert**; the gate checks that second half, because a live
button sitting on top of the stick would swallow every press and the stick
would look mounted while doing nothing.

**The plate is measured now, not judged.** `padplate_v1.png` is 1024 × 590
and the drawn plate inside it runs x 122…1022, y 75…588 with its yellow
strip ending at y 121. Two owner complaints fall straight out of those
numbers: the plate's centre is x **572** against the image's 512, so drawn
full-width it sits ~6% RIGHT of centre; and the old 496-row crop left 27
rows of yellow behind. So the image box is deliberately **wider than the
screen and pushed left** (`left: -11%; right: 1.8%`, crop `1024/466`) —
the plate lands at 96% of the viewport, centred, with no yellow. A and B
grow to 14% × 24%, being the two controls a six-year-old hits under
pressure.

Gates: 99 / 31 / 30 / **269** / 7 / hub.

## v15.6 — 2026-08-15 — water, the pipe, and the pump verb (World 2, PR 2 of 4)

> Submitted by the level lane as v15.3. That number was already spent by
> the levels PR before it, and 15.4/15.5 shipped while this was open — so
> it lands as **15.6**. The lesson is in `LEVELCRAFT.md`: a number is
> claimed at MERGE, not at authoring.
> **VERSIONS ARE DECIMAL from v15 (2026-08-14).** `vMAJOR.MINOR` — the
> integer is a milestone, the decimal an increment on it. Three lineages of
> this project each burned whole integers on ordinary work and then collided
> on them (there were two v11s and two v13s); a minor part gives increments
> somewhere to go that is not the next milestone's number.
>
> **The `?v=` module tokens stay integers.** They are cache-busters, not
> releases — they track every module-graph change, and the release number
> tracks what shipped. `scripts/versions.mjs` reads both and emits a label
> (`"15.1"`) plus a sort key (`15001`), because one number cannot do both
> jobs: a label cannot be compared (`'15.10' < '15.9'` lexically) and a
> float cannot be displayed (`15.0` prints as `15`).

## v15.5 — 2026-08-15 — the plate is cropped, the bank says dig, the mark is a sticker

Four owner notes from one sitting, and the last of them found a bug that
had been swallowing two other things silently.

**The portrait plate is cropped and centred** (*"can be cropped a bit from
the top and should be very slightly smaller and centered on the screen
along the bottom"*). `#pad` is inset 4% either side and its box is given
the plate's ratio **minus the crop** (1024 × 496 against the image's 590),
with the image anchored to the box's bottom and the overflow clipped. The
crop takes the transparent air and a sliver of the yellow strip off the
top; the controls do not move, because `#touch` keeps the image's FULL
ratio and every hit area is a percentage of that.

**The title logo comes back.** `intro.js` asks `uiAsset('logo')` for it,
and `uiAsset` reads the manifest — which `main.js` was loading **after**
the intro. So the lookup ran against a null manifest every time, returned
null every time, and the code-drawn wordmark shipped in front of a painted
logo that was sitting right there marked `live`. The manifest is a ~2 KB
JSON read; it now happens first, and the intro awaits nothing else.

**The dirt bank asks to be dug.** Paired ▲▼ chevrons at the top of the
face and a hazard-striped board under them — on the BANK, never beside the
machine, so the affordance is on the thing the affordance is about. The
first cut put the board between the arrows and hid ▼, which is the whole
instruction.

**The Toko mark is a sticker on the pad** (*"can be on the game pad but
should look more like a sticker"*): white die-cut border, a few degrees
off square, a shadow, and parked in the plate's deliberately empty ground
— the DMG's blank panel in portrait, the arcade strip's middle in
landscape. `sign()` writes its position inline, so the rules have to
shout, and a `MutationObserver` re-parents the badge into `#touch` once
`.plated` lands so it tracks the plate art at any size.

**The trap, and it is a layer trap, not a z-index one.** The sticker did
not appear. `sign()` sets `z-index: 4` inline (deliberately, so it sits
under a game's HUD) and the plate is `z-index: 5`, so the first fix was an
`!important` 7 — and nothing changed. Nor did **9999**. `#touch` was at
`z-index: auto`, which paints the entire hit layer as a unit *below* `#pad`
— and no z-index on a child can climb out of its own parent's layer. One
line fixes it (`#touch { z-index: 6 }`), and the same line un-buries the
plated buttons' **press tint**, which had been painting under the plate
since the plates were mounted with nobody noticing, because a transparent
button and a buried tint look identical. The gate now asserts the layer
order rather than the badge's number: `z(touch) > z(pad)`.

Gates: 88 / 31 / 30 / 257 / 7 / hub.

## v15.4 — 2026-08-15 — stomp and hurt animate, and both lanes' docs land

**The two verbs finally react.** `eeri_v4` has carried `stomp` and `hurt`
since the art lane shipped it and only `climb` was wired, so the biggest
moments in the game — bouncing off a robot, taking a hit — played the run
cycle. They are **one-shots over the top of the state machine**, not
states: the kid is airborne a frame after a bounce and running again a
third of a second after a knock, so driving them through `CLIP_FOR` would
either never fire or never end. `ClipDriver.once()` owns the rig for the
clip's own length, capped (0.4s stomp, 0.55s hurt) because a clip that
outlives the moment reads as a hitch rather than a reaction.

**The first wiring of it never fired at all, and nothing would have said
so.** `main.js` resolves stomps and hits AFTER `player.update()` has drawn
the frame, so the one-frame flag was set too late for that frame's visual
and cleared at the top of the next update before it was ever read. The
game plays identically with a rig that simply never reacts — no gate, no
error, nothing. Fixed by firing at the MOMENT, from `bounce()` and
`struck()` themselves, and the smoke gate now drives both and asserts the
clip takes over **and hands the rig back**.

That release check is judged on **game time, not the wall clock**. My first
reading said the one-shot never released; it had, and the sandbox was
simply rendering at a few frames a second — this project's oldest trap,
caught here only because the probe was rewritten to ask the game.

Also in: both lanes' pending work, all documentation — the art lane's World
1 source-pool index, and the levels lane's World 2 plan with its correction
that world 2's backdrop already exists (`pipeworks_*` shipped in PR #236
and is parked as placeholder).

Gates: 256 smoke, 88 rooms, 7 playthrough, 31 fx, 30 dev-pack, hub green.

## v15.3 — 2026-08-15 — the pad plates are mounted, and the controls are drawn

PR #236 shipped both touch plates and PR #234 landed on top of it, but
nothing MOUNTED them — the art was live in the manifest and the game still
drew its own circles. Owner: *"the vertical controls is not the Gameboy
look."* Correct, and the miss was this lane's: the art lane's submission
listed mounting as our work and we went to deploy without doing it.

**Two plates, because they are two objects.** Portrait gets the Game Boy
DMG face; landscape gets the arcade control-panel strip whose middle is
deliberately empty, because in landscape the middle of the screen is the
game. The DOM buttons keep their ids and become **transparent hit areas**
over the drawn controls, so `js/input.js` binds them unchanged.

Both PNGs carry a lot of transparent air above the plate, which is what
makes a full-width image work on a short phone: the painted face is about
half the rendered height, so the landscape strip covers ~40% of a 390px
screen rather than the ~72% its 3:1 ratio suggests.

**Four things this cost, each a real bug rather than a tidy-up:**

1. **Neither plate ever displayed at first.** `#pad img` is one id plus one
   type and outranks a bare `#padP`, so `display: none` won. Specificity,
   not a typo, and invisible until measured.
2. **The signature landed on the A button again.** Its coarse-pointer inset
   of 92 was measured to clear a row of 62px circles; the plate owns the
   whole bottom strip now, so 92 sits on the drawn A. Raised to 210, which
   clears the painted face in both orientations. v6 fixed this once for
   jump — the third time it has bitten.
3. **The face buttons overlapped each other** in landscape, which means an
   ambiguous press: jumping when you meant to climb into a machine.
4. **The 44px floor and the drawn d-pad genuinely conflict.** At 390px wide
   the DMG plate is 225px tall and its d-pad arms are about 20px, so four
   zones that each clear the floor cannot also be disjoint. Adjacent zones
   are how a virtual d-pad has always worked, so the gate now allows
   overlap BETWEEN D-PAD MEMBERS ONLY and still refuses it anywhere else.
   **A note back to the art lane:** for portrait phone use the plate wants
   its controls drawn larger relative to the face — the hit zone is
   currently more than twice the picture of the switch.

The old "never more than two rows tall" check was this lane's rule for a
layout this lane drew. The arrangement is the art's now, so it is replaced
by what actually matters: the plate is mounted, and every hit area sits on
it.

If a plate 404s or is still `placeholder`, `.plated` is never set and the
drawn circles stay — the game is playable either way, same as the rest of
the seam.

Gates: 251 smoke, 88 rooms, 7 playthrough, 31 fx, 30 dev-pack, hub green.

> **VERSIONS ARE DECIMAL from v15 (2026-08-14).** `vMAJOR.MINOR` — the
> integer is a milestone, the decimal an increment on it. Three lineages of
> this project each burned whole integers on ordinary work and then collided
> on them (there were two v11s and two v13s); a minor part gives increments
> somewhere to go that is not the next milestone's number.
>
> **The `?v=` module tokens stay integers.** They are cache-busters, not
> releases — they track every module-graph change, and the release number
> tracks what shipped. `scripts/versions.mjs` reads both and emits a label
> (`"15.1"`) plus a sort key (`15001`), because one number cannot do both
> jobs: a label cannot be compared (`'15.10' < '15.9'` lexically) and a
> float cannot be displayed (`15.0` prints as `15`).

## v15.2 — 2026-08-15 — every level has an address, and falls stop teleporting

**`EERI 1-1`** (owner's direction, and it is Mario's scheme because that is
the one every parent already reads). World and level, both 1-based, three
levels to a world exactly as DESIGN §4.1 fixes it — so `1-3` closes world
one and `2-1` opens world two. It is a URL: `/eeri/#eeri-1-2` boots straight
into that room, which is what makes a level shareable for a playtest.

**It is a naming layer, not a second list.** `js/levelid.js` is pure — no
three.js, no DOM, so `test/rooms.mjs` proves the mapping in plain Node — and
the game still runs on one flat index with `goSite(i + 1)` as the whole of
"next level". No room knows which world it is in, because the mapping is
arithmetic over the index.

Four decisions:

- **The address space is the whole planned twelve from the start.** A level
  is addressable the moment it is authored, so `#eeri-2-1` is a link
  somebody can hold before world 2 is built: it opens **1-1** rather than a
  black screen, and so does nonsense.
- **Forgiving in, canonical out.** `#eeri-1-2`, `#EERI-1-2` and `#1-2` all
  mean the same level — the failure mode is a child or a parent typing it —
  and the bar is rewritten to the full form afterwards.
- **`replaceState`, never `location.hash =`.** Assigning fires `hashchange`
  back at the handler that just changed the level, and the game reloads the
  room it is already standing in. `gameoflife` documents the same trap.
- **The HUD prints the address beside the name** (`1-2 · LEVEL 2 — THE
  SCAFFOLD`) and so does the tab title.

It composes with the title screen rather than fighting it: the intro is
`?skip`-able for the gates and the address is a fragment, so `?skip#eeri-1-2`
is a level and `#eeri-1-2` alone is the title screen then that level.

### the bug, and it was live on the trunk

**Falls used a hardcoded `x = 43`.** `Player.update`'s fall handler carried a
LEVEL 2 coordinate — it sits at that room's third ladder — left behind by a
debugging session, so *every* fall in *every* level teleported the kid there,
bypassing `level.fallRespawn()`, which already existed and already did the
right thing (the near lip of whichever hole took you, else the last
checkpoint passed).

Found by the **playthrough gate**, the only one of the four that could see
it: `rooms.mjs` proves a room is reachable and cannot watch a fall, and a
human reads it as "the game put me somewhere odd". The owner's experience
analysis filed the same thing as **P0** independently. The general lesson is
new to this log: **a debug constant in shipping code outlives the debugging
session.**

### and two documents

**`LEVEL2.md`** — the worked example. Every level here is cut from one shape,
so one level is documented completely: the four beats object by object with
real coordinates, the skill ladder it sits on, the `check()` rules that bite
on it, what building it taught, and where it still falls short against the
owner's analysis. Every number is read out of the compiler, and the file
carries the snippet to regenerate them.

**`WORLD2.md`** — the grey box for Pipeworks (DESIGN §4.2). Theme, three
levels on the four-beat pattern, the art queue with the `pipeworks_*` layer
table matching the rects `smoke.cjs` measures, two machines on the
excavator's node contract, and an honest costing: water and the pipe are
cheap re-dresses, the hoist is not — every solid in this game is a tile and a
moving platform cannot be one. **Not a to-do list:** the owner's analysis
says explicitly not to prioritise more levels yet.

### the reconciliation this entry is landing through

This work was built on a branch that had assembled the three lineages
**independently of `main` doing the same thing**, because the branch was
started without the `git fetch origin main gh-pages` that CLAUDE.md's Eeri
section requires. Both trees then wrote a v12, a v14 and a v15 with different
content — a fourth lineage, and exactly the collision the decimal scheme
above was introduced to stop.

`main` won on every overlap, because `main` is the trunk: its assembly, its
`v15.1` language/title/FX pack, its decimal versioning, its `REACH.gap` of 4.
Only the work `main` did not have was carried across — the respawn fix, the
address, and the two documents — re-applied against `main`'s newer
`main.js`, `smoke.cjs` and `rooms.mjs` rather than merged, since a merge
reported 23 conflicts and would have deleted eight modules. The abandoned
branch's own `v15`/`v16` numbering is void; nothing referenced it.

## v15.1 — 2026-08-14 — three languages, a title screen, an illustrated pad, and the dev/FX pack

Four owner asks in one pass, and one of them was overdue by fourteen
versions.

**The game speaks fi / en / ja.** It had no i18n at all, which means the
Finnish six-year-old it is built for had been reading it in English the
whole time. `js/lang.js` is the pack — English is the **per-key** fallback
so a half-finished language ships rather than not shipping, the tongue is
detected once from the browser and then obeyed, a choice persists under
`eeriLang`, and `<html lang>` is written before anything paints. Every
in-play prompt moved into it; the glyphs do not translate because they are
the same in all three.

**A title screen** (`js/intro.js`), which the game did not have — it booted
straight into level 1 from a `#boot` div that said EERI and vanished, which
is a loading state, not a title. The owner's words, verbatim: **eeri /
seikkailee työkoneiden ja robottien maailmassa**. It goes up *before* the
scene build and is awaited *after* it, so the player reads the name and the
story line while three megabytes of layer art come down behind them — an
intro shown after the loading finishes costs time instead of hiding it.
`?skip` walks past it for the gates.

**The logo is behind the asset seam and art is drawing the real one.**
`manifest.json` → `ui.logo`, with a new `uiAsset()` in `assets.js` because
the layer path returns a `THREE.Texture` and a title logo is DOM, not scene.
A code-drawn wordmark ships until the file lands and comes back if it 404s.
The contract is written out in `assets/README.md`: 1120×440, middle 90% safe,
must hold against the sky-blue gradient with no box behind it.

**The pad is the owner's layout, and the buttons are pictures.**

```
      ▲
  ◀   ▼   ▶            Ⓑ   Ⓐ
```

Down sits between left and right because it is the least-used direction and
the middle is the hardest place for a thumb to hit by accident, while ◀ ▶
keep the outside where the thumb rests. Still two rows — a landscape phone
is short, and a full four-way cross has already been tried and pushed the
hint into the middle of the picture.

Each button now carries **a small picture of what it does** (owner: *"like
old arcades with illustrated backboards"*): Eeri running for ◀ ▶, climbing
a ladder for ▲, a bucket for ▼, and the two face buttons in machine yellow.
`js/glyphs.js` draws them as inline SVG rather than shipping a sheet — they
scale from a 13px hint line to a 62px button, they re-colour through
`currentColor`, and a set that is a file drifts from the game that uses it.
A painted sheet can replace them through `useGlyphSheet()`.

**The dev / FX pack** (`CLAUDE_HANDOFF.md`, `EERI_DEV_PACK.md`). Tools for
iterating on feel, built so they cannot destabilise the game:

- `dev.html` **frames `index.html` rather than copying it**, so what is
  inspected is byte-for-byte what ships. This repo has paid for the
  copy-drifts bug more than once.
- Effects fire from **polling** `window.__eeri`'s debug state and reading
  events out of the differences — zero hooks in `main.js`. Honest limits,
  both tested: a poll sees only a net change, and a level change must fire
  **nothing** (every counter resets on a new room; without that guard the
  first frame of level 2 fired a dig, a stomp and a clear at once).
- `js/fx.js` and `js/audio-fx.js` **inject** three.js and WebAudio instead
  of importing them, so `test/fx-smoke.mjs` runs the whole spec, pool and
  inference in bare node — no browser, no GPU, no audio device.
- Sound is synthesised, never sampled, and everything goes through one
  master gain. `test/dev-menu.mjs` fails on a binary audio file.
- One line was added to the game: `THREE, scene` on the `__eeri` handle. A
  particle has to be added to something.

`test/dev-menu.mjs` exists for the failure nothing else can catch: the pack
reads hooks nothing in the game depends on, so renaming one breaks the pack
and **nothing else fails** — the menu would quietly show dashes while the
effects quietly stopped.

Two of the new gate checks were wrong on their first cut and are worth
recording: one matched the *comment* in `main.js` explaining why the scene
is exported, and one asserted every prompt contains a glyph when several are
plain sentences ("CARRY IT TO THE GAP"). Both were tests of the clock rather
than of the rule.

**Documented, not just built** — the standing rule is that the art pipeline
reads `DESIGN.md` §6 alone and knows what to make next, so §6 caught up in
the same pass: the glyph set moved to §6.1 "already live, do not remake"
with the reasons it is drawn rather than a sheet, §6.4 records the owner's
illustrated-backboard direction and the pad layout the gate asserts, §6.4.1
is the title logo as art's next UI item, and **§4.4 states the three
languages and what they cost art — no text in any asset, ever**, since a
painted word can only be made three times or be wrong twice.

Gates: 77 prover, 190 smoke (up 33), 7 playthrough, 31 fx, 30 dev-pack, hub green.

## v14 — 2026-08-14 — the third lineage joins, and the number skips

**v13 is deliberately not used.** There were *three* Eeri lineages, not
two, and this is the third joining: `claude/eeri-platformer-levels-dtfh0x`
had its own v11, v12 and v13 while `main` had its own v11 and v12. Taking
either 13 would have made two different v13s. **The joined tree is v14 and
neither lineage ever wrote that number.**

**This one merged the other way round from v12, and that was the finding.**
The levels lane was *ahead* on the Design/Level core, so it became the base
rather than the graft:

| | main (v12) | levels lane | joined (v14) |
|---|---|---|---|
| room prover | 30 checks | **77** | 77 |
| smoke | 157 | 172 | **172** |
| playthrough | **7** | *absent* | 7 |

It brought the **midway checkpoint** (locked in DESIGN §4 since the first
plan and still missing here), the **gizmo kit** — belts that carry you and
tarps that throw you, with the prover refusing a belt that walks you off an
edge you did not choose and a tarp that throws you into a ceiling — the
**golden bolts** wired to the HUD, `landedOn` split out of `stompedBy` so a
roller can be landed on without being killed, `cutJump` and `justBounced`,
a flattened parts list so one helper can return several parts, and levels
with names instead of numbers.

**Three things only `main` had were grafted onto it:**

1. **The facing fix.** `SKIN_YAW` was `-PI/2` stacked on top of
   `FACE_TURN`'s `0.42pi`, which swung Eeri round to face the camera while
   running and sat him backwards in the cab. One cause, two symptoms, and
   the levels lane still carried both.
2. **The manifest could not bust its own cache** — fetched at `?v=1` while
   the manifest inside said `v: 11`. It is the one file that cannot bust
   itself: hold a stale copy and you keep the old art forever with every
   asset URL inside it still perfectly correct.
3. **`playthrough.cjs`, restored.** That branch had no playthrough gate at
   all — the gate that exists *because* the prover once passed a level
   nobody could finish. It passed on their levels unmodified, which is the
   single best evidence this merge is sound: a bot that had never seen
   their rooms finished all three and was never thrown out of a cab.

**Why it forked, and what actually fixes it.** All three lineages branched
before `CLAUDE.md` said Eeri existed, so no agent was told the project was
there, who owned which module, or that `gh-pages` is a deploy target. The
docs now say all three (`CLAUDE.md` § Eeri, both copies). The evidence it
works: the art lane branched *after* that commit and its very next commit
was "replant the art lane on main, per the new lanes rule" — it read the
lanes table and complied. This lineage branched before it, and did not.

**A merge is still not a git merge here.** `--allow-unrelated-histories`
was tried and abandoned: the levels lane descends from `gh-pages`, so
merging it drags the whole deployed site — toko-drop, toko, voxel — into
`main`. The join is scoped to `eeri/js`, `eeri/test`, `index.html` and the
manifest; `main`'s docs are kept whole.

Every module token unified at `?v=14`. The levels lineage's own log is
archived below rather than overwritten.

Gates: 77 prover, 172 smoke, 7 playthrough, hub green.

## v12 — 2026-08-14 — the two trees become one, and the docs say why

**There were two Eeris, and neither knew it.** `git merge-base
origin/main origin/gh-pages` returned *nothing*: no common ancestor. One
lineage carried the gameplay (the facing fix, glyph controls, stomp, the
building flag, ladders, the whole test suite), the other carried the art
(the craft material kit, the v2 crafted layers, a paper sky, painted
machines). **Both called themselves v11**, so nothing looked wrong from
either side, and the owner's report — "Eeri still faces the camera, the
instructions still say WASD" — was one fact wearing two hats: the live
site was the other lineage.

This is that merge, and it is a merge by KIND rather than by branch.

**How, because the how is reusable.** The art lineage's own log named its
starting point ("design v6 × crafted art"), and `main`'s v6 commit turns
out to be byte-identical to `gh-pages` in `parts.js`, `rooms.js` and
`input.js`. So there *is* a content ancestor even though there is no git
one, and every shared file could go through a real three-way merge
against it instead of being picked wholesale. Fifteen files, eleven
conflicts, and every conflict but three was an import line.

What each side kept:

- **Art wins the art**: `craft.js` and the material kit (card / felt /
  balsa / flute, greyscale maps multiplied onto palette colours), the
  crafted v2 layer set and the paper sky layer, the repainted excavator,
  `ASSET_PLAN.md`, and the `craftBox` routing through `level`, `pieces`,
  `excavator`, `crane`, `hazards`, `robots`.
- **Gameplay wins the logic**: `SKIN_YAW = 0` (he runs sideways again),
  the glyph controls, the stomp, `fallRespawn`, the ladder block, the
  three-phase flag, the re-laid levels, `test/`.
- **One graft each way.** The flag replaced the art lineage's balsa gate
  posts, so `flag.js` now builds through `craftMat`/`craftBox` — a flag
  in smooth plastic beside painted-wood machines would have been a
  regression nobody would have attributed to this merge. And the sky is a
  sixth layer, so `assets/README.md`'s size table and the gate that reads
  it both learned about it.

**The token pass is the other half.** The merge produced `assets.js?v=3`
in one module and `?v=4` in another — the exact split that has silently
unplugged the layer art twice before. Every module now carries `?v=12`,
one token, bumped together.

**And the fix that matters most is not code.** `CLAUDE.md` — the file
every agent reads first — mentioned Eeri **zero times** across 1,153
lines. That is why three lineages exist: no agent was ever told the
project was there, who owned which module, or that `gh-pages` is a deploy
target rather than a workspace. It now carries an Eeri section with the
reading order (`PHASING.md` first — it is newer owner direction and
supersedes the rest), a LANES table naming who owns what and which three
modules are shared, the branch rule, the four gates and the traps. The
`gh-pages` copy of `CLAUDE.md` — a different, older file, which is what
the art agent actually reads — got the same section plus a header saying
where it is standing, and that branch's `VERSIONS.md` got a FORK NOTICE.

A version number cannot detect a fork. The next agent to write a heading
has to read the other branch's log first, and now the docs say so.

**One more found by looking at the deployed build rather than at the
tests.** `assets.js` fetched `manifest.json?v=1` while the manifest inside
said `v: 12`. The manifest declares the cache token for every asset, so it
is the one file that cannot bust itself — a returning visitor holding the
cached copy at the old token never learns a new one exists and keeps the
old art forever, silently, with every asset URL in it still correct. The
fetch carries the manifest's own version now and the gate asserts the two
agree.

Gates: 157 smoke, 30 prover, 7 playthrough, hub green.
## v23 — 2026-08-14 — the open failure is closed: it was three bugs, all mine

v21's known-open "walking out of site 1" check is fixed. origin/main ran
green in a worktree, which pinned it to this branch, and the chase found
three stacked faults:

1. **`assets.js` threw on `rig:"prop"`** — the node loop assumed every
   non-skinned model declares `nodes`, so every pickup fell back to its code
   placeholder with only a console warning. The bolt GLB was never actually
   on screen. Props now return whole.
2. **The bolt's placeholder builder returned a bare Group** where the seam's
   contract says builder and live path return the same `{root}` shape — "so
   game code cannot tell them apart". It worked on whichever path was
   exercised that day and crashed on the other.
3. **The real killer: a hundred of a thing is a budget of its own.** The
   live bolt was Meshy raw — ~4k tris and a 1024² texture — and 100 clones
   dropped headless rendering to 6 fps, which starved the gate's 8-second
   walk-out. Remeshed (5 cr) to 500 tris, packed at 64px texture: **43 KB**,
   from 3.3 MB.

The diagnostic that settled it: bolt as placeholder → 189/0 green; bolt
live-heavy → the one red. Not flakiness, not level geometry — draw cost.

Gates: 189 smoke green on the placeholder run; final live-bolt confirmation
run below.

## v22 — 2026-08-14 — Eeri leans over his own logo, and landscape gets its arcade plank

Both from owner notes on v21, same day:

- **`logo_v2.png`** — "needs to have Eeri the character involved, coming
  towards the camera pov from top of the text box, waist up." He leans over
  the sign's top edge like a kid over a fence: body behind the plate, head
  and hands breaking above it. Built with `--ref E1-eeri-tpose` so he is the
  SAME kid as the cast model rather than a re-imagining — the ref carries
  the character, the sign is ours and is described. v1 removed.
- **`padplate_landscape_v1.png`** — "wider and thinner look, maybe more
  arcade background board feel." Not a stretch of the portrait DMG plate but
  a different object: an arcade cabinet control-panel strip, joystick ball
  far left, B/A + SELECT/START + grill far right, and the whole middle
  deliberately EMPTY — in landscape the middle of the screen is the game.

The portrait DMG plate is unchanged and now named `padplate_portrait`.
Mounting all three (title state, per-orientation plates, transparent hit
areas over the drawn controls) is Design/Level + shared-file work.

Known open from v21 stands: the walk-out-of-site-1 check still fails (188 of
189) and is still not isolated.

Gates: 188 smoke + 30 rooms, 1 known failure.

## v20 — 2026-08-14 — the pickups are 3D, and the gate learns a third rig

DESIGN §6.3's collectables. The bolt now comes through the asset seam
(`bolt_v1.glb`) instead of being two cylinders built inline, and world 1–3's
tokens exist as `token_toolbox` / `token_blueprint` / `token_bolt`.

**§6.3's real requirement is a SILHOUETTE test, not a look test** —
"unmistakably NOT a bolt at 32 px, different silhouette, not just bigger" —
so `art-src/tools/silhouette.mjs` (new) renders each one keyed, at 32 px, as
a flat black shape, which is all the player's eye actually gets. The four
read as: a blob with a hole (bolt), a winged V (golden bolt — allowed to be
a bolt because it IS the golden one, so the wings carry it), an arch with
daylight under it (toolbox), and a long diagonal (blueprint). Distinct as
pure shapes, which is the contract.

**A pickup's origin is its CENTRE.** It floats and bobs; the foot-contact
rule in assets/README governs things that stand. Shipping these base-anchored
would have hung every bolt half a tile high. `packprop.mjs` (new) takes
`--anchor center|base` and says why.

Weight: Meshy returned 3.3 MB each — a 1024² texture for something drawn
32 px wide. `packprop.mjs` re-exports at 128², which is 240–307 KB, inside
assets/README's 400 KB budget for the first time in this project. The
textures are downsized rather than stripped-and-painted because a Meshy prop
is a single `mesh_node`: a `paint` map could only give it ONE colour, and the
bolt's grey collar against the yellow is the read.

**The smoke gate learned a third kind of rig.** It knew skinned characters
(declare CLIPS) and hand-cut models (declare NODES) and failed all four
pickups, which have neither. `rig: "prop"` now declares *no moving parts* and
is asserted as such — saying it beats exempting it, because a prop that
quietly grew an animated part is still caught.

Two live bugs fixed on the way in, both from a code placeholder becoming a
real GLB: the collect fade walked `b.children`, which reaches a Group's
direct children but never the Mesh inside a loaded GLB (Group → Object3D →
Mesh), so bolts would have popped without fading; and cloned GLB materials
are shared and opaque, so one collected bolt would have faded every bolt in
the level at once.

Cross-lane, declared: `js/main.js` (shared) routes bolts through `getModel`,
and `test/smoke.cjs` gains the prop contract.

Gates: 186 smoke + 30 rooms + 7 playthrough.

## v19 — 2026-08-14 — the enemy family is three deep

DESIGN §6.2 #1 — "nothing is more used and nothing is missing more" — was
one enemy across twelve levels. Now: `hopper_v1.glb` (24 bones; idle/walk/
run/**hop** — 417 Hop_with_Arms_Raised IS the fixed-rhythm hop §3 asks for)
and `bucket_v1.glb` (22 bones; idle/walk/run/**wake** — 271, measured
head-led at 0.12 against near-still limbs, so the look-up is the telegraph
itself; then `run` chases). Both on the bolt-bot body plan, both rigged
FIRST TRY — the volume rule from v17 held twice more. Both `placeholder`
until js/robots.js consumes them.

The **roller stays a vehicle** (PHASING routing: wheels → sliced nodes,
never a rig). Its concept is in `art-src/bots/B-roller.jpg`: domed top that
reads as un-landable from across a room — §3's rule for it — with its
notice-tell lamp on a stalk. Mesh + slice is a follow-up; it needs
`slice.mjs`, not the rigger.

Costs this batch: 60 cr meshes, 12 cr clips — and **rigging billed 0** on
both (the rig charge appears to have moved into bundle pricing). Balance
1732 → all of Phase A's remaining art fits several times over.

Gates: 174 smoke + 30 rooms.

## v18 — 2026-08-14 — the two new verbs animate

DESIGN §6.2 #2, verbatim: "the two new verbs have no animation at all."
`eeri_v4.glb` fixes that with three library clips on the existing rig —
`climb` (438 Ladder_Climb_Loop, chosen over the fast/slow variants because
the game HOLDS a climb, so it has to loop), `stomp` (470 Jumping_Down, the
crouch-and-rebound), and `hurt` (178 Hit_Reaction — a plain flinch; the
library's other reactions are punches and gunshots, which have no business
in this game). 9 credits, `art-src/tools/meshyrig.mjs anim`.

The full action library with names is at docs.meshy.ai/en/api/animation-library
— found while hunting a hurt clip, and better than the rough id ranges this
repo had been navigating by.

New FILE name (eeri_v4, not a rewrite of v3) per the versioned-URL rule.
Clips measured moving in the packed file before install: climb forearm 0.22 /
leg 0.20, stomp 0.68 / 0.55, hurt 0.36 across the board — none dead.

One declared cross-lane line in js/kid.js: `CLIP_FOR.climb` pointed at
`'walk'` as a stand-in and now points at the real clip. Wiring `stomp` and
`hurt` into the state machine is real behaviour work and stays with
Design/Level — the clips are on the model waiting.

Also concepted on the rigged body plan: `B-hopper2` and `B-bucket2`
(art-src/bots/), the next two family members. Not yet meshed.

Gates: 166 smoke + 30 rooms + 7 playthrough.

## v17 — 2026-08-14 — the bolt-bot rigs, and why the first two did not

PHASING §2's highest asset-value-per-credit item: ONE Meshy-rigged biped that
the whole non-violent enemy family is re-headed and retextured from, so the
game stops being one enemy type across twelve levels. `boltbot_v1.glb` — 24
bones, feet at the origin, `idle`/`walk`/`run`, 1.1 MB. It sits in the
manifest as **placeholder** until `js/robots.js` asks for it, because the
smoke gate fails a live asset nothing fetches.

**Two rigs were rejected before this one, and the reason was not the pose.**
Both were in a strict T-pose with daylight through both armpits and between
the legs — exactly what ART_PIPELINE's T-pose rule asks for — and Meshy
answered *"Pose estimation failed, please provide a valid model"* both times.
The second attempt even had textbook human proportions: visible neck,
shoulders wider than hips, arms as long as the legs, elbows and knees halfway.
Rejected again.

The answer was in `art-src/E1-eeri-tpose.jpg`, the concept that rigged first
time months ago: **his legs merge at the hip with no daylight at all, and his
arms are barely 40° from his sides.** He breaks the stated rule and rigs
anyway. So the rule was mis-stated. What the estimator wants is **volume** — a
body it can fit a skeleton *inside*. Eeri is a solid toy with mass; both
failed bots were tubes stuck onto a box, and there is nothing inside a tube.

The fix, and the general lesson now in ART_PIPELINE: for anything non-human,
`--ref` a character that has already rigged, take its BODY PLAN, and disown
its costume in words. The third bolt-bot did that and rigged first time. Be a
robot in the faceplate and the surface, never in the construction.

Cost of learning it: 90 credits of meshes (the two failures charged 30 each;
**a failed rig charges nothing**), then 5 for the rig and 3 for the idle clip.

Verified by measurement, not by eye (`art-src/tools/botmeasure.mjs`, new):
every driven joint travels in `walk` and `run` — forearms 0.15–0.23, legs
0.12–0.16 — against an idle that is correctly near-static at 0.004–0.011. A
dead joint renders completely plausibly, so this is the only honest check.

Not done here, and deliberately: **the stomp squash is CODE, not a clip**
(PHASING §1) and `js/robots.js` is Design/Level's file. The rig ships with a
root the game can scale; the flatten-and-pop belongs to that lane.

> **A note on the numbering.** Two lineages both shipped a "v10" and a "v11":
> main's are gameplay (the machine on the route; ladders and vertical levels),
> the art lane's were the material kit and the painted machines. The art
> entries below are renumbered **v12–v16** to continue from main's v11 rather
> than collide with it. Their own text still refers to itself by the old
> numbers in places, and that is left alone — rewriting the record to look
> tidier than it was is how the traps stop being findable.

## v16 — 2026-08-14 — world 2's backdrop, built ahead of need and parked

The pipeworks layer set (DESIGN §4.1 "pipes/water") — built now because the
whole run cost ~nothing on the v14 model policy, parked because §6.2 #5 says
it is due at level 4, which does not exist yet. It ships in the manifest
under `layers.pipeworks` with status **placeholder — deliberately**: the
smoke gate fails any live asset the game never fetches (the v6 bug class,
2.7 MB shipped and never requested), and no level plays world 2 yet. Level 4
flips six words to "live" and nothing else; the seam (`buildLayers(scene, world)`) has taken a
world name since v6, so when level 4 lands it is one string in the room def.

- **28-piece pool** (`art-src/craft/pipeworks/`): waterworks skyline (water
  tower, gasometer, pump station, elevated pipeline, crane), the far water
  structures (tank tower, pipe rack, pump house, standpipe, a lattice pipe
  bridge), a mid kit of pipes at hand height (runs, a red-wheeled valve, an
  elbow, pump skid, sluice, pipe stack), wet near clutter, dark fore
  occluders, and three grade strips with standing water let into them.
- **Water is CUT PAPER** — layered blue card with scalloped torn edges and
  paper foam curls, never a rendered liquid. The near lane carries it as a
  wide strip sunk half into the grade.
- **23 of 26 concepts on base nano banana** (flash); Pro only for the three
  structural heroes. Owner's call, and the strata A/B backs it: flash results
  are equivalent outside fine lattice work.
- `build-layers.mjs` gained a **`WORLD` switch** — per-world pool + layer
  config over the same world-agnostic rects — and a per-piece **`sink`**:
  some pieces keep a sliver of white base (legit ink the key is right to
  keep), and burying the feet in the grade is cheaper and more honest than
  re-rolling for a perfect crop. P-mid-tower is borrowed from the groundworks
  pool deliberately: one shared silhouette ties the worlds to one site.
- The sky entry points at the groundworks sky — world-agnostic until a world
  needs its own (the evening set will).

Composition acceptance (full-width strips): far and mid pass cleanly; the
skyline needed the hero rate halved after three identical cranes landed in
one screen — one hero piece per pool makes the hero rate the repeat rate.

## v15 — 2026-08-14 — the ground stops being wallpaper

The owner, on v12: *"I thought it was already done."* It had been — twice. v10
gave the earth the material kit and v11 fixed the detail map's contrast, and
both were real fixes on the MATERIAL axis. Neither touched composition, which
is why ~30% of every frame was still an evenly-spaced motif marching across
136 world units between four dead-straight horizontals. Machine-perfect is the
one thing the reference is not.

- **Each stratum takes its own section at its own scale.** They shared one
  `flute` map, so four bands were four tints of one stamp.
- **The boundaries INTERLOCK instead of running straight.** Each band sends
  tongues of itself into the band below at varying widths and depths, drawn
  per solid run so a dug hole is never bridged. This replaced a first attempt
  that laid a torn-card strip along each boundary — which was worse, and
  usefully so: it turned four straight lines into four regular rows of
  identical bumps, i.e. the same failure with more ink. **A boundary wants to
  be irregular in POSITION, not dressed.** The geometry version costs no asset
  at all.
- **The face carries things you can name** — a paper-tube pipe with a tape
  band, a crushed drum, a root, broken brickwork, stone clusters, a bottle —
  keyed cutouts placed deterministically, knocked back in value so they sit in
  the earth rather than on it, and skipped where they would float over a dug
  pit. The v4 "cobbles" they replace are ninety grey dodecahedrons mixed toward
  INK on a brown face: invisible, which is why the section read as empty
  however much material was thrown at it.
- **The grass lip gets its felt fringe**, tiled at the strip's own aspect.

**A DETAIL MAP MUST TILE, WHICH MEANS IT MUST BE FEATURELESS**, and this cost
two rounds. The strata sources inherited the house craft block, which names
split pins and masking tape, so every section came back with fixings in
specific places — correct for a piece, fatal for a map, because a map repeats:
at a 3-unit repeat you could count the same brass pin forty-five times.
`detailmap.mjs` gained a **`highpass`** argument (subtract everything coarser
than a radius; the features are large and the fluting is fine, so one number
separates them). That fixed two of the four. It could not fix `packed` and
`gritty`, which are photographs of a specific card *assemblage* — the
arrangement is the subject, and no filter turns an object into a material.
Both were pulled; those bands fall back to `flute`, which is genuinely
uniform, at two densities. **The test is TILE IT 3×3 AND LOOK** — a single
patch of all four reads as convincing card, and only the 3×3 shows which two
are objects.

Also fixed: the first cut placed all 46 face cutouts between y −0.5 and −8,
which is almost entirely below the bottom of the frame — loaded, lit and
rendered where nobody would ever see one.

**Postscript — it was the prompt, not the model.** The credits came back and
the three failed sources were re-rolled against both models on the fixed
brief. All three came out right on both, which settles it: the earlier
failures were the house craft block leaking fixings into a texture, not the
generator. And **base nano banana (`gemini-2.5-flash-image`) produced the
best-tiling swatch of the four**, beating Pro — Pro put repeating white blobs
in `gritty`. Pro won `gritty` and the torn edge. So the standing rule is
**generate on flash, escalate to Pro only when a look fails**; Pro's clear
advantage is a piece with internal structure, where the subject is an object.
All four strata are live again.

Gates: 156 smoke + 29 room-prover.

## v14 — 2026-08-14 — the layers are COMPOSED, not tiled

The owner's note on v11 was that the assets were not good enough yet, and
then, looking at them: *"a lot of the backgrounds looked like it stopped
abruptly or that it's not connected to ground. generally they are flat and
need more definition or edge contrast."* Rendering a full layer strip instead
of a screenshot showed why, and it was not a material failure.

**Every layer was ONE generated segment stamped across the rect with a gap
between copies.** In one 1280px frame at x=78 you could count three identical
half-built frames at identical heights with three identical cranes above them;
across the whole strip roughly half of each layer was empty air. The segments
themselves were on target — balsa standards, split-pin bolts, corrugated cut
edges, all of it — so every previous pass had been improving the thing that
was already right.

So the unit of generation stops being a segment and becomes a **piece**, and
`build-layers.mjs` becomes a compositor:

1. **A pool, not a tile.** 36 pieces (`art-src/craft/pieces/`), each ONE object
   on magenta with no ground under it. The tool finds its ink bounds, gives it
   a world height and places it.
2. **A height profile.** Each piece carries its own world height and jitters
   around it; `hero` pieces — cranes, a lift core, a chimney stack, a tall
   scaffold — appear rarely and stand well above the run. A run of 13s with an
   occasional 21 is a skyline; thirteen 13s is a fence.
3. **A continuous grade, and feet that are buried in it.** Each ground lane
   gets a torn-card ground line tiled the full width, and then the SAME strip
   again in front at half height, so every piece is planted rather than
   standing on air. Drawn only behind, a grade is a backdrop and the cutouts
   still float — which is the "not connected to ground" read exactly.
4. **Edge contrast.** Every piece drops a hard-edged cutout shadow onto
   whatever is behind it (which is what Crafted World's flat sets actually do)
   and each lane's contrast is pushed back up before the depth tint washes it
   out.
5. **A value staircase.** The depth tint alone mixes every lane toward the
   same pale sky, which is why the old build read as one field of cream with
   the player lost in it. Each lane now steps down from the one behind it
   (1.00 / 0.92 / 0.84 / 0.78) and the hoarding — the only wide block of local
   colour in the kit — was promoted into the NEAR lane, so there is something
   behind the play lane that is neither pale nor grey.

Placement is seeded, so the same commit builds the same layers, and the tools
plus the pool ship in `art-src/` — `build-layers.mjs` rebuilds
`assets/2d/groundworks_*_v3.png` byte-for-byte from `art-src/craft/pieces/`.

**Three bugs in the chroma key, all of which had shipped.** `keylib.js` is now
the one copy, shared by the compositor and the review tools:

- **A ratio test over-keys.** Keying on `g < min(r,b) × 0.8` alone lets JPEG
  chroma noise in a dark passage punch black speckle through the middle of the
  art — it was visible all over the lift core and the dark scaffold. The
  backing is a lit sheet, so demand an absolute floor and a real separation
  too.
- **A level test under-keys.** The previous cut tested `r > 140 && b > 140 &&
  g < 110`, which is a test for BRIGHT magenta — and the model casts a SHADOW
  on the backing, around (90, 15, 90), which passes none of those thresholds.
  That shipped as a solid purple block beside a tower.
- **A keyed pixel still carries its original colour.** Canvas scaling averages
  rgb across the alpha edge, so a piece composited at half size grows a
  magenta fringe out of pixels that are supposedly invisible. Dilating the
  opaque colour a few pixels into the transparent region is the fix, and it is
  the real cause of the whole "pink on the clouds" family — no amount of
  threshold tuning reaches it. Worst residual lean across the five shipped
  layers is now 12 levels, against ~100 before.

And one that is not a bug: **the de-magenta correction is per piece, on
purpose.** The backing bounces onto everything it lights, so a balsa scaffold
comes back salmon — but `castprobe.mjs` scores the orange skip and the orange
cones just as high, because orange genuinely sits on the magenta side of the
green-magenta axis. A blanket correction would grey out the only saturated
colours in the kit. The neutrals declare a correction; the painted pieces
declare none.

The superseded `_v1` and `_v2` layer sets are removed (7 MB).

## v13 — 2026-08-13 — the machines are painted wood, and the map tool is fixed

**The excavator was still smooth plastic in a crafted world**, and chasing it
found two independent causes plus a bug in the tool that makes every map.

1. **An imported GLB carries its own UV atlas.** `craftBox`'s world-space UV
   trick is only available to geometry we build, so on a live model a
   repeating map stretched ONE copy of the brushwork across the whole
   machine. The paint path now tiles across the atlas explicitly (repeat 9),
   on a cloned texture — repeat lives on the Texture, and the cached one is
   shared with every other surface asking for balsa.
2. **The placeholder machines built boxes directly.** `excavator.js`,
   `crane.js`, `pieces.js` and `robots.js` each had a local
   `new THREE.Mesh(new THREE.BoxGeometry(...), M(c))`, which gets the shared
   material but none of the UV density. All four route through `craftBox`
   now.
3. **`detailmap.mjs` scaled contrast about the MEAN**, which preserves the
   source photo's own contrast. That is fine for corrugated card (luminance
   40…230) and useless for a white-painted board (230…250): the balsa map
   came out ±4% however high the strength went. It does a **histogram
   stretch** now — 5th to 95th percentile onto a fixed band — so a map's
   contrast is a property of the REQUEST, not of how well lit the source
   happened to be. Every material was rebuilt through it; felt and balsa
   only became visible at all after this.

The lesson generalises past this project: **normalising by mean preserves
the source's contrast; normalising by range sets it.** A tool that takes a
"strength" argument and ignores it for low-contrast inputs is worse than one
with no argument, because it looks like it is working.

Gate: 134 checks + 29 room prover.

## v12 — 2026-08-13 — a material KIT, not cardboard everywhere

**Crafted World is a kit of materials and the first pass used card for all of
it.** `js/craft.js` is now the one factory every surface is made through, and
the manifest's `textures` block is the palette: `flute` (the cut edge of
corrugated card, stacked fluting) for the earth section and every dug face,
`card` (kraft liner) for flat card, `felt` for the grass lip, `balsa`
(painted wood, brush strokes and a paint chip) for machines, girders and
props — §3.3's "painted wood and pressed steel". Each is a greyscale map
multiplied onto a palette colour, so §3.2 holds exactly.

**The ground is the headline.** It was flat brown, then card with a faint
grain, and it is now visibly a CUT THROUGH STACKED CORRUGATED CARD — which is
what a cut earth section is in this reference. The strata banding the depth
pass established still reads through it; the flute strength was pulled from
0.62 to 0.5 precisely so it would.

**Two failures worth recording.** A probe of the live scene found **3
materials mapped and about 70 not**: every module had grown its own
`const M = (c) => new MeshLambertMaterial(...)`, so the grass lip, both
machines and every prop were still flat paint while the ground behind them
was card. Patching call sites would have left the next one to be written
flat, so `craft.js` replaced all of them — 128 materials now carry their
material, and the ones that do not are the beacon lamp, shadows and glass,
which must stay bare. And the first maps were far too weak: ±20% variation,
which Lambert then flattens further. A material you have to be told is there
is not doing its job.

Also fixed: the sky's remaining magenta. **Magenta is the only thing where r
AND b both exceed g** — yellow, orange, kraft and cream all have b < g, and
cotton is neutral — so the despill needs no threshold and cannot eat a real
colour. 2.04% of pixels carried a pink cast; now 0.004%.

And the gate learned to refuse a manifest block containing a stray note: a
bare `_note` string beside the texture entries made the seam-scope check
resolve a path on `undefined` and killed the whole run with
`ERR_INVALID_ARG_TYPE` instead of naming the problem.

Gate: 134 checks + 29 in the room prover.

## v11 — 2026-08-13 — ladders, and levels that go up

`climb` was a verb DESIGN.md declared and nothing implemented. It is real
now, and it is the cheapest variety in the game: `L` is the one tile the
kid can stand INSIDE and still be held up.

The rules, chosen for a six-year-old rather than for realism: gravity is
off entirely while you are on a ladder, up and down climb at a deliberate
3.4 tiles/sec, left and right still slide you along, **letting go of up
holds you where you are** rather than sliding you down, and **jump lets
go** — so nobody has to hunt for the exact top rung to get off.

SITE 2 gets the first climb: a ladder off the floor to a high walk with
three bolts along it the ground route never reaches, then a step back down
at the far end. §4.2's rule holds — a level may go up, but it comes back
down, so the camera never has to leave its band for long.

**Two traps, both caught by the prover the moment the part existed.** A
ladder whose foot hangs in mid-air is a ladder nobody can get on, so the
check demands something solid under it. And a ladder must reach PAST the
walk it serves: the first cut stopped one rung short of the ledge, so he
climbed to the top and bumped his head on the thing he was climbing to.

Gates: 151 smoke (six new over the ladder), 30 prover, 7 playthrough.

## v10 — 2026-08-13 — the machine sits on the route, facing its job

DESIGN.md §8.0. The excavator parked at x=61 with its bank at 84, so you
walked past it, met a wall you could not jump, and had to walk
twenty-three tiles BACK to fetch it. That is the lock-and-key shape the
pivot retired, and it is what the playtest felt as an impossible blocker —
a lock feels impossible when the key is behind you.

All three levels re-laid. The machine now stands a short drive short of
its work and you ride forwards into it:

| level | before | after |
|---|---|---|
| SITE 1 | 23 tiles of driving | **7** (2.1 s) |
| SITE 2 | 18 to the stack | **5** |
| SITE 3 | 14 tiles | **6** (1.8 s) |

**And the ride-ender rule was too narrow.** It knew only about the
swinging ball — but a steam vent throws you out of the cab in exactly the
same way, and one stood at x=44 in SITE 2, squarely between the machine
and the girder stack it had to lift. Same bug, different art, completely
unflagged. The check covers every ride-ender now and caught that vent the
moment it was broadened; the vent has moved to the kid's own stretch.

Gates: 145 smoke, 30 prover, 7 playthrough, all green after the re-lay.

## v9 — 2026-08-13 — a gate that actually plays the game

`test/rooms.mjs` proves a room's *geometry*. It cannot see whether a level
is playable, and it passed one that was not. So `test/playthrough.cjs` is
a bot that FINISHES every level: it runs right, jumps when the run is
blocked or a hole is ahead, boards the machine when something in the way
needs it, uses the verb, and must reach the flag. It is deliberately dumb
— no waypoints, no level knowledge — because a bot that needs to be told
the route cannot tell you the route is broken.

**It earned its keep on the first honest run.** SITE 3's pit was four
tiles, sat at the very edge of the 4.85-tile run, and the bot — which
never gives up — stalled on it over and over. DESIGN.md §4.1 already
locked "a full tile of slack" for a six-year-old and the budget did not
enforce it: `REACH.gap` was 4. It is 3 now, and the pit is 3.

**Its honest limit, recorded so nobody over-trusts it.** A tireless bot
will eventually beat a level a child would put down. Restoring the
ball-on-the-route bug, the *rule* check refuses the arrangement while the
playthrough sails through it — the ball turns out to be timing-dependent
rather than an absolute wall, which is why v8's account of it is corrected
above. So the gate also measures **cost**: how many times a level took the
ride away. Possible and reasonable are different questions, and the static
rules are what catch the second.

Two bot bugs found on the way, both worth naming because they are the
shape of mistake this kind of harness makes: it never hopped out of the
cab (the flag only finishes on foot, so it drove past the end forever),
and it treated the girder as one action when it is two — pick it off the
stack, then carry it to the lip.

Gate: 7 checks over 3 levels, run alongside 145 smoke and 30 prover.

## v8 — 2026-08-13 — three bugs from actual play

All three came from one playtest, and two of them were one cause.

**He ran toward the camera, and sat backwards in the cab.** The skinned
rig is modelled facing +z, and `FACE_TURN` (0.42π ≈ 75.6°) already sends
+z to (0.97, 0, 0.25) — screen-right, tipped slightly toward the camera,
which is exactly the 3/4 view the game wants. The extra −90° it carried
was added on top and swung him round to face the lens. The same −90° left
him backwards while riding, because riding zeroes the turn and he was then
facing +z on the nose. `SKIN_YAW` is 0 now, and riding puts the +z→+x
quarter turn back by hand. The gate measures his forward as a WORLD
DIRECTION rather than an angle, because facing is a thing you see.

**"After the machine there is a blocker that is not possible to jump
over."** The bank is three tiles and a jump reaches 2.65, so it is not
meant to be jumped — it is the machine's job. But the machine could never
get to it: **the wrecking ball hung at x=70, squarely across the
excavator's only run from where it parks to the bank at 84**, and a hit
takes the RIDE. Every attempt ended with the ball throwing you out of the
cab. **Correction, from the playthrough gate:** it is not an absolute
wall — a bot that drives steadily can thread the swing, and did. It is
*timing-dependent*, which for a six-year-old is arguably worse: the same
approach works sometimes and throws you out other times, with a long walk
back either way. Either way the arrangement is refused by rule now.

The ball has moved to x=35, in the stretch only the kid ever walks, and
the rule is now enforced rather than remembered: `test/rooms.mjs` refuses
any room where a ride-ending hazard stands between a machine and an
obstacle it is meant to clear, with a deliberately broken room proving the
check bites. The old track rules only ever asked about holes.

**And nothing told you to go back for it.** Standing at the lock on foot
now says so, with the direction: `◀ TOO HIGH TO JUMP — GO BACK FOR THE
MACHINE`. A six-year-old should not have to infer that the answer is
twenty tiles behind them.

Gate: 145 checks, plus 30 in the room prover.

## v7 — 2026-08-13 — controller-first controls, the stomp, and the flag

**Three lineages became one.** The gameplay branch (parts kit, room prover,
crane, robots, brick wall) and the art branch (Meshy-rigged animated Eeri,
the pipeline) are reconciled into `main`, split by kind. Two regressions the
graft nearly shipped were caught: `kid.js` had reverted to a hardcoded fall
respawn, and the gate only understood the node contract so the skinned
character failed it.

**The painted layer art was unplugged, again.** `layers.js` imported
`assets.js?v=1` while `main.js` imported `?v=2` — two tokens, so the module
instantiated twice, `loadManifest()` ran on one instance and
`getLayerTexture()` asked the other. Every layer fell back to code-paint
while 2.7 MB of PNG sat unrequested. `palette.js` was split the same way.
Third time for this class, so it is gated now: a static sweep failing on any
module imported under two tokens, and a runtime check that every asset the
manifest calls **live** was actually FETCHED.

**Controls are controller-first** (DESIGN.md §5). `input.js` reads a pad
natively — polled once a frame, edge-detected against its own previous
state so an idle pad never clobbers a held key, and polled in every mode
rather than inside the play branch. Every prompt is glyphs and names no
key; the on-screen buttons wear the same glyphs. The touch layout is a
bottom row plus a boom pair: the d-pad cross tried first stood 200 px tall
on a landscape phone and shoved the hint into the middle of the picture.

**The stomp.** Landing on a small machine kills it and bounces 80% of a
jump — enough to chain, never enough to reach what a jump cannot, so no
room's proved reach budget is quietly broken by an enemy standing in it.
Tested before the lunge, so jumping at one is the right answer rather than
a gamble, and it does not also count as being hit.

**The flag** (DESIGN.md §4.2) replaces the plain exit gate. It builds in
three phases as Eeri closes — base plate, pole, cloth — a puff of smoke
each, and finishes by being **run past**: no button, no stopping on a mark.
Level 3 of a world flies a bigger one in a different colour. Behind the
asset seam like everything else (`phase0/1/2` + `pole`).

Gate: 144 checks, plus 29 in the room prover. Five of the new ones run in a
real landscape-phone context rather than a forced-visible desktop — the
badge check earned itself immediately by catching Ⓑ underneath the Toko
signature, the same collision v6 fixed once for jump.

## v6 — 2026-08-13
**The parts kit, and rooms that can be finished.** Rooms were a hand-drawn
grid plus half a dozen side-arrays that could disagree with it — the pit
was declared twice, the bank twice, and nothing anywhere checked that a
machine could actually reach the thing it was supposed to clear. That is
where "you get stuck pretty fast" came from.

`js/parts.js` is the palette, and it is the method flashprince already
proved, ported rather than copied. There a room is twenty by twelve
characters and `editor.js` paints it from a named brush strip, because
"the character IS the data". Eeri's rooms scroll and carry MACHINES, so a
room here is a LIST OF PARTS and each part declares its rules once: what
it stamps into the map, what it demands of whoever arrives, and which
verb removes it. `js/rooms.js` is the whole game as three such lists.

**And the piece flashprince never had.** Its level distances are measured
off a written budget — a running jump carries 3.7 tiles, so a 3-tile gap
goes and a 4-tile gap does not — but nothing checks a room against it;
you find out by playing. Eeri gets the budget as numbers computed off
`kid.js` rather than guessed (jump apex 12.6²/60 = **2.65 tiles**, so a
2-tile step goes and 3 does not; a run carries **4.85**, so a 4-tile gap
goes and 5 does not) AND the check. `test/rooms.mjs` walks every room
from spawn to exit in plain Node — no browser, the shape of gameoflife's
`check_levels.mjs` — and a room that cannot be finished fails the build.
It carries eight rooms broken on purpose, one way each, so a prover that
cannot fail cannot pass unnoticed: a step too tall, a gap too wide, a
lock with no machine, **a machine penned from its own job by a hole**,
an obstacle outside its machine's reach, a machine spawned off its own
track, a robot patrolling across a hole.

**Machines have an A-to-B track now**, declared per room, and the check
holds the room to it: the track may not be cut by a hole, and every
obstacle the machine is meant to clear must lie within arm's reach of
somewhere on it. That single rule is what stops the class of soft-lock.

**SITE 3 — the wall, and the third verb.** A wrecking crane
(`js/crane.js`), on the excavator's exact node contract so a live GLB
drops in behind the same check and the same paint map. The brief had this
machine down as a *hazard boss*; the owner's direction moves it, and it
is the game's thesis in one object — the ball that swings at you unmanned
is the ball you swing at the wall once the cab is yours. The brick wall
(`Wall` in `js/pieces.js`) is the third manipulable piece: intact →
cracked → rubble, honouring §5.1's rule that rubble is a different
silhouette and not a shorter wall, and its rows leave the MAP when it
comes down, the same honesty as the dig and the span.

**Small things to avoid** (`js/robots.js`). A robot patrols a span the
kit guarantees is floor, notices, winds up, then lunges — flashprince's
sentry clock compressed, so it is a reading test rather than a reflex
test. A steam vent breathes on a fixed clock with a lit collar before it
blows. The cost is the Yoshi rule, unchanged: a hit takes the RIDE, not
the run, and a machine drives straight over a robot.

**Touch, fixed.** The Toko badge sat on top of the jump button — inert
per the house rule, but covering the one control the game is played with;
on a coarse pointer it now clears the whole button row. And every hint
named keyboard keys to a thumb that has none, so there is a touch string
set: `◀ ▶ — RUN · ▲ — JUMP`.

Found on the way: `window.__eeri.exc` was captured once at boot, so after
a room change the handle still pointed at the machine you had left — the
test that placed the kid beside "the machine" was standing him next to
one in another room. It is a getter now.

Gate: 115 checks, plus 29 in `test/rooms.mjs` (21 over the real rooms,
8 proving the prover bites).

## v5 — 2026-08-13
**The art lands, and the game goes up on the floor.** The seam built in
v1 did its job: five layer paintings and the excavator swapped from code
placeholder to file with a status flip, and no game code changed to
accept them. The excavator GLB honours the rig contract exactly — every
contracted node present, and its rest pose, pivots and node translations
match the placeholder to three decimals, so `house.y = 0.86`, the 0.52
boom and the −1.35 stick all land where the code already reached for
them. Its `wheels` node ships without the child spinners the placeholder
had, so the wheels do not roll; everything else animates.

**Two house rules had to be enforced at the seam rather than assumed.**
The model arrived with five baked photo-texture materials at metallic
0.5 — and §3.2 makes "one palette, one material language" a make-or-break
rule, not a preference, precisely because the risk in a 2D/3D game is the
cast and the world reading as two different games. It rendered rust-brown
against a brown hoarding and stopped being safety yellow. So a model
entry may now carry a `paint` map (node → palette role) and `assets.js`
replaces its materials with flat palette colours, keeping every bit of
geometry and rig. The node contract was already enforced there; the
surface is now too. Omit `paint` to ship an asset's own materials.

The fore painting was composed against the **old** occluder rect
(y −1…5), which v4 corrected to −2…14 so a foreground can actually be
cropped by the top of the frame. `art-src/tools/recanvas-fore.mjs` moves
it onto the taller canvas **at the exact world position it was painted
for** — the same pixels, the same world units, simply with room above
them. Its sibling tool pinned an absolute path into a scratch directory
and stopped working when that session ended; this one resolves playwright
through CJS instead, since ESM does not honour `NODE_PATH`.

**Deployed.** The cabinet was lit on the hub and pointed at `eeri/`,
which did not exist on `gh-pages` — Play was a 404. The game, the
catalogue entry and the `worksite` marquee are on the site now, merged
into the site's own `games.js`/`art.js` rather than overwriting them
(the site carries `tokotrip`, which this branch does not, and an
overwrite deletes a cabinet). `deploy-hub.mjs` renumbered every token
from one map, and its guard caught that the site's `hub.js` had grown a
WebXR floor sort this branch never had — brought back before deploying,
or the deploy would have deleted it.

**The textures the model never showed are gone.** Every one of its five
textured materials is covered by the paint map, so those images were
bytes the browser downloaded, decoded into blob URLs and threw away —
and each was an async load still in flight when the hub gate opened the
game and moved on, which is how they were found: a `Couldn't load
texture blob:` error that only Eeri produced.
`art-src/tools/strip-textures.mjs` removes them and compacts the buffer;
it refuses to run if any textured material is NOT repainted, since then
stripping would change what is on screen. Geometry, tri count, node
names, rest pose and pivots are untouched, and the frame is
pixel-identical. 924 → 851 KB.

Known, and the asset producer's call: at 851 KB and 8 740 triangles the
excavator is over the brief's ceilings (400 KB, and 3 000 tris for a
small machine / 6 000 for a big set-piece) — the weight is geometry, not
textures, so it wants decimating rather than re-exporting. Its `wheels`
node has no child spinners, so the wheels do not roll. And the fore
painting still sits below the playfield ground line, so it reads as a
band along the bottom rather than something you pass behind.

Gate: 98 checks, plus 13 against the deployed tree.

## v4 — 2026-08-13
**The depth pass — the Tropical Freeze half, which needs no cast.** The
3D characters are blocked on the Meshy pipeline, so this version moves
the other half of the confirmed reference pair: "2D gameplay, fully 3D
layered world — dramatic depth, the camera drifting on rails, background
layers where things happen, heavy-object weight." None of that needs a
model. It was judged the way the method says — render, LOOK, name what is
wrong, redo — and the LOOK named three things:

**A third of every frame was dead flat brown.** The earth below the lip
was one unbroken slab: the largest area on screen carrying no
information, which is the one thing the reference never does. It is a
cut section now — strata darkening downward, cobbles embedded in the
face, a fresh cut edge drawn either side of every hole, and a hard
shadow under the grass lip, because the lane the game is played on was a
0.14-tile hairline against a flat wall. The bank bands the same way; it
is the room's most important object and it read as a box.

**The occluder lane was buried.** Its rect stopped at y=5 — one tile
above the ground line — so a foreground piece physically could not reach
the top of the frame, and the one girder in it floated inside the dirt.
The "cropped foreground = depth" lesson was written in the brief and
absent from the screen. The rect runs −2…14 now, the whole visible band
at that depth, and carries a real kit: scaffold standards you pass
behind, spoil sweeping the bottom edge, a pipe run crossing above
everything. Two things it got wrong first and the README now states: a
big shape parked at eye level is a blob with the game hidden behind it
(the cable drums were 1.25-unit discs at head height), and a heap whose
crest sits below the playfield's ground line reads as a hole cut in the
earth rather than a mound in front of it.

**The background competed instead of receding.** A haze band sits the far
stack in air, and the skyline lost its internal contrast — crisp two-tone
blocks at that distance read as near and fought the playfield.

Plus the two things the reference has that a spring does not.
**`js/camera.js` is a director**: a site declares SHOTS — zones with
their own dolly, height and lead — and the camera blends across them, so
a room pulls back where it is asking you to read a lock and closes in
where it is not. Over that sit a slow **drift**, so the frame is never
dead still, and a **punch** — a short dolly kick on the dig, the sling,
the span seating and every hit, which is what weight looks like from
behind a camera. And **the background works**: a crane traverses a load
across the skyline and a truck crosses the far road, where before one
digging machine was one event in ninety-six tiles.

**The seam, hardened, because asset input has started.** Art contributes
files to `assets/` and a status flip, nothing else — so the gate now
refuses a manifest path that climbs out of that folder, and measures a
live PNG's pixels against its documented size rather than letting it
stretch silently onto the plane. The size table in `assets/README.md` is
the brief an artist paints to, so it is checked against `LAYER_RECTS` ×
`PPU` in code rather than trusted to have been kept up by hand. Both
guards were verified by feeding the gate bad input and watching it fail.

Gate: 93 checks.

## v3 — 2026-08-13
**The level beyond one room.** Walking through the gate now leads
somewhere: sites are data (`SITES` in `js/level.js` — map, bolts, spawns,
exit, and which lock the room carries), one `buildSite()` builds a room
into a single group and tears the old one down whole, the kid and the
machine persist, and the camera **cuts** to the new room — a slow pan
across a rebuilt world is a lie about geography. Each room's machine
starts unmanned again: taming does not carry between sites, so the mount
is read every time, which is the point of it.

Site 2 is **the girder** — the second manipulable piece, its contract
already waiting in the manifest: stacked → slung → seated as a span. The
gap is eight tiles, past *both* of them — the kid's jump falls short and
the machine refuses the cliff. The same gesture as the dig works it the
other way round: hold the bucket in the stack and the chains take the
load (the machine drives at ×0.55 while carrying — a machine earns its
slowness); lower it at the lip and the span seats, filling the MAP row
the way the dig cleared one, so the bridged gap is a fact about the
level. The kid crosses on foot, because the exit is his half of the job.

Found by LOOKING, not by the gate: a slung load hung a fixed length
under the bucket and **sank into the ground** when the boom came down —
now the chains go slack and the load rests, never sinks (the rest depth
is measured off the asset's own bounding box, so a live GLB keeps the
behaviour). Found the flaky way: the GPU-less sandbox runs the clock
~5× slow, so a mount that takes 0.55 s of game time takes ~3 s of wall
clock — the test's retry loop now walks back up and gives each attempt
real time, and the crossing is asserted mid-span instead of demanding a
36-tile walk inside a wall-clock timeout.

Gate: 65 checks.

## v2 — 2026-08-13
**The loop.** v1 had systems and no game: riding was strictly worse than
walking (45% slower, no jump, a five-times wider body), the boom was a
verb with no object, and the room had no reason to go right. v2 is the
answer, and it is the owner's: **a machine is dangerous until it is
yours, and the room is a lock the machine opens.**

The excavator now starts **unmanned** — amber beacon turning, working its
own slow dig cycle. It is not hunting Eeri; it is heavy and blind, and
standing under the bucket while it sweeps puts him down. The lift is the
window, so **mounting is the skill test**: read the cycle, take the step,
and the beacon goes out — the threat is now the tool, permanently.

The room is two obstacles, each shaped for exactly one of them. **The
pit** is kid-shaped: he clears it in a run, and the machine refuses a
cliff. **The bank** is machine-shaped: three tiles of dirt above his
jump, taken down a row at a time by holding the bucket in it. Digging
edits the **map**, not the picture, so the level really changed; the
bank's cut face and spill are drawn per state (`js/pieces.js`, behind the
same asset seam as everything else, contract `state0/1/2`). Walking out
through the gate the machine opened is SITE CLEAR.

Fixed on the way: a queued `action` press was consumed again the instant
riding began, so a player who mashed E climbed in and fell straight back
out — the same double-consume trap Suds Jack paid for, now drained at
both edges. The HUD moved to the top-right; it had been sitting under
`hub/shell.js`'s HOME button, unreadable, in every screenshot.

Gate: 49 checks.

## v1 — 2026-08-12
Gate-1 diorama slice, asset-ready. The full layer stack (sky / skyline /
far / mid / near / foreground occluders) as code-painted cutouts at real
z-depths behind a 24° long-lens camera; tile-grid level with collision
(ground, mounds, steel platforms, a pit, a girder); Eeri on foot (run /
buffered+coyote jump / hard-landing squash); the excavator as first mount
(E to climb in via the step, drive with heavy ease, W/S boom on real
hinges, hop out); 19 bolt spinners to collect; a depth-tinted background
excavator working a dig loop on the far layer; blob shadows, exhaust
puffs, touch buttons. **The asset seam is live:** `assets/manifest.json` +
`js/assets.js` — every model and 2D layer swaps from code placeholder to
PNG/GLB file with a one-word manifest edit against the node contracts in
`assets/README.md`.

The first hazard is in and it sets the pattern: a wrecking ball hangs dead
still until you come near, then **winds back** — chevrons pulsing, one
warning tone — and only then swings. Nothing here kills; the cost is the
**Yoshi rule**, a hit takes the RIDE (thrown clear of the cab) and never
the run, with mercy frames on foot. A synth kit carries it, including a
diesel bed whose pitch rises with the machine's load, and the arcade
cabinet (`worksite` cover), the way home and the Toko signature are
mounted. `prefers-reduced-motion` stills the decorative background
machine and holds the chevrons steady instead of flashing.

Not yet: more machines, more world themes, the level beyond one room.

---

# The art lineage's log (archived, 2026-08-14)

These are the entries the **`gh-pages` lineage** wrote while it had no
common ancestor with `main` — the craft material kit, the crafted layer
set, the paper sky, the painted machines. They are kept verbatim because
they are the only record of how that art got made, and because their
numbers **collide with the entries above**: this file's v1–v11 and these
v1–v11 are different work. Everything from **v12 up is one tree**.

## v11 — 2026-08-13 — the machines are painted wood, and the map tool is fixed

**The excavator was still smooth plastic in a crafted world**, and chasing it
found two independent causes plus a bug in the tool that makes every map.

1. **An imported GLB carries its own UV atlas.** `craftBox`'s world-space UV
   trick is only available to geometry we build, so on a live model a
   repeating map stretched ONE copy of the brushwork across the whole
   machine. The paint path now tiles across the atlas explicitly (repeat 9),
   on a cloned texture — repeat lives on the Texture, and the cached one is
   shared with every other surface asking for balsa.
2. **The placeholder machines built boxes directly.** `excavator.js`,
   `crane.js`, `pieces.js` and `robots.js` each had a local
   `new THREE.Mesh(new THREE.BoxGeometry(...), M(c))`, which gets the shared
   material but none of the UV density. All four route through `craftBox`
   now.
3. **`detailmap.mjs` scaled contrast about the MEAN**, which preserves the
   source photo's own contrast. That is fine for corrugated card (luminance
   40…230) and useless for a white-painted board (230…250): the balsa map
   came out ±4% however high the strength went. It does a **histogram
   stretch** now — 5th to 95th percentile onto a fixed band — so a map's
   contrast is a property of the REQUEST, not of how well lit the source
   happened to be. Every material was rebuilt through it; felt and balsa
   only became visible at all after this.

The lesson generalises past this project: **normalising by mean preserves
the source's contrast; normalising by range sets it.** A tool that takes a
"strength" argument and ignores it for low-contrast inputs is worse than one
with no argument, because it looks like it is working.

Gate: 134 checks + 29 room prover.

## v10 — 2026-08-13 — a material KIT, not cardboard everywhere

**Crafted World is a kit of materials and the first pass used card for all of
it.** `js/craft.js` is now the one factory every surface is made through, and
the manifest's `textures` block is the palette: `flute` (the cut edge of
corrugated card, stacked fluting) for the earth section and every dug face,
`card` (kraft liner) for flat card, `felt` for the grass lip, `balsa`
(painted wood, brush strokes and a paint chip) for machines, girders and
props — §3.3's "painted wood and pressed steel". Each is a greyscale map
multiplied onto a palette colour, so §3.2 holds exactly.

**The ground is the headline.** It was flat brown, then card with a faint
grain, and it is now visibly a CUT THROUGH STACKED CORRUGATED CARD — which is
what a cut earth section is in this reference. The strata banding the depth
pass established still reads through it; the flute strength was pulled from
0.62 to 0.5 precisely so it would.

**Two failures worth recording.** A probe of the live scene found **3
materials mapped and about 70 not**: every module had grown its own
`const M = (c) => new MeshLambertMaterial(...)`, so the grass lip, both
machines and every prop were still flat paint while the ground behind them
was card. Patching call sites would have left the next one to be written
flat, so `craft.js` replaced all of them — 128 materials now carry their
material, and the ones that do not are the beacon lamp, shadows and glass,
which must stay bare. And the first maps were far too weak: ±20% variation,
which Lambert then flattens further. A material you have to be told is there
is not doing its job.

Also fixed: the sky's remaining magenta. **Magenta is the only thing where r
AND b both exceed g** — yellow, orange, kraft and cream all have b < g, and
cotton is neutral — so the despill needs no threshold and cannot eat a real
colour. 2.04% of pixels carried a pink cast; now 0.004%.

And the gate learned to refuse a manifest block containing a stray note: a
bare `_note` string beside the texture entries made the seam-scope check
resolve a path on `undefined` and killed the whole run with
`ERR_INVALID_ARG_TYPE` instead of naming the problem.

Gate: 134 checks + 29 in the room prover.

## v9 — 2026-08-13 — one build: design v6 × the crafted art, and a paper sky

**The two lineages are one tree again, and the numbering jumps to v9 to
clear both sides' collided v6–v8.** Base: the design branch's v6 (parts kit,
provable rooms via `test/rooms.mjs`, the crane, the wall, robots and vents,
touch fixes). Carried onto it, from the art branch's v6–v8: the Meshy-rigged
animated Eeri behind a `rig: "skinned"` seam with `height` in tiles, the
crafted `_v2` layer set, the playfield card grain (`getTexture`, world-space
UVs), and the kid's palette. The design gate — 116 checks + 29 in the room
prover — passes over the merged tree with all art live.

**And the sky joins the crafted register** (owner's direction: the cardboard
look belongs on the backgrounds, and the sky was the last smooth code paint
on screen). `groundworks_sky_v1.png`: the palette's own gradient × a paper
grain used as LUMINANCE only (§3.2 — no asset invents a colour), COTTON WOOL
cloud cutouts tiled sparsely with a per-tile drift, and ONE construction-
paper sun with a split pin. Built by `art-src` tooling from two free nano
generations; `drawSky` stays as the code placeholder behind the same seam as
every other layer, and the gate now measures the sky PNG like the rest.

Three lessons from the sky, kept in the tool:
- **A prop sheet must forbid its own backing.** The first sheet put the
  props on a kraft board the keyer cannot remove; "directly on the magenta,
  NO board" fixed it.
- **A naively tiled sheet grows a second sun.** The sun is cropped out and
  stamped exactly once; two suns is a broken toy, not a whimsical one.
- **Cotton needs a tighter despill than card.** Bright pixels put the
  generic clamp above 255 where it does nothing, and the wisps kept pink
  rims; a sheet with no legitimate pinks can clamp r/b hard to green+10,
  plus an alpha rolloff on strong spill.

## v6 (design lineage) — 2026-08-13
**The parts kit, and rooms that can be finished.** Rooms were a hand-drawn
grid plus half a dozen side-arrays that could disagree with it — the pit
was declared twice, the bank twice, and nothing anywhere checked that a
machine could actually reach the thing it was supposed to clear. That is
where "you get stuck pretty fast" came from.

`js/parts.js` is the palette, and it is the method flashprince already
proved, ported rather than copied. There a room is twenty by twelve
characters and `editor.js` paints it from a named brush strip, because
"the character IS the data". Eeri's rooms scroll and carry MACHINES, so a
room here is a LIST OF PARTS and each part declares its rules once: what
it stamps into the map, what it demands of whoever arrives, and which
verb removes it. `js/rooms.js` is the whole game as three such lists.

**And the piece flashprince never had.** Its level distances are measured
off a written budget — a running jump carries 3.7 tiles, so a 3-tile gap
goes and a 4-tile gap does not — but nothing checks a room against it;
you find out by playing. Eeri gets the budget as numbers computed off
`kid.js` rather than guessed (jump apex 12.6²/60 = **2.65 tiles**, so a
2-tile step goes and 3 does not; a run carries **4.85**, so a 4-tile gap
goes and 5 does not) AND the check. `test/rooms.mjs` walks every room
from spawn to exit in plain Node — no browser, the shape of gameoflife's
`check_levels.mjs` — and a room that cannot be finished fails the build.
It carries eight rooms broken on purpose, one way each, so a prover that
cannot fail cannot pass unnoticed: a step too tall, a gap too wide, a
lock with no machine, **a machine penned from its own job by a hole**,
an obstacle outside its machine's reach, a machine spawned off its own
track, a robot patrolling across a hole.

**Machines have an A-to-B track now**, declared per room, and the check
holds the room to it: the track may not be cut by a hole, and every
obstacle the machine is meant to clear must lie within arm's reach of
somewhere on it. That single rule is what stops the class of soft-lock.

**SITE 3 — the wall, and the third verb.** A wrecking crane
(`js/crane.js`), on the excavator's exact node contract so a live GLB
drops in behind the same check and the same paint map. The brief had this
machine down as a *hazard boss*; the owner's direction moves it, and it
is the game's thesis in one object — the ball that swings at you unmanned
is the ball you swing at the wall once the cab is yours. The brick wall
(`Wall` in `js/pieces.js`) is the third manipulable piece: intact →
cracked → rubble, honouring §5.1's rule that rubble is a different
silhouette and not a shorter wall, and its rows leave the MAP when it
comes down, the same honesty as the dig and the span.

**Small things to avoid** (`js/robots.js`). A robot patrols a span the
kit guarantees is floor, notices, winds up, then lunges — flashprince's
sentry clock compressed, so it is a reading test rather than a reflex
test. A steam vent breathes on a fixed clock with a lit collar before it
blows. The cost is the Yoshi rule, unchanged: a hit takes the RIDE, not
the run, and a machine drives straight over a robot.

**Touch, fixed.** The Toko badge sat on top of the jump button — inert
per the house rule, but covering the one control the game is played with;
on a coarse pointer it now clears the whole button row. And every hint
named keyboard keys to a thumb that has none, so there is a touch string
set: `◀ ▶ — RUN · ▲ — JUMP`.

Found on the way: `window.__eeri.exc` was captured once at boot, so after
a room change the handle still pointed at the machine you had left — the
test that placed the kid beside "the machine" was standing him next to
one in another room. It is a getter now.

Gate: 115 checks, plus 29 in `test/rooms.mjs` (21 over the real rooms,
8 proving the prover bites).

## v5 — 2026-08-13
**The art lands, and the game goes up on the floor.** The seam built in
v1 did its job: five layer paintings and the excavator swapped from code
placeholder to file with a status flip, and no game code changed to
accept them. The excavator GLB honours the rig contract exactly — every
contracted node present, and its rest pose, pivots and node translations
match the placeholder to three decimals, so `house.y = 0.86`, the 0.52
boom and the −1.35 stick all land where the code already reached for
them. Its `wheels` node ships without the child spinners the placeholder
had, so the wheels do not roll; everything else animates.

**Two house rules had to be enforced at the seam rather than assumed.**
The model arrived with five baked photo-texture materials at metallic
0.5 — and §3.2 makes "one palette, one material language" a make-or-break
rule, not a preference, precisely because the risk in a 2D/3D game is the
cast and the world reading as two different games. It rendered rust-brown
against a brown hoarding and stopped being safety yellow. So a model
entry may now carry a `paint` map (node → palette role) and `assets.js`
replaces its materials with flat palette colours, keeping every bit of
geometry and rig. The node contract was already enforced there; the
surface is now too. Omit `paint` to ship an asset's own materials.

The fore painting was composed against the **old** occluder rect
(y −1…5), which v4 corrected to −2…14 so a foreground can actually be
cropped by the top of the frame. `art-src/tools/recanvas-fore.mjs` moves
it onto the taller canvas **at the exact world position it was painted
for** — the same pixels, the same world units, simply with room above
them. Its sibling tool pinned an absolute path into a scratch directory
and stopped working when that session ended; this one resolves playwright
through CJS instead, since ESM does not honour `NODE_PATH`.

**Deployed.** The cabinet was lit on the hub and pointed at `eeri/`,
which did not exist on `gh-pages` — Play was a 404. The game, the
catalogue entry and the `worksite` marquee are on the site now, merged
into the site's own `games.js`/`art.js` rather than overwriting them
(the site carries `tokotrip`, which this branch does not, and an
overwrite deletes a cabinet). `deploy-hub.mjs` renumbered every token
from one map, and its guard caught that the site's `hub.js` had grown a
WebXR floor sort this branch never had — brought back before deploying,
or the deploy would have deleted it.

**The textures the model never showed are gone.** Every one of its five
textured materials is covered by the paint map, so those images were
bytes the browser downloaded, decoded into blob URLs and threw away —
and each was an async load still in flight when the hub gate opened the
game and moved on, which is how they were found: a `Couldn't load
texture blob:` error that only Eeri produced.
`art-src/tools/strip-textures.mjs` removes them and compacts the buffer;
it refuses to run if any textured material is NOT repainted, since then
stripping would change what is on screen. Geometry, tri count, node
names, rest pose and pivots are untouched, and the frame is
pixel-identical. 924 → 851 KB.

Known, and the asset producer's call: at 851 KB and 8 740 triangles the
excavator is over the brief's ceilings (400 KB, and 3 000 tris for a
small machine / 6 000 for a big set-piece) — the weight is geometry, not
textures, so it wants decimating rather than re-exporting. Its `wheels`
node has no child spinners, so the wheels do not roll. And the fore
painting still sits below the playfield ground line, so it reads as a
band along the bottom rather than something you pass behind.

Gate: 98 checks, plus 13 against the deployed tree.

## v4 — 2026-08-13
**The depth pass — the Tropical Freeze half, which needs no cast.** The
3D characters are blocked on the Meshy pipeline, so this version moves
the other half of the confirmed reference pair: "2D gameplay, fully 3D
layered world — dramatic depth, the camera drifting on rails, background
layers where things happen, heavy-object weight." None of that needs a
model. It was judged the way the method says — render, LOOK, name what is
wrong, redo — and the LOOK named three things:

**A third of every frame was dead flat brown.** The earth below the lip
was one unbroken slab: the largest area on screen carrying no
information, which is the one thing the reference never does. It is a
cut section now — strata darkening downward, cobbles embedded in the
face, a fresh cut edge drawn either side of every hole, and a hard
shadow under the grass lip, because the lane the game is played on was a
0.14-tile hairline against a flat wall. The bank bands the same way; it
is the room's most important object and it read as a box.

**The occluder lane was buried.** Its rect stopped at y=5 — one tile
above the ground line — so a foreground piece physically could not reach
the top of the frame, and the one girder in it floated inside the dirt.
The "cropped foreground = depth" lesson was written in the brief and
absent from the screen. The rect runs −2…14 now, the whole visible band
at that depth, and carries a real kit: scaffold standards you pass
behind, spoil sweeping the bottom edge, a pipe run crossing above
everything. Two things it got wrong first and the README now states: a
big shape parked at eye level is a blob with the game hidden behind it
(the cable drums were 1.25-unit discs at head height), and a heap whose
crest sits below the playfield's ground line reads as a hole cut in the
earth rather than a mound in front of it.

**The background competed instead of receding.** A haze band sits the far
stack in air, and the skyline lost its internal contrast — crisp two-tone
blocks at that distance read as near and fought the playfield.

Plus the two things the reference has that a spring does not.
**`js/camera.js` is a director**: a site declares SHOTS — zones with
their own dolly, height and lead — and the camera blends across them, so
a room pulls back where it is asking you to read a lock and closes in
where it is not. Over that sit a slow **drift**, so the frame is never
dead still, and a **punch** — a short dolly kick on the dig, the sling,
the span seating and every hit, which is what weight looks like from
behind a camera. And **the background works**: a crane traverses a load
across the skyline and a truck crosses the far road, where before one
digging machine was one event in ninety-six tiles.

**The seam, hardened, because asset input has started.** Art contributes
files to `assets/` and a status flip, nothing else — so the gate now
refuses a manifest path that climbs out of that folder, and measures a
live PNG's pixels against its documented size rather than letting it
stretch silently onto the plane. The size table in `assets/README.md` is
the brief an artist paints to, so it is checked against `LAYER_RECTS` ×
`PPU` in code rather than trusted to have been kept up by hand. Both
guards were verified by feeding the gate bad input and watching it fail.

Gate: 93 checks.

## v3 — 2026-08-13
**The level beyond one room.** Walking through the gate now leads
somewhere: sites are data (`SITES` in `js/level.js` — map, bolts, spawns,
exit, and which lock the room carries), one `buildSite()` builds a room
into a single group and tears the old one down whole, the kid and the
machine persist, and the camera **cuts** to the new room — a slow pan
across a rebuilt world is a lie about geography. Each room's machine
starts unmanned again: taming does not carry between sites, so the mount
is read every time, which is the point of it.

Site 2 is **the girder** — the second manipulable piece, its contract
already waiting in the manifest: stacked → slung → seated as a span. The
gap is eight tiles, past *both* of them — the kid's jump falls short and
the machine refuses the cliff. The same gesture as the dig works it the
other way round: hold the bucket in the stack and the chains take the
load (the machine drives at ×0.55 while carrying — a machine earns its
slowness); lower it at the lip and the span seats, filling the MAP row
the way the dig cleared one, so the bridged gap is a fact about the
level. The kid crosses on foot, because the exit is his half of the job.

Found by LOOKING, not by the gate: a slung load hung a fixed length
under the bucket and **sank into the ground** when the boom came down —
now the chains go slack and the load rests, never sinks (the rest depth
is measured off the asset's own bounding box, so a live GLB keeps the
behaviour). Found the flaky way: the GPU-less sandbox runs the clock
~5× slow, so a mount that takes 0.55 s of game time takes ~3 s of wall
clock — the test's retry loop now walks back up and gives each attempt
real time, and the crossing is asserted mid-span instead of demanding a
36-tile walk inside a wall-clock timeout.

Gate: 65 checks.

## v2 — 2026-08-13
**The loop.** v1 had systems and no game: riding was strictly worse than
walking (45% slower, no jump, a five-times wider body), the boom was a
verb with no object, and the room had no reason to go right. v2 is the
answer, and it is the owner's: **a machine is dangerous until it is
yours, and the room is a lock the machine opens.**

The excavator now starts **unmanned** — amber beacon turning, working its
own slow dig cycle. It is not hunting Eeri; it is heavy and blind, and
standing under the bucket while it sweeps puts him down. The lift is the
window, so **mounting is the skill test**: read the cycle, take the step,
and the beacon goes out — the threat is now the tool, permanently.

The room is two obstacles, each shaped for exactly one of them. **The
pit** is kid-shaped: he clears it in a run, and the machine refuses a
cliff. **The bank** is machine-shaped: three tiles of dirt above his
jump, taken down a row at a time by holding the bucket in it. Digging
edits the **map**, not the picture, so the level really changed; the
bank's cut face and spill are drawn per state (`js/pieces.js`, behind the
same asset seam as everything else, contract `state0/1/2`). Walking out
through the gate the machine opened is SITE CLEAR.

Fixed on the way: a queued `action` press was consumed again the instant
riding began, so a player who mashed E climbed in and fell straight back
out — the same double-consume trap Suds Jack paid for, now drained at
both edges. The HUD moved to the top-right; it had been sitting under
`hub/shell.js`'s HOME button, unreadable, in every screenshot.

Gate: 49 checks.

## v1 — 2026-08-12
Gate-1 diorama slice, asset-ready. The full layer stack (sky / skyline /
far / mid / near / foreground occluders) as code-painted cutouts at real
z-depths behind a 24° long-lens camera; tile-grid level with collision
(ground, mounds, steel platforms, a pit, a girder); Eeri on foot (run /
buffered+coyote jump / hard-landing squash); the excavator as first mount
(E to climb in via the step, drive with heavy ease, W/S boom on real
hinges, hop out); 19 bolt spinners to collect; a depth-tinted background
excavator working a dig loop on the far layer; blob shadows, exhaust
puffs, touch buttons. **The asset seam is live:** `assets/manifest.json` +
`js/assets.js` — every model and 2D layer swaps from code placeholder to
PNG/GLB file with a one-word manifest edit against the node contracts in
`assets/README.md`.

The first hazard is in and it sets the pattern: a wrecking ball hangs dead
still until you come near, then **winds back** — chevrons pulsing, one
warning tone — and only then swings. Nothing here kills; the cost is the
**Yoshi rule**, a hit takes the RIDE (thrown clear of the cab) and never
the run, with mercy frames on foot. A synth kit carries it, including a
diesel bed whose pitch rises with the machine's load, and the arcade
cabinet (`worksite` cover), the way home and the Toko signature are
mounted. `prefers-reduced-motion` stills the decorative background
machine and holds the chevrons steady instead of flashing.

Not yet: more machines, more world themes, the level beyond one room.

---

# The levels lineage's log (archived, 2026-08-14)

The entries `claude/eeri-platformer-levels-dtfh0x` wrote while it had no
common ancestor with `main` — the checkpoint, the generosity numbers, the
gizmo kit. Kept verbatim because they are the only record of how that work
was reasoned about, and because **their v9-v13 collide with the entries
above**. Everything from **v14 up is one tree**.

## v13 — 2026-08-14 — the gizmo kit starts, and it stops at the tile line

**"Gizmos are the third source of variety and cost the least" (DESIGN §2) —
and they are also what makes twelve levels possible, because one idea per
level means the kit IS the level count.** Two of them, and both are
TILE-NATIVE, which is why they cost almost nothing: a **belt** is a floor
that moves you (2.6 tiles/s, and it moves the FLOOR — your own speed is
untouched, so you keep full control on ground that disagrees with you), and a
**tarp** is a floor that throws you (5.1 tiles, about twice the 2.65 a jump
reaches). Each stamps like any other part and the whole behaviour is one hook
in the player's step. A belt carries its direction in its own character —
`C` runs right, `c` runs left — so a belt cannot disagree with itself, and
the chevrons on top say which way while it is standing still.

**Where the kit stops, and why it is a line rather than a pause.** The
gizmos that must MOVE — a hoist platform, a tipping plank, a swinging hook —
are a much larger job, because every solid in this game is a TILE and a
moving platform cannot be one. That wants an entity with its own collision
pass and carry logic. It is named here so the next session knows the kit
stopped deliberately rather than ran out of steam.

**The lab, and why it is not a level.** One idea per level means a new gizmo
cannot be dropped into levels 1–3 without making each of them two levels — so
the kit is proved in `LAB` (`js/rooms.js`), the standalone reference the way
toko-drop keeps `enemy-lab.html`, and spent on levels 4–6, which are due a
world-2 backdrop anyway. It is buildable but **never in the sequence**:
`SITES` is what a room index means, `ROOMS` is what the game runs through,
and one derived constant separates them rather than two lists that can
disagree. `__eeri.debug.goLab()` opens it. It is held to every structural
rule a level is — a hundred bolts, three golden, a checkpoint, a flag — and
to none of the shape rules, because its length is whatever proving the kit
takes.

**Found immediately, and it is the general lesson:** the lab reported its own
bolts unreachable. The reach model was written when a jump was the only way
to gain height, so a trail four tiles above a tarp — which throws you five —
read as hung in the sky. **Anything a gizmo adds to the player's reach has to
be added to the model too, or the check starts refusing correct rooms, which
is worse than not checking at all.** The tarp is in the model now; the next
gizmo that moves the player will have to be.

Both gizmos are held to the one way each goes wrong: a belt may not **hand
you to a cell with no floor** — a jump you got wrong is yours, a belt you
were standing on is not — and a tarp must have the **headroom** to throw you
into, because a bounce into a ceiling reads as the game taking the move back.
Both rules bite in `test/rooms.mjs`.

**Three bugs the lab found in code that was already shipping**, which is what
a lab is for:

- **A room with no machine crashed the game.** Levels 1–3 each park one, so
  `exc` was read unguarded all through the foot branch; the lab is a
  platforming room with nothing to ride, and it threw on its first frame.
  A crash inside `setAnimationLoop` is total and silent — every later frame
  throws, the game freezes, and the screen says nothing.
- **Variable jump height was cutting rises the player never asked for.**
  Releasing jump clamps the climb at 4, and that clamp ran on *every* upward
  velocity: a tarp's 17.5 and a stomp's 10.08 were both cut on the next frame
  unless a button they have nothing to do with happened to be held. The tarp
  measured **2.47 tiles instead of 5.1**, and the stomp's bounce silently
  depended on the jump button. A rise the player did not ask for is not
  theirs to cut, so the clamp now applies to jumps only.
- **The gate positioned the kid before a room change had settled.** `site()`
  flips as soon as the index is assigned, while `goSite()` still has to put
  him on the new spawn — so a `setPos` fired the instant it flipped was
  overwritten a frame later, and the mount failed with the machine standing
  right beside him. `debug.transitioning()` is exposed and every room wait
  settles on it.

Measured in the lab afterwards: the belt carries 1.1 tiles a second of
standing still with `vx` untouched, and the tarp lifts **4.8 tiles** against
the 5.1 the model predicts — the difference is frame discretisation, and the
model keeps the honest number rather than the flattering one.

Gate: 75 checks in the room prover, and the browser gate proves both gizmos
by standing still on them — anything that happens is the gizmo's doing.

## v12 — 2026-08-14 — the generosity rules become numbers

**Three telegraphs were under the floor the design sets, and nothing could
see it.** DESIGN §4.1 is explicit and it is about a six-year-old — *telegraph
≥ 1.0 s before anything can touch you* — while the skitter warned for
**0.80 s** (notice 0.35 + wind 0.45), the steam vent for **0.55 s** and the
wrecking ball for **0.85 s**. The rule lived in a document and the numbers
lived in three different modules, which is the whole reason it drifted.

So the clocks moved into `parts.js`, beside the reach budget, and `robots.js`
and `hazards.js` import them rather than keeping their own: skitter
0.45 + 0.62 = **1.07 s**, vent **1.05 s**, ball **1.05 s**. The room prover
holds all three to the floor. **A hopper is exempt and the reason is stated
rather than assumed**: the floor is about things that BECOME dangerous, and a
hopper is dangerous continuously and identically from the moment you see it —
a metronome, never a surprise — so what it owes is a rhythm slow enough to
read (≥ 1.2 s a cycle), which is checked instead.

**How long a level takes is now a number.** `estimate()` walks a room and
prices it: the run at the kid's own speed, a beat per obstacle, a beat per
small machine, every ladder at climbing speed, and **the ride from the job it
actually does** — mount, drive to the work at that machine's own top speed,
the work itself, dismount. The prover prints it per level and refuses a room
that is not a level at all.

Two things fell out of it that are the owner's to settle, and neither is a
bug:

- **The rides are 5.5–10.8 s. DESIGN §1 says thirty to forty.** What is built
  is *board, do a job, hop off*; what the design describes is *ride a short
  authored stretch that no amount of jumping could cross*. The estimate
  originally carried a flat 30 s for a ride, which hid this completely — the
  number is measured from the parts now, and the parts disagree with the
  brief.
- **A learned run is ~32 s against the "~40 once learned" target.** On the
  same model the first time through lands inside 60–90, so this is the levels
  being slightly thin rather than wrong.

The **on-foot share** is checked because §1 makes it a claim: *"that is 80% of
playtime and it has to be good on its own."* The three levels run 71% / 82% /
68% — level 3 being the most ride-heavy, which is right for the big one — and
a room that falls under 60% now fails.

**And the slack rule, which cannot fire on a legal room.** §4.1 asks for a
full tile of slack on every jump; the budget's own ceilings give 0.65 on a
2-tile step and 0.85 on a 4-tile gap, so the ceiling *cannot* meet the rule
and only what a level actually uses can be checked. Sizes are whole tiles, so
every legal room already passes — which makes the rule's real job the other
direction: catching the KID changing under levels proved against the old
numbers. The bite does exactly that, weakening the jump and checking the
levels notice.

Gate: 70 checks in `test/rooms.mjs` (up from 59), the browser gate unchanged
in count.

## v11 — 2026-08-13 — three rooms become three LEVELS

**Built on the deployed head, not on a fork of it.** Two reconciliations had
already been paid for, and both had the same cause: `main` and `gh-pages`
have **unrelated histories** (Pages is an orphan branch), so a lineage that
starts from an old copy of the tree cannot be merged back, only re-typed.
This version starts from `gh-pages` — the art lineage through v10, crafted
materials and all — and brings the design lineage's controls commit forward
onto it, rather than the other way round. Where the two numbered the same
module differently, **this tree's numbering wins**: a token carried over from
the other lineage names a file that never existed here.

**Every new surface goes through `craft.js`** (ART_TARGET §0.05). The props
this version adds — the flag, the checkpoint, two new kinds of small machine,
the rungs of every ladder — are painted balsa like the rest of the site's
timber, with one exception that is deliberate: **the flag's cloth is FELT**,
because that is what a flag is made of in this kit. The lamps and the smoke
puffs stay bare, which is the case `craft.js` names. A prop built with a bare
`new MeshLambertMaterial` is flat paint standing in a crafted world, and that
is the failure v10 spent a whole pass undoing.

**THE CLIMB** (`parts.js`, `level.js`, `kid.js`). A rung is **not solid** in
any direction — you walk through it, fall through it, and only the verb holds
you on it; a solid ladder is a wall with a picture of a ladder on it. Two
things it would have got wrong and now cannot: the climb **tops out with his
feet on the deck** rather than one rung above it in the air, and **holding a
direction steps him off**, because without that the top of a ladder is a
place you can only leave by jumping — a trap with rungs. A jump lets go and
is a real jump. The up EDGE is drained while it is held as a climb, or the
stale press is read as a jump the moment he steps off — the same
double-consume trap the mount already pays for.

**Two more kinds of small machine** (`robots.js`), and the split is the point
of having more than one: a **hopper** is a timing test on a fixed 1.35 s
rhythm with a crouch as the tell, a **roller** is a spacing test that is too
flat to stand on — landing on one bounces you off *without* killing it, which
is the game saying *this one you jump* — and the original **skitter** is the
provocation test. A roller that shoved you off used to hit you for it in the
same frame; it now shrugs for 0.4 s. Any of them can stand on a **deck**
rather than the ground, declared rather than sampled, because `groundTop`
from a fixed height puts every deck robot back on the floor.

**The furniture that makes a room a level** (`flag.js`). A **checkpoint**
that lights by being passed and buys the middle of the level back — there are
no lives, so time is the only thing it can cost. A **flag** that builds
itself in **three phases** on the approach, a puff of smoke each, and
**activates by being run past**: no button, no stopping, because a
six-year-old at a sprint should not have to stop and press something to
finish a level. Level 3 of a world flies the **big** one, and the **gate is
the WORLD's curtain** — it is built only where a room declares one.

**The levels themselves.** Three rooms authored to the four-beat Nintendo
shape, one idea each, marked in the source because the marks are the only
thing that stops beat 2 quietly becoming another beat 1: **1 — the stomp**,
**2 — the climb**, **3 — both, and the crane**. A hundred bolts a level and
three hidden golden ones, the count being the level's completion figure, so
it starts again with the level rather than running on across the job.

**And §4 stopped being a document.** `check()` now refuses: a ladder with no
landing or no foot · a level with no midway checkpoint · a **ride whose
payoff sits in the first 45% of the room** (a ride is beat 3–4, not the way
in) · a flag planted before the last obstacle · 99 bolts under a HUD that
says 100 · not exactly three golden bolts · a golden bolt sitting where you
would collect it by walking · a bolt hung where no jump or ladder reaches it
· a robot patrolling a deck that is not there. Reachability is judged against
the map **after** the room's rides have done their work — the bank dug, the
span seated — or every bolt a ride opens up reads as unreachable. Nine new
rooms broken on purpose prove each rule bites.

Found by the levels themselves: a steam vent sat at x=56 in level 2, which is
**inside the girder's seating window** — the one place the ride asks you to
stop was a place that threw you out of the cab. And a hopper parked on the
machine's own staging ground meant the one place you have to stand still to
board was a place something was hitting you. Both are the same lesson: a
hazard placed by feel lands on the beat that needs stillness.

Found in the gate: it sampled the wrecking ball's state **once** after
walking away from it, and the ride test ends inside the ball's six-tile wake
radius — so it was asserting `rest` on a hazard mid-swing. It waits for the
state now, and the telegraph is proved as an ORDER (wind before swing)
recorded off a frame loop, because a poll on a machine rendering at a handful
of frames a second can miss a phase entirely and say nothing about whether
the game warned you.

Gate: 113 checks, plus 59 in `test/rooms.mjs` (42 over the real levels, 17
proving the prover bites).

## v10 — 2026-08-13 — a material KIT, not cardboard everywhere

**Crafted World is a kit of materials and the first pass used card for all of
it.** `js/craft.js` is now the one factory every surface is made through, and
the manifest's `textures` block is the palette: `flute` (the cut edge of
corrugated card, stacked fluting) for the earth section and every dug face,
`card` (kraft liner) for flat card, `felt` for the grass lip, `balsa`
(painted wood, brush strokes and a paint chip) for machines, girders and
props — §3.3's "painted wood and pressed steel". Each is a greyscale map
multiplied onto a palette colour, so §3.2 holds exactly.

**The ground is the headline.** It was flat brown, then card with a faint
grain, and it is now visibly a CUT THROUGH STACKED CORRUGATED CARD — which is
what a cut earth section is in this reference. The strata banding the depth
pass established still reads through it; the flute strength was pulled from
0.62 to 0.5 precisely so it would.

**Two failures worth recording.** A probe of the live scene found **3
materials mapped and about 70 not**: every module had grown its own
`const M = (c) => new MeshLambertMaterial(...)`, so the grass lip, both
machines and every prop were still flat paint while the ground behind them
was card. Patching call sites would have left the next one to be written
flat, so `craft.js` replaced all of them — 128 materials now carry their
material, and the ones that do not are the beacon lamp, shadows and glass,
which must stay bare. And the first maps were far too weak: ±20% variation,
which Lambert then flattens further. A material you have to be told is there
is not doing its job.

Also fixed: the sky's remaining magenta. **Magenta is the only thing where r
AND b both exceed g** — yellow, orange, kraft and cream all have b < g, and
cotton is neutral — so the despill needs no threshold and cannot eat a real
colour. 2.04% of pixels carried a pink cast; now 0.004%.

And the gate learned to refuse a manifest block containing a stray note: a
bare `_note` string beside the texture entries made the seam-scope check
resolve a path on `undefined` and killed the whole run with
`ERR_INVALID_ARG_TYPE` instead of naming the problem.

Gate: 134 checks + 29 in the room prover.

## v9 — 2026-08-13 — one build: design v6 × the crafted art, and a paper sky

**The two lineages are one tree again, and the numbering jumps to v9 to
clear both sides' collided v6–v8.** Base: the design branch's v6 (parts kit,
provable rooms via `test/rooms.mjs`, the crane, the wall, robots and vents,
touch fixes). Carried onto it, from the art branch's v6–v8: the Meshy-rigged
animated Eeri behind a `rig: "skinned"` seam with `height` in tiles, the
crafted `_v2` layer set, the playfield card grain (`getTexture`, world-space
UVs), and the kid's palette. The design gate — 116 checks + 29 in the room
prover — passes over the merged tree with all art live.

**And the sky joins the crafted register** (owner's direction: the cardboard
look belongs on the backgrounds, and the sky was the last smooth code paint
on screen). `groundworks_sky_v1.png`: the palette's own gradient × a paper
grain used as LUMINANCE only (§3.2 — no asset invents a colour), COTTON WOOL
cloud cutouts tiled sparsely with a per-tile drift, and ONE construction-
paper sun with a split pin. Built by `art-src` tooling from two free nano
generations; `drawSky` stays as the code placeholder behind the same seam as
every other layer, and the gate now measures the sky PNG like the rest.

Three lessons from the sky, kept in the tool:
- **A prop sheet must forbid its own backing.** The first sheet put the
  props on a kraft board the keyer cannot remove; "directly on the magenta,
  NO board" fixed it.
- **A naively tiled sheet grows a second sun.** The sun is cropped out and
  stamped exactly once; two suns is a broken toy, not a whimsical one.
- **Cotton needs a tighter despill than card.** Bright pixels put the
  generic clamp above 255 where it does nothing, and the wisps kept pink
  rims; a sheet with no legitimate pinks can clamp r/b hard to green+10,
  plus an alpha rolloff on strong spill.

## v6 (design lineage) — 2026-08-13
**The parts kit, and rooms that can be finished.** Rooms were a hand-drawn
grid plus half a dozen side-arrays that could disagree with it — the pit
was declared twice, the bank twice, and nothing anywhere checked that a
machine could actually reach the thing it was supposed to clear. That is
where "you get stuck pretty fast" came from.

`js/parts.js` is the palette, and it is the method flashprince already
proved, ported rather than copied. There a room is twenty by twelve
characters and `editor.js` paints it from a named brush strip, because
"the character IS the data". Eeri's rooms scroll and carry MACHINES, so a
room here is a LIST OF PARTS and each part declares its rules once: what
it stamps into the map, what it demands of whoever arrives, and which
verb removes it. `js/rooms.js` is the whole game as three such lists.

**And the piece flashprince never had.** Its level distances are measured
off a written budget — a running jump carries 3.7 tiles, so a 3-tile gap
goes and a 4-tile gap does not — but nothing checks a room against it;
you find out by playing. Eeri gets the budget as numbers computed off
`kid.js` rather than guessed (jump apex 12.6²/60 = **2.65 tiles**, so a
2-tile step goes and 3 does not; a run carries **4.85**, so a 4-tile gap
goes and 5 does not) AND the check. `test/rooms.mjs` walks every room
from spawn to exit in plain Node — no browser, the shape of gameoflife's
`check_levels.mjs` — and a room that cannot be finished fails the build.
It carries eight rooms broken on purpose, one way each, so a prover that
cannot fail cannot pass unnoticed: a step too tall, a gap too wide, a
lock with no machine, **a machine penned from its own job by a hole**,
an obstacle outside its machine's reach, a machine spawned off its own
track, a robot patrolling across a hole.

**Machines have an A-to-B track now**, declared per room, and the check
holds the room to it: the track may not be cut by a hole, and every
obstacle the machine is meant to clear must lie within arm's reach of
somewhere on it. That single rule is what stops the class of soft-lock.

**SITE 3 — the wall, and the third verb.** A wrecking crane
(`js/crane.js`), on the excavator's exact node contract so a live GLB
drops in behind the same check and the same paint map. The brief had this
machine down as a *hazard boss*; the owner's direction moves it, and it
is the game's thesis in one object — the ball that swings at you unmanned
is the ball you swing at the wall once the cab is yours. The brick wall
(`Wall` in `js/pieces.js`) is the third manipulable piece: intact →
cracked → rubble, honouring §5.1's rule that rubble is a different
silhouette and not a shorter wall, and its rows leave the MAP when it
comes down, the same honesty as the dig and the span.

**Small things to avoid** (`js/robots.js`). A robot patrols a span the
kit guarantees is floor, notices, winds up, then lunges — flashprince's
sentry clock compressed, so it is a reading test rather than a reflex
test. A steam vent breathes on a fixed clock with a lit collar before it
blows. The cost is the Yoshi rule, unchanged: a hit takes the RIDE, not
the run, and a machine drives straight over a robot.

**Touch, fixed.** The Toko badge sat on top of the jump button — inert
per the house rule, but covering the one control the game is played with;
on a coarse pointer it now clears the whole button row. And every hint
named keyboard keys to a thumb that has none, so there is a touch string
set: `◀ ▶ — RUN · ▲ — JUMP`.

Found on the way: `window.__eeri.exc` was captured once at boot, so after
a room change the handle still pointed at the machine you had left — the
test that placed the kid beside "the machine" was standing him next to
one in another room. It is a getter now.

Gate: 115 checks, plus 29 in `test/rooms.mjs` (21 over the real rooms,
8 proving the prover bites).

## v5 — 2026-08-13
**The art lands, and the game goes up on the floor.** The seam built in
v1 did its job: five layer paintings and the excavator swapped from code
placeholder to file with a status flip, and no game code changed to
accept them. The excavator GLB honours the rig contract exactly — every
contracted node present, and its rest pose, pivots and node translations
match the placeholder to three decimals, so `house.y = 0.86`, the 0.52
boom and the −1.35 stick all land where the code already reached for
them. Its `wheels` node ships without the child spinners the placeholder
had, so the wheels do not roll; everything else animates.

**Two house rules had to be enforced at the seam rather than assumed.**
The model arrived with five baked photo-texture materials at metallic
0.5 — and §3.2 makes "one palette, one material language" a make-or-break
rule, not a preference, precisely because the risk in a 2D/3D game is the
cast and the world reading as two different games. It rendered rust-brown
against a brown hoarding and stopped being safety yellow. So a model
entry may now carry a `paint` map (node → palette role) and `assets.js`
replaces its materials with flat palette colours, keeping every bit of
geometry and rig. The node contract was already enforced there; the
surface is now too. Omit `paint` to ship an asset's own materials.

The fore painting was composed against the **old** occluder rect
(y −1…5), which v4 corrected to −2…14 so a foreground can actually be
cropped by the top of the frame. `art-src/tools/recanvas-fore.mjs` moves
it onto the taller canvas **at the exact world position it was painted
for** — the same pixels, the same world units, simply with room above
them. Its sibling tool pinned an absolute path into a scratch directory
and stopped working when that session ended; this one resolves playwright
through CJS instead, since ESM does not honour `NODE_PATH`.

**Deployed.** The cabinet was lit on the hub and pointed at `eeri/`,
which did not exist on `gh-pages` — Play was a 404. The game, the
catalogue entry and the `worksite` marquee are on the site now, merged
into the site's own `games.js`/`art.js` rather than overwriting them
(the site carries `tokotrip`, which this branch does not, and an
overwrite deletes a cabinet). `deploy-hub.mjs` renumbered every token
from one map, and its guard caught that the site's `hub.js` had grown a
WebXR floor sort this branch never had — brought back before deploying,
or the deploy would have deleted it.

**The textures the model never showed are gone.** Every one of its five
textured materials is covered by the paint map, so those images were
bytes the browser downloaded, decoded into blob URLs and threw away —
and each was an async load still in flight when the hub gate opened the
game and moved on, which is how they were found: a `Couldn't load
texture blob:` error that only Eeri produced.
`art-src/tools/strip-textures.mjs` removes them and compacts the buffer;
it refuses to run if any textured material is NOT repainted, since then
stripping would change what is on screen. Geometry, tri count, node
names, rest pose and pivots are untouched, and the frame is
pixel-identical. 924 → 851 KB.

Known, and the asset producer's call: at 851 KB and 8 740 triangles the
excavator is over the brief's ceilings (400 KB, and 3 000 tris for a
small machine / 6 000 for a big set-piece) — the weight is geometry, not
textures, so it wants decimating rather than re-exporting. Its `wheels`
node has no child spinners, so the wheels do not roll. And the fore
painting still sits below the playfield ground line, so it reads as a
band along the bottom rather than something you pass behind.

Gate: 98 checks, plus 13 against the deployed tree.

## v4 — 2026-08-13
**The depth pass — the Tropical Freeze half, which needs no cast.** The
3D characters are blocked on the Meshy pipeline, so this version moves
the other half of the confirmed reference pair: "2D gameplay, fully 3D
layered world — dramatic depth, the camera drifting on rails, background
layers where things happen, heavy-object weight." None of that needs a
model. It was judged the way the method says — render, LOOK, name what is
wrong, redo — and the LOOK named three things:

**A third of every frame was dead flat brown.** The earth below the lip
was one unbroken slab: the largest area on screen carrying no
information, which is the one thing the reference never does. It is a
cut section now — strata darkening downward, cobbles embedded in the
face, a fresh cut edge drawn either side of every hole, and a hard
shadow under the grass lip, because the lane the game is played on was a
0.14-tile hairline against a flat wall. The bank bands the same way; it
is the room's most important object and it read as a box.

**The occluder lane was buried.** Its rect stopped at y=5 — one tile
above the ground line — so a foreground piece physically could not reach
the top of the frame, and the one girder in it floated inside the dirt.
The "cropped foreground = depth" lesson was written in the brief and
absent from the screen. The rect runs −2…14 now, the whole visible band
at that depth, and carries a real kit: scaffold standards you pass
behind, spoil sweeping the bottom edge, a pipe run crossing above
everything. Two things it got wrong first and the README now states: a
big shape parked at eye level is a blob with the game hidden behind it
(the cable drums were 1.25-unit discs at head height), and a heap whose
crest sits below the playfield's ground line reads as a hole cut in the
earth rather than a mound in front of it.

**The background competed instead of receding.** A haze band sits the far
stack in air, and the skyline lost its internal contrast — crisp two-tone
blocks at that distance read as near and fought the playfield.

Plus the two things the reference has that a spring does not.
**`js/camera.js` is a director**: a site declares SHOTS — zones with
their own dolly, height and lead — and the camera blends across them, so
a room pulls back where it is asking you to read a lock and closes in
where it is not. Over that sit a slow **drift**, so the frame is never
dead still, and a **punch** — a short dolly kick on the dig, the sling,
the span seating and every hit, which is what weight looks like from
behind a camera. And **the background works**: a crane traverses a load
across the skyline and a truck crosses the far road, where before one
digging machine was one event in ninety-six tiles.

**The seam, hardened, because asset input has started.** Art contributes
files to `assets/` and a status flip, nothing else — so the gate now
refuses a manifest path that climbs out of that folder, and measures a
live PNG's pixels against its documented size rather than letting it
stretch silently onto the plane. The size table in `assets/README.md` is
the brief an artist paints to, so it is checked against `LAYER_RECTS` ×
`PPU` in code rather than trusted to have been kept up by hand. Both
guards were verified by feeding the gate bad input and watching it fail.

Gate: 93 checks.

## v3 — 2026-08-13
**The level beyond one room.** Walking through the gate now leads
somewhere: sites are data (`SITES` in `js/level.js` — map, bolts, spawns,
exit, and which lock the room carries), one `buildSite()` builds a room
into a single group and tears the old one down whole, the kid and the
machine persist, and the camera **cuts** to the new room — a slow pan
across a rebuilt world is a lie about geography. Each room's machine
starts unmanned again: taming does not carry between sites, so the mount
is read every time, which is the point of it.

Site 2 is **the girder** — the second manipulable piece, its contract
already waiting in the manifest: stacked → slung → seated as a span. The
gap is eight tiles, past *both* of them — the kid's jump falls short and
the machine refuses the cliff. The same gesture as the dig works it the
other way round: hold the bucket in the stack and the chains take the
load (the machine drives at ×0.55 while carrying — a machine earns its
slowness); lower it at the lip and the span seats, filling the MAP row
the way the dig cleared one, so the bridged gap is a fact about the
level. The kid crosses on foot, because the exit is his half of the job.

Found by LOOKING, not by the gate: a slung load hung a fixed length
under the bucket and **sank into the ground** when the boom came down —
now the chains go slack and the load rests, never sinks (the rest depth
is measured off the asset's own bounding box, so a live GLB keeps the
behaviour). Found the flaky way: the GPU-less sandbox runs the clock
~5× slow, so a mount that takes 0.55 s of game time takes ~3 s of wall
clock — the test's retry loop now walks back up and gives each attempt
real time, and the crossing is asserted mid-span instead of demanding a
36-tile walk inside a wall-clock timeout.

Gate: 65 checks.

## v2 — 2026-08-13
**The loop.** v1 had systems and no game: riding was strictly worse than
walking (45% slower, no jump, a five-times wider body), the boom was a
verb with no object, and the room had no reason to go right. v2 is the
answer, and it is the owner's: **a machine is dangerous until it is
yours, and the room is a lock the machine opens.**

The excavator now starts **unmanned** — amber beacon turning, working its
own slow dig cycle. It is not hunting Eeri; it is heavy and blind, and
standing under the bucket while it sweeps puts him down. The lift is the
window, so **mounting is the skill test**: read the cycle, take the step,
and the beacon goes out — the threat is now the tool, permanently.

The room is two obstacles, each shaped for exactly one of them. **The
pit** is kid-shaped: he clears it in a run, and the machine refuses a
cliff. **The bank** is machine-shaped: three tiles of dirt above his
jump, taken down a row at a time by holding the bucket in it. Digging
edits the **map**, not the picture, so the level really changed; the
bank's cut face and spill are drawn per state (`js/pieces.js`, behind the
same asset seam as everything else, contract `state0/1/2`). Walking out
through the gate the machine opened is SITE CLEAR.

Fixed on the way: a queued `action` press was consumed again the instant
riding began, so a player who mashed E climbed in and fell straight back
out — the same double-consume trap Suds Jack paid for, now drained at
both edges. The HUD moved to the top-right; it had been sitting under
`hub/shell.js`'s HOME button, unreadable, in every screenshot.

Gate: 49 checks.

## v1 — 2026-08-12
Gate-1 diorama slice, asset-ready. The full layer stack (sky / skyline /
far / mid / near / foreground occluders) as code-painted cutouts at real
z-depths behind a 24° long-lens camera; tile-grid level with collision
(ground, mounds, steel platforms, a pit, a girder); Eeri on foot (run /
buffered+coyote jump / hard-landing squash); the excavator as first mount
(E to climb in via the step, drive with heavy ease, W/S boom on real
hinges, hop out); 19 bolt spinners to collect; a depth-tinted background
excavator working a dig loop on the far layer; blob shadows, exhaust
puffs, touch buttons. **The asset seam is live:** `assets/manifest.json` +
`js/assets.js` — every model and 2D layer swaps from code placeholder to
PNG/GLB file with a one-word manifest edit against the node contracts in
`assets/README.md`.

The first hazard is in and it sets the pattern: a wrecking ball hangs dead
still until you come near, then **winds back** — chevrons pulsing, one
warning tone — and only then swings. Nothing here kills; the cost is the
**Yoshi rule**, a hit takes the RIDE (thrown clear of the cab) and never
the run, with mercy frames on foot. A synth kit carries it, including a
diesel bed whose pitch rises with the machine's load, and the arcade
cabinet (`worksite` cover), the way home and the Toko signature are
mounted. `prefers-reduced-motion` stills the decorative background
machine and holds the chevrons steady instead of flashing.

Not yet: more machines, more world themes, the level beyond one room.
