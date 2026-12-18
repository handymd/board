# Examples

<!-- Written by make-readme.mjs from the .board files. Change those, and run it again. -->

Each board is a file of its own here, with its picture for a light and a dark page. handy.md drew the pictures. [One board in three steps](../README.md#one-board-in-three-steps) is in [`saturday`](saturday).

## Diagrams written without positions

### A flow chart

One path has a color, and the rest is left plain.

<picture><source media="(prefers-color-scheme: dark)" srcset="feedback-dark.png"><img src="feedback-light.png" width="330" alt="Feedback arrives, a decision asks whether it can be reproduced; yes leads to fixing and shipping it, no to asking for details and back."></picture>

[`feedback.board`](feedback.board)

```
capsule start "Feedback arrives"
diamond ok "Can we reproduce it?"
round-rect fix "Fix it"
round-rect ask "Ask for details"
capsule ship "Ship it" fill=yellow-soft
start -> ok
ok -> fix "yes" color=yellow
ok -> ask "no"
ask -> ok
fix -> ship color=yellow
```

### An architecture diagram

The shape says what each part is: a cloud, a cylinder, a hexagon.

<picture><source media="(prefers-color-scheme: dark)" srcset="shop-dark.png"><img src="shop-light.png" width="340" alt="The parts of a shop: customers, an API, two services with a database each, and a queue that leads to email."></picture>

[`shop.board`](shop.board)

```
cloud web "Customers"
round-rect api "API"
round-rect orders "Orders"
round-rect catalog "Catalog"
cylinder odb "Orders DB"
cylinder cdb "Catalog DB"
hexagon queue "Events" fill=yellow-soft
round-rect mail "Email"
web -> api "HTTPS"
api -> orders
api -> catalog
orders -> odb
catalog -> cdb
orders -> queue "order placed"
queue -> mail
```

### A sequence diagram

`layout sequence` makes each line a message, from top to bottom.

<picture><source media="(prefers-color-scheme: dark)" srcset="sign-in-dark.png"><img src="sign-in-light.png" width="340" alt="Signing in with a code sent by email, as messages between a user, an app and a server."></picture>

[`sign-in.board`](sign-in.board)

```
layout sequence
actor User
rect App
rect Server
User -> App "Enter email"
App -> Server "Ask for a code"
Server -> User "Email the code" dashed
User -> App "Enter the code"
App -> Server "Check the code"
Server -> App "Session" dashed
```

### A state diagram

`start` and `end` are the dots.

<picture><source media="(prefers-color-scheme: dark)" srcset="sourdough-dark.png"><img src="sourdough-light.png" width="380" alt="The states of a sourdough starter, from new to baked, with the ways back to hungry."></picture>

[`sourdough.board`](sourdough.board)

```
# The states of a sourdough starter.
start new
rounded hungry "Hungry"
rounded fed "Fed"
rounded ripe "Ripe" fill=yellow-soft
rounded asleep "Asleep in the fridge" fill=blue-soft
end bread
new -> hungry "flour and water"
hungry -> fed "feed"
fed -> ripe "4 hours, warm"
ripe -> hungry "left too long"
ripe -> bread "bake"
ripe -> asleep "holiday"
asleep -> hungry "take out"
```

### A family tree

Names that no line declares are nodes too, so a tree is little more than its lines.

<picture><source media="(prefers-color-scheme: dark)" srcset="family-dark.png"><img src="family-light.png" width="520" alt="A family tree of three generations."></picture>

[`family.board`](family.board)

```
# Names that no line declares are nodes too, so a tree is only its lines.
layout down
capsule rose "Rose and Albert" fill=yellow-soft
rose -> Helen
rose -> Jo
rose -> Martin
Helen -> Mia
Helen -> Theo
Jo -> Nora
Martin -> Sam
Martin -> Lucy
Martin -> Ben
```

### A timeline

Written as one chain.

<picture><source media="(prefers-color-scheme: dark)" srcset="half-marathon-dark.png"><img src="half-marathon-light.png" width="640" alt="A timeline from September to April."></picture>

[`half-marathon.board`](half-marathon.board)

```
layout right
rounded sept "September\n5 km"
rounded nov "November\n10 km"
rounded jan "January\na sore knee" fill=red-soft
rounded mar "March\n16 km"
rounded apr "April\n2:04:31" fill=green
sept -> nov -> jan
jan -> mar "swimming"
mar -> apr
```

### A comparison

A `grid` of three columns, with `.` for the empty corner. No line joins the boxes, and none has a position.

<picture><source media="(prefers-color-scheme: dark)" srcset="coast-dark.png"><img src="coast-light.png" width="460" alt="A trip to the coast by train and by car compared: how long, what it costs, on the way, and coming home."></picture>

[`coast.board`](coast.board)

```
text title "How to get to the coast" bold size=20
grid trip 3: . train car time t1 c1 cost t2 c2 way t3 c3 back t4 c4
rect train "By train" fill=gray-soft
rect car "By car" fill=gray-soft
text time "How long"
text cost "What it costs"
text way "On the way"
text back "Coming home"
rect t1 "2 h 10, one change"
rect c1 "1 h 40 without traffic" fill=green-soft
rect t2 "€38 for two" fill=green-soft
rect c2 "€45 and the parking"
rect t3 "Read, sleep, look out" fill=green-soft
rect c3 "Stop at the farm shop"
rect t4 "Last train at 21:14"
rect c4 "Whenever we like" fill=green-soft
```

### A bar chart

A `row` of `column`s, set on one line by `valign=bottom`. A bar is a rectangle with a size.

<picture><source media="(prefers-color-scheme: dark)" srcset="reading-dark.png"><img src="reading-light.png" width="420" alt="A bar chart of the books finished in each month from January to June, the most in June."></picture>

<details>
<summary>The text of <code>reading.board</code>, 26 lines</summary>

```
text title "Books I finished" bold size=20
row year valign=bottom: jan feb mar apr may jun
column jan gap=6 align=center: n1 b1 m1
column feb gap=6 align=center: n2 b2 m2
column mar gap=6 align=center: n3 b3 m3
column apr gap=6 align=center: n4 b4 m4
column may gap=6 align=center: n5 b5 m5
column jun gap=6 align=center: n6 b6 m6
text n1 "4"
text n2 "2"
text n3 "3"
text n4 "1"
text n5 "3"
text n6 "6" bold
rect b1 52x96 "" fill=blue-soft
rect b2 52x48 "" fill=blue-soft
rect b3 52x72 "" fill=blue-soft
rect b4 52x24 "" fill=blue-soft
rect b5 52x72 "" fill=blue-soft
rect b6 52x144 "" fill=blue
text m1 "Jan"
text m2 "Feb"
text m3 "Mar"
text m4 "Apr"
text m5 "May"
text m6 "Jun"
```

</details>

### A large board

31 nodes, and not one position.

<picture><source media="(prefers-color-scheme: dark)" srcset="moving-dark.png"><img src="moving-light.png" width="560" alt="A large flow chart of moving house, from the first idea to the housewarming."></picture>

<details>
<summary>The text of <code>moving.board</code>, 60 lines</summary>

```
# Moving house, from the first idea to the party.
capsule idea "We need another room"
box budget "Work out the budget"
diamond buy "Rent or buy?"
box bank "Talk to the bank"
box ads "Watch the ads"
box visit "Visit flats every Saturday"
diamond like "Do we both like it?"
box sign "Sign the lease" fill=yellow-soft
document lease "Lease"
box notice "Give notice"
box sort "Sort the cellar"
box sell "Sell the old sofa"
box boxes "Collect boxes"
box pack "Pack, books first"
box van "Book the van"
box friends "Ask friends to help"
box address "Change our address"
box net "Order internet" fill=red-soft
box paint "Paint Mia's room" fill=green-soft
box keys "Get the keys"
box day "Moving day" fill=yellow-soft
box clean "Clean the old flat"
box back "Hand back the keys"
box deposit "Get the deposit back"
box bed "Put up the beds first"
box lamp "Hang the lamps"
capsule party "Housewarming" fill=green

idea -> budget -> buy
buy -> bank "buy"
buy -> ads "rent"
bank -> visit
ads -> visit -> like
like -> visit "no"
like -> sign "yes"
sign -> lease dashed
sign -> notice
sign -> net "weeks ahead!" color=red
sign -> van
sign -> keys
notice -> sort
sort -> sell
sort -> boxes
boxes -> pack
van -> friends
sign -> address
address -> Post
address -> School
address -> Doctor
keys -> paint
paint -> day
pack -> day
friends -> day
day -> bed
day -> clean
clean -> back -> deposit
bed -> lamp
lamp -> party
deposit -> party
```

</details>

## Boards arranged by hand

### Placed nodes

Every node says where it is and how large.

<picture><source media="(prefers-color-scheme: dark)" srcset="placed-dark.png"><img src="placed-light.png" width="560" alt="A sticky note leads to two boxes, and the boxes to an ellipse."></picture>

[`placed.board`](placed.board)

```
# Arranged by hand: every node says where it is and how large.
note idea 0,0 150x150 "Feedback:\ncan't find search" fill=yellow
round-rect top 230,10 150x56 "Search on top" stroke=blue
round-rect list 230,90 150x56 "Note list" stroke=blue
ellipse home 450,38 160x80 "New home" fill=orange
idea -> top
idea -> list
top -> home
list -> home
```

### Text, sticky notes and colors

Text boxes, notes with pale colors of their own, and outlines.

<picture><source media="(prefers-color-scheme: dark)" srcset="birthday-dark.png"><img src="birthday-light.png" width="560" alt="Plans for a birthday: a title, four sticky notes, a shopping list with a dashed outline, and a cloud."></picture>

[`birthday.board`](birthday.board)

```
text title 0,0 330x44 "Mia turns six" size=32 bold
text when 0,48 330x24 "Saturday at three, in the garden" size=16 color=purple

# Sticky notes have pale colors of their own.
note cake 0,96 140x140 "Lemon cake, six candles"
note guests 156,96 140x140 "Ask the whole class?" fill=pink
note games 312,96 140x140 "Treasure hunt, then musical chairs" fill=mint
note music 468,96 140x140 "Grandpa brings the accordion" fill=blue

box buy 0,260 200x132 "To buy\nBalloons\nPaper cups\nCandles\nLemons" align=left stroke=orange dashed
rounded who 224,260 180x56 "Dad does the cake" fill=green-soft
rounded who2 224,336 180x56 "Aunt Jo takes photos" fill=purple-soft
cloud rain 428,256 180x80 "If it rains: indoors" fill=blue-soft
text castle 448,354 160x28 "No bouncy castle" italic color=red align=center
```

### Routes and arrowheads

Straight, curved, rounded and sharp lines, and a route of its own with `via=`.

<picture><source media="(prefers-color-scheme: dark)" srcset="ways-to-work-dark.png"><img src="ways-to-work-light.png" width="600" alt="Ways from home to work: on foot, by bike through the park, by bus, and past the bakery."></picture>

[`ways-to-work.board`](ways-to-work.board)

```
# The same two places, joined by each kind of line.
circle home 0,200 84x84 "Home" fill=green-soft
circle work 620,200 84x84 "Work" fill=blue-soft
rounded cafe 292,330 120x48 "Bakery"
rounded park 292,90 120x48 "Park" fill=green-soft stroke=green

# elbow, the default: right angles with rounded corners
home.top -> work.top "Bus 12, when it comes" via=42,20 via=662,20 color=orange
# curve
home.top@0.8 -> park.left "Bike" curve color=green width=2
park.right -> work.top@0.2 curve color=green width=2
# straight
home.right -> work.left "On foot, 25 min" straight dotted
# sharp: right angles
home.bottom -> cafe.left sharp start=circle end=none color=red
cafe.right -> work.bottom "Friday" sharp end=triangle color=red
```

### A class diagram

The arrowheads say how classes relate.

<picture><source media="(prefers-color-scheme: dark)" srcset="playlist-dark.png"><img src="playlist-light.png" width="520" alt="The classes of a music player: playlists and albums have tracks, and songs and episodes are tracks."></picture>

[`playlist.board`](playlist.board)

```
# The classes of a music player.
box Playlist 0,0 140x104 "Playlist\n────────\nname\nshuffle()" align=left
box Album 200,0 140x104 "Album\n────────\ntitle\nyear" align=left
box Artist 440,11 140x82 "Artist\n────────\nname" align=left
box Track 100,180 140x125 "Track\n────────\ntitle\nlength\nplay()" align=left fill=blue-soft
box Song 0,390 140x82 "Song\n────────\nlyrics" align=left
box Episode 200,390 140x104 "Episode\n────────\nnotes\nspeed" align=left
# An album is made of its tracks. A playlist only lists them.
Playlist.bottom -- Track.top start=diamond-open
Album.bottom -- Track.top start=diamond
Album -> Artist "by"
# A song is a track, and so is an episode.
Song.top -- Track.bottom end=triangle-open
Episode.top -- Track.bottom end=triangle-open
```

### Overlaps

`opacity=` lets the circles show through each other, and their texts stay dark. A line between two points is straight.

<picture><source media="(prefers-color-scheme: dark)" srcset="talents-dark.png"><img src="talents-light.png" width="520" alt="Three overlapping circles, useful, fun and paid, with teaching where all three meet."></picture>

[`talents.board`](talents.board)

```
circle useful 200,0 260x260 "" fill=blue opacity=0.35
circle fun 100,165 260x260 "" fill=green opacity=0.35
circle paid 300,165 260x260 "" fill=orange opacity=0.35
text t1 280,50 100x28 "Useful" size=18 bold align=center
text t2 135,310 100x28 "Fun" size=18 bold align=center
text t3 425,310 100x28 "Paid" size=18 bold align=center
text hobby 215,180 80x24 "Baking" align=center
text job 365,180 80x24 "Taxes" align=center
text games 290,325 80x24 "Poker" align=center
text ideal 280,218 100x24 "Teaching" bold align=center
384,231 <- 610,170
text note 616,140 130x44 "The one\nto look for"
```

### Groups

The furniture moves in groups, and the walls are locked.

<picture><source media="(prefers-color-scheme: dark)" srcset="flat-dark.png"><img src="flat-light.png" width="560" alt="The floor plan of a flat, with its furniture."></picture>

<details>
<summary>The text of <code>flat.board</code>, 24 lines</summary>

```
# A plan of the flat. The walls are locked, so that only the furniture moves.
box living 0,0 360x260 "Living room" valign=top align=left locked width=2
box bedroom 360,0 240x180 "Bedroom" valign=top align=left locked width=2
box bath 360,180 240x80 "Bath" valign=top align=left locked width=2 fill=blue-soft

rounded sofa 24,60 56x150 "Sofa" fill=green-soft
box rug 104,76 110x118 "" fill=orange-soft stroke=orange dotted
ellipse table 119,105 80x60 "Table" fill=card

box desk 250,200 96x44 "Desk" fill=yellow-soft
circle chair 280,158 36x36 "" fill=gray-soft
box shelf 250,16 96x28 "Books" fill=yellow-soft

rounded bed 470,44 114x120 "Bed" fill=purple-soft valign=bottom
rounded pillow1 478,52 46x30 "" fill=card
rounded pillow2 530,52 46x30 "" fill=card

ellipse tub 480,196 104x48 "Tub" fill=card

# What is named together moves together.
group corner: sofa rug table
group office: desk chair
group sleep: bed pillow1 pillow2
group furniture: corner office sleep shelf tub
```

</details>

### A mind map

The whole map is one node, and its text is a Markdown list. Lines join two of its branches to sticky notes.

<picture><source media="(prefers-color-scheme: dark)" srcset="kyoto-dark.png"><img src="kyoto-light.png" width="640" alt="A mind map of a trip to Kyoto, with lines from two of its nodes to sticky notes."></picture>

[`kyoto.board`](kyoto.board)

```
# The whole map is one node, and its text is a Markdown list. Its root is kyoto/0, and kyoto/3 is the night train.
mindmap kyoto 0,120 "- Kyoto in November\n  - Getting there\n    - Flights\n    - Night train from Tokyo\n  - Leaves\n    - Tofuku-ji, early\n    - Eikando, lit up at night\n  - Eat\n    - Tofu hot pot\n    - Nishiki market\n    - Anything with yuzu\n  - Pack\n    - Good shoes\n    - Umbrella"
note tickets 620,-10 150x110 "Sells out a month ahead!" fill=pink
note quiet 620,130 150x110 "Opens at 8:30, before the buses"
kyoto/3.right -> tickets.left color=red
kyoto/5.right -> quiet.left
```

### Handwriting

A pen whose width varies, a highlighter, and a group for each drawing. An editor writes these lines, not a person.

<picture><source media="(prefers-color-scheme: dark)" srcset="balcony-dark.png"><img src="balcony-light.png" width="460" alt="Three pots with tomatoes, basil and mint, the sun, and handwriting that says to water on Sunday, with Sunday highlighted."></picture>

<details>
<summary>The text of <code>balcony.board</code>, 120 lines</summary>

```
# What the balcony should look like by June.
ink title-1 150.77,6.17 24.03x52.67 width=3.2 w=84,99,116,122,129,124,124,112,97,88,69,71,95,102,109,115,134,117,94,78,65,63 d=M8.3,0c-1.5,6.9,-3.2,14.1,-4.5,21.2c-1.4,7.9,-2.5,16.1,-3.8,24.1l.4,-1.8c.4,-1.8,1.6,-14.9,10.4,-17.7c2.4,-.8,4.9,.1,6.7,1.8c6.3,6,-2.1,17.6,-7.9,20.2c-4,1.8,-6.1,-.9,-9.1,-3.7
ink title-2 178.17,30.16 26.03x25.84 width=3.2 w=62,103,151,117,94,68,78,82,94,106,130,112,86,78,77,74 d=M17.6,3c-12.3,-10.2,-22.7,8.6,-14.9,16.6c5.4,5.5,11,-6.2,12.9,-10.2l1,-2.2c.2,3.1,-2,11,1.2,13.1c1,.7,2.2,0,3.4,-.3
ink title-3 208.61,6.51 11.81x49.29 width=3.2 w=86,138,124,125,125,129,117,103,80,74 d=M7.4,0c-2.8,10.7,-5.9,22.5,-6.9,34.4c-.2,2.8,-.7,6.1,-.4,8.7c.4,3.2,3.2,1.3,5.5,.3
ink title-4 222.29,29.85 20.62x26.3 width=3.2 w=61,70,84,98,116,119,122,125,129,119,103,68,67 d=M16.5,4.1c-2,-2.2,-3.7,-4.3,-6.6,-4.1c-3.8,.2,-7.3,3.8,-8.8,7.4c-1.6,3.8,-1.6,9.5,1.1,12.7c4.2,5.1,10.3,-.5,14.1,-3.5
ink title-5 246.58,29.87 21.33x27.21 width=3.2 w=75,85,98,109,120,122,123,125,123,109,75,74,72,71,70,69 d=M12.1,0c-3.1,.9,-6.3,1.6,-8.6,4c-2,2.1,-3.3,5.3,-3.5,8.3c-.2,3.8,1.9,9.7,5.8,10.7c8.7,2.3,14.9,-14.5,9.5,-20.5c-1.4,-1.6,-3.7,-1.8,-5.6,-2.3
ink title-6 273.85,26.58 28.49x28.77 width=3.2 w=85,97,146,108,101,91,85,65,77,79,81,81,103,156,102,73 d=M3.3,.6c-.3,4.4,-2.8,20.5,-3.3,23.2l.6,-1.9c.8,-3,2.2,-9.5,3.8,-12.7c1.8,-3.4,6.5,-10.4,10.8,-9c10.4,3.3,-5.4,26.1,8.3,21.8
ink title-7 305.78,27.24 24.29x47.34 width=3.2 w=85,90,95,100,105,113,107,93,59,80,87,100,112,134,131,122,118,94,72,64,62,60 d=M4.1,0c0,2.4,-.1,4.9,.2,7.3c.3,2.9,1.3,6.4,4.1,8c6,3.3,10.1,-9.4,11,-12.1l.6,-1.7c-.9,7,-5.3,27.7,-8.3,34.9c-1.2,3.1,-6.9,9.2,-9.8,5.5c-1,-1.4,-1.3,-3.3,-1.9,-5
ink title-8 144.75,73.18 209.12x10.52 color=orange width=3 w=68,78,90,96,102,98,100,102,104,100,99,101,96,88,73,69 d=M0,7.4c12.3,-1.1,24.7,-2.5,37.1,-3.7c12.1,-1.2,24.3,-2.1,36.5,-2.2c26.3,-.2,52.4,4.7,78.7,4.4c7.1,0,14.2,-.5,21.2,-1.3c10.9,-1.3,21.6,-3.3,32.5,-4.6
# The highlighter comes first, so that the words are drawn over it.
ink mark-1 305,355.99 142x29.01 highlight color=yellow width=26 d=M0,3c19.5,-1.1,38.9,-2.8,58.4,-3c19.3,-.1,38.4,1.3,57.6,2
# The shelf.
ink rail-1 17.79,298.75 491.9x5.92 color=gray width=2.4 w=69,84,101,100,99,99,100,101,101,101,101,104,100,92,73,69 d=M0,.3c41.6,1.1,83.1,3.4,124.7,3.1c49.2,-.2,98.4,-3.4,147.7,-3.4c29.1,0,58.3,.9,87.5,1.7c15.4,.5,30.9,1,46.3,1.2c27.8,.5,55.4,-1.1,83.2,-2.1
# Tomatoes, tied to a stick.
ink tomato-1 62.54,238.56 74.91x16.89 color=orange width=2.6 w=84,88,92,92,81,97,100,103,99,99,98,109,93,75,71,80,112,99,99,100,104,100,94,76,72 d=M0,2l.9,9.8c5.2,2.8,13.6,1.7,19.4,1.9c9,.4,18,.4,26.9,-.1l23.1,-1.6c1.3,-2.8,1.3,-7.1,1.7,-10.6c-5.8,-1.3,-14.8,-1,-21.4,-1.2c-7.3,-.2,-14.7,-.3,-22,0c-9.6,.4,-19,1.2,-28.6,1.8
ink tomato-2 68.26,252.26 64.48x48.24 color=orange width=2.6 w=84,108,134,122,90,99,98,97,103,88,66,78,75,72,60,57 d=M0,0c3.3,13.9,6.2,27.9,8.8,42.2c5.8,2.9,23.9,2.9,31.4,2.1l10.4,-1.3c2.4,-6,3.6,-13.7,5.1,-20.3l5.3,-22.7
ink tomato-3 98.13,127.1 4.81x113.8 color=gray width=2.2 w=56,70,75,75,75,82,74,72,61,57 d=M2,112c-.8,-14.3,-2.3,-28.3,-1.9,-42.6c.4,-17.2,3.3,-34.6,2.9,-51.8c-.2,-6,-1.3,-11.7,-2,-17.6
ink tomato-4 86.75,138.88 18.42x102.24 color=green width=2.8 w=57,66,72,76,80,79,76,73,78,76,74,64,60 d=M8.2,100c-2.8,-8.2,-10.3,-20.5,-7.6,-29.3c2.6,-9,15,-13.2,15.5,-23c.4,-10.3,-11.3,-17.1,-11.8,-27.1c-.5,-8.2,7.6,-14.4,11.9,-20.6
ink tomato-5 57.15,196.54 32.18x23.18 color=green width=2.2 w=58,67,84,101,111,101,118,122,120,119,118,74,65 d=M29.5,14.1c-2.6,-6.3,-6.8,-15.5,-15.2,-13.9c-4.8,.9,-10.1,3.8,-14.3,5.7c1.2,2.9,3.5,5.4,5.4,7.9c8.1,10.4,15,7.3,24.1,.3
ink tomato-6 102.57,172.63 32.66x24 color=green width=2.2 w=78,130,66,78,94,91,94,97,114,113,112,94,88 d=M0,15.9c17.9,10.6,21,4.3,29.8,-11.6c-3.6,-1.8,-7.8,-2.7,-11.9,-3.7c-4.4,-1.1,-8,-.9,-11.5,2.3c-4,3.6,-5,8.2,-6.4,13
ink tomato-7 63.16,147.76 30.23x23.39 color=green width=2.2 w=57,66,80,97,106,94,115,124,122,122,121,77,67 d=M27.5,16.9c-1.3,-6.8,-3.6,-16.8,-12.2,-16.9c-4.9,-.1,-11,1.8,-15.3,2.8c.6,3,2.3,6,3.8,8.8c5.9,12,13.3,10.2,23.7,5.3
ink tomato-8 102.55,122.93 22.69x21.2 color=green width=2.2 w=74,97,79,76,76,73,81,100,99,103,106,119,117,114,94,90 d=M.2,17.7c10,1.9,16.4,1.4,18.5,-9.6l1.4,-7.9c-3.2,-.5,-6.4,-.1,-10,.4c-3.4,.4,-6.1,1.4,-8,4.3c-2.6,4,-2.1,8.3,-1.9,12.8
ink tomato-9 113,202.6 21.76x22.13 color=red width=2.8 w=79,90,107,117,136,114,101,74,77,74 d=M9.1,0c-2.8,1.7,-6.9,3.3,-8.3,6.4c-3,6.3,3.2,12.3,9,11.9c11.2,-.6,11.4,-17.5,-2.6,-17.9
ink tomato-10 56.84,180.15 18.21x19.1 color=red width=2.8 w=80,90,105,114,132,116,102,79,82,76,74,73,72 d=M7.3,0c-2.3,1.4,-5.2,2.6,-6.5,5.2c-2.6,4.9,1.7,10.1,6.5,10.2c8.2,0,9.5,-9.9,3.5,-13.7c-1.5,-1,-3.4,-1.1,-5.1,-1.4
ink tomato-11 122.07,157.17 15.79x16.98 color=red width=2.8 w=81,91,105,113,131,116,100,79,82,77,75,73,73 d=M6.1,0c-1.9,1.2,-4.1,2.2,-5.3,4.3c-2.5,4.5,1.4,9.3,6,9c6,-.4,7,-7.8,2.7,-11.2c-1.3,-1,-3.2,-1.3,-4.8,-1.8
# Basil.
ink basil-1 216.53,244.55 82.94x16.92 color=orange width=2.6 w=83,88,92,91,80,96,99,105,99,99,98,111,93,75,71,80,113,99,99,100,104,99,94,76,71 d=M0,2l.9,9.8c5,2.6,15.1,1.7,20.9,1.9c10.2,.4,20.6,.4,30.8,-.1l25.7,-1.6c1.3,-2.8,1.3,-7.1,1.7,-10.6c-6.3,-1.3,-16,-1,-23,-1.2c-8.6,-.2,-17.2,-.3,-25.8,0c-10.4,.4,-20.8,1.2,-31.2,1.8
ink basil-2 222.13,258.13 72.74x42.71 color=orange width=2.6 w=84,100,144,119,92,103,101,100,99,98,98,101,92,81,77,76,75,61,57 d=M0,0c2.6,9.1,7.1,27.9,8.9,36.6c6.2,1.7,14.9,2.1,21.7,2.3c5,.2,10,-.1,15,-.6c3,-.2,10.2,-.2,12.5,-1.4c2.5,-1.3,2.8,-7,3.5,-9.7l7.4,-27.2
ink basil-3 255.95,186.96 4.09x60.08 color=green width=2.6 w=57,73,75,75,75,80,75,72,62,59 d=M1,58c-.4,-8,-1.1,-15.8,-1,-24c.1,-7.7,.8,-15.5,1.3,-23.1l.7,-10.9
ink basil-4 215.03,222.09 44.24x27.84 color=green width=2.2 w=59,70,86,104,115,99,120,117,118,109,104,100,95,83,66,62 d=M41.6,14.6c-5.2,-7.3,-12.6,-17,-23,-14c-6.3,1.8,-13.2,6.7,-18.6,9.8c3.5,4.4,12.7,12,17.8,14c2.7,1.1,5.7,1,8.5,.4c6.6,-1.5,10.6,-5.6,15.3,-10.2
ink basil-5 256.79,221.65 44.12x27.7 color=green width=2.2 w=80,98,109,92,81,88,79,91,88,90,91,108,109,110,90,85 d=M0,15.1c6.6,5.7,15.3,13.2,24.8,8.9c6.3,-2.9,12,-9.8,16.9,-14.6c-4,-3,-9.1,-4.9,-13.7,-7c-5.3,-2.5,-9.9,-3.5,-15.4,-.8c-6.1,3.1,-9.1,8,-12.6,13.5
ink basil-6 221.08,196.21 37.33x25.63 color=green width=2.2 w=57,66,80,97,106,93,116,124,121,121,120,114,96,85,71,67 d=M34.6,18.4c-2.6,-7.8,-6.4,-18.2,-16.1,-18.4c-5.3,-.1,-14.1,2.3,-18.5,3.3c1.2,3.4,3.7,6.5,5.6,9.5c4.1,6.2,8,10.2,15.7,10.1c4.9,-.1,8.8,-2.3,13.3,-4.5
ink basil-7 256.72,194.4 37.35x26.15 color=green width=2.2 w=76,112,80,79,79,75,79,104,93,100,105,116,114,111,93,87 d=M0,19.3c16.2,6.9,21.5,6.5,30.4,-8.7l4.4,-7.9c-5.1,-1.8,-12.3,-2.7,-18,-2.7c-3.9,0,-7.1,1.6,-9.9,4.4c-4.3,4.3,-5.4,9.3,-6.9,14.9
ink basil-8 237.9,167.76 23.42x27.65 color=green width=2.2 w=57,66,72,84,92,79,107,125,124,124,125,124,106,93,78,75 d=M19.7,24.9c1.2,-6.5,2.4,-15.3,-4,-19.6c-3.9,-2.7,-11.7,-4.2,-15.5,-5.3c-.5,2.8,0,6.1,.3,9.4c.5,5.8,1.8,10.1,7,13c3.7,2.2,7.8,2.2,12.2,2.5
ink basil-9 256.63,167.08 24.73x28.31 color=green width=2.2 w=71,82,88,81,76,64,83,113,104,110,114,123,120,115,95,89 d=M1,25.6c6.3,-.3,13.7,-.7,17.9,-6.3c2.8,-3.9,2.8,-15.1,3.1,-19.3c-4.2,.4,-9.6,2.1,-14.1,4.1c-3.3,1.4,-5.5,3.8,-6.8,7.2c-1.9,4.9,-1,9.3,-.1,14.3
# Mint. It takes over, so it gets a pot of its own.
ink mint-1 372.54,248.54 78.91x16.91 color=orange width=2.6 w=84,88,92,92,80,96,99,104,99,99,98,110,93,75,71,80,112,99,99,100,104,99,92,76,72 d=M0,2l.9,9.8c5.3,2.8,13.9,1.7,19.9,1.9c9.5,.4,19.1,.4,28.7,-.1l24.8,-1.6c1.3,-2.8,1.3,-7.1,1.7,-10.6c-6,-1.3,-15.1,-1,-21.8,-1.2c-8.3,-.3,-16.8,-.3,-25,.1c-9.8,.4,-19.5,1.1,-29.2,1.7
ink mint-2 378.17,262.17 68.67x38.34 color=orange width=2.6 w=84,99,141,119,91,99,98,97,102,91,82,77,77,75,61,58 d=M0,0c2.6,7.7,7.3,25.3,8.9,32.6c6.8,1.8,25.7,2.6,34.3,1.7c3,-.3,8.3,-.1,10.9,-1.4c2.3,-1.2,2.6,-5.9,3.3,-8.4c2.4,-8.2,5,-16.3,7.6,-24.5
ink mint-3 360.69,204.48 44.62x46.84 color=green width=2.4 w=57,70,75,77,78,77,96,109,87,80 d=M42,44.2c-2,-7.7,-3.2,-15.5,-5.9,-23.1c-2.6,-7.4,-11.1,-20.4,-19.6,-21.1c-6.1,-.4,-11.2,4,-16.5,6.2
ink mint-4 405.05,185.05 8.39x65.9 color=green width=2.4 w=57,76,75,75,76,79,75,73,62,59 d=M6,64c.1,-11.3,1,-22.6,.1,-34.1c-.4,-6.3,-1.7,-12.5,-3.3,-18.6l-2.8,-11.3
ink mint-5 418.69,200.66 50.62x50.62 color=green width=2.4 w=57,77,77,80,82,83,97,104,109,106,102,86,81 d=M0,48c4.2,-13.4,6.6,-26.8,15.6,-38.2c3.3,-4.2,8.2,-9.7,13.8,-9.8c2.8,0,5.3,1.3,7.7,2.8c3.7,2.4,7.1,5,10.9,7.2
ink mint-6 381.28,222.47 17.9x11 color=green width=2 w=66,102,114,120,111,110,98,80,67,66 d=M15.5,2.3c-6.7,-4.1,-9.9,-2.6,-15.5,3.5c2,1.6,5,2.8,7.5,2.8c3.7,-.1,4.7,-2.7,8,-6.3
ink mint-7 388.98,198.42 11.92x18.82 color=green width=2 w=67,90,53,88,104,109,114,126,94,92 d=M1.7,16.3c10.6,-4.9,7.6,-11.1,6.2,-16.3c-1.7,.6,-3.2,1.5,-5.1,3c-4.6,3.8,-2.5,8.4,-1.1,13.3
ink mint-8 367.94,189.04 12.48x18.3 color=green width=2 w=59,83,67,103,115,120,122,130,86,84 d=M8.7,15.7c4,-11.3,-3.4,-13.5,-7.4,-15.7c-.6,1.4,-.9,2.7,-1.2,4.6c-.9,7,3.1,8.2,8.6,11.1
ink mint-9 348.04,208.87 17.2x12.71 color=green width=2 w=70,85,103,113,120,125,120,105,103,92,77,63,63 d=M14.7,.8c-3.4,-.9,-7.5,-1.7,-10.5,1.1c-1.9,1.8,-3.1,5,-4.2,7.3c2.4,.9,5.8,1.4,8.5,.5c3.6,-1.3,4.6,-5.3,6.2,-8.9
ink mint-10 410.86,222.5 15.78x11.37 color=green width=2 w=78,106,78,78,90,94,100,114,94,93 d=M0,8.3c7.5,2.2,10,-.3,13.5,-7.1c-1.5,-.9,-3.4,-1.3,-5.5,-1.2c-5.1,.2,-5.8,4.1,-8,8.3
ink mint-11 397.22,209.42 16.3x12.13 color=green width=2 w=59,69,81,90,96,98,113,150,79,76 d=M13.3,9.1c-.7,-3.5,-1.9,-7.2,-5.7,-8.5c-2.5,-.8,-5.3,-.6,-7.6,-.5c.6,8.9,5.7,9.2,13.3,9
ink mint-12 408.83,192.93 16.04x12.62 color=green width=2 w=76,103,61,81,93,97,103,117,95,93 d=M0,9.9c9,1.6,11,-2.1,13.7,-9.3c-1.8,-.6,-3.8,-.8,-6.1,-.4c-5.6,.8,-6,5.2,-7.6,9.7
ink mint-13 394.42,181.53 15.09x12 color=green width=2 w=59,87,77,110,150,87,80,76,79,78 d=M12.1,9c-1.4,-8.1,-5.3,-8.8,-12,-9c-.8,7,4.2,8.6,7.4,8.8l4.6,.2
ink mint-14 401.05,168.34 11.83x19.96 color=green width=2 w=64,86,54,92,108,114,118,128,93,91 d=M3.6,17.4c9.4,-7.3,4.7,-13,2.4,-17.4c-1.6,1,-2.9,2.2,-4.4,4.1c-3.6,4.8,-.5,8.8,2,13.3
ink mint-15 426.95,219.84 17.2x10.32 color=green width=2 w=86,100,105,99,94,90,82,81,94,96,97,86,86 d=M0,3.1c1.8,2.3,3.6,4.8,7.1,5.1c2.8,.2,5.6,-1.5,8,-2.7c-1.1,-2.7,-4.1,-5.4,-7.1,-5.5c-2,-.1,-5.9,2.1,-8,3.1
ink mint-16 428.27,194.17 11.65x19.1 color=green width=2 w=60,84,60,98,112,117,120,130,90,87 d=M6.4,16.5c6.2,-9.6,0,-13.4,-3.5,-16.5c-.9,1.2,-1.6,2.4,-2.3,4.4c-2.1,6.2,1.6,8.3,5.8,12.1
ink mint-17 445.89,186.45 12.13x17.8 color=green width=2 w=69,93,53,86,102,106,112,125,95,93 d=M.9,15.3c10.9,-3.5,8.8,-9.7,8.1,-15.3c-1.9,.4,-3.4,1.1,-5.5,2.4c-4.9,3.1,-3.5,7.9,-2.6,12.9
ink mint-18 464.87,209.86 15.56x12.27 color=green width=2 w=89,106,113,108,104,103,88,74,87,88,88,79,79 d=M0,0c.6,3.6,1.3,7.5,5.5,9.1c2.6,1,5.4,.8,7.8,.9c-.1,-3.3,-1.4,-7.8,-4.7,-9.1c-2.7,-1.1,-5.7,-.9,-8.6,-.9
# What is in them.
ink names-1 54.1,314.88 6.83x21.74 width=2 w=93,100,108,113,125,132,117,106,95,89 d=M2.2,0l-.5,2.5c-.5,2.7,-2.4,12.6,-1.4,15.2c.7,2,2.2,1.3,3.9,1.2
ink names-2 52.19,321.77 9.22x2.92 width=2 w=83,91,83,81 d=M0,1.1c2.7,-.2,4.6,-.6,7.4,-1.1
ink names-3 63.27,323.18 10.63x13.95 width=2 w=83,103,141,111,94,81,73,67,68,67 d=M5.2,.1c-2.5,1.5,-8.2,7.5,-3.3,10.6c2.7,1.8,6.5,-2.5,5.8,-5.3c-.5,-2.1,-2.1,-3.7,-3.4,-5.4
ink names-4 77.1,323.5 17.22x12.52 width=2 w=86,96,119,101,52,111,121,125,123,109,101,91,85,68,83,104,126,108,83 d=M1.3,0l-1.3,9.7c1.5,-3.8,5.2,-11.4,5.9,-5.3c.3,2.2,0,3.1,0,4.5l.7,-1.3c.8,-2,2.3,-6.9,4.6,-6.5c2.5,.6,-.7,6.5,3.5,8.9
ink names-5 97.02,323.41 15.03x13.99 width=2 w=66,101,143,119,105,67,86,94,106,116,106,92,84 d=M10.3,.7c-5.2,-2.4,-12.7,1.7,-9.5,8.9c1.8,4.2,6.1,-1.3,7.4,-3.4l.9,-1.4c.1,3.6,-.1,3.6,3.1,5.8
ink names-6 116.04,313.53 6.23x22.51 width=2 w=92,131,137,111,101,95,89 d=M2.6,0c-1,4.7,-3.8,14.2,-2,19.7c1.1,.1,1.7,.1,2.9,-.1
ink names-7 114.89,320.86 8.98x2.28 width=2 w=85,89,85,83 d=M0,.5l7.2,-.5
ink names-8 125.21,321.87 11.26x14.76 width=2 w=82,99,142,112,90,72,70 d=M6,.3c-2.6,1.4,-9.3,7.8,-4,11.1c3.7,2.5,10.7,-4.4,2.9,-11.4
ink names-9 140.57,323.69 10.92x12.59 width=2 w=71,92,68,89,115,131,118,105,78,74 d=M0,5c4.9,-1,9.7,-3,7,-4.6c-3.5,-2,-6.5,3.7,-5.8,7.3c.8,3.9,4.5,1.8,7.1,.6
ink names-10 153.99,323.61 10.62x12.35 width=2 w=68,85,105,115,120,136,92,86,85,82 d=M7.9,.5c-1.2,-.5,-4,-1.3,-4.3,1.3c-.1,1.2,5.9,8.1,-.8,7.8c-.9,0,-1.9,-.4,-2.8,-.6
ink names-11 235.72,310.78 12.59x27.06 width=2 w=86,105,153,108,52,93,115,127,123,108,89,76,69 d=M3.8,0c-1,4.7,-3.3,19.6,-3.8,23.3c1.6,-5.3,3.7,-13,8.2,-8.8c2.4,2.3,1.2,6.5,-.8,8.3c-2.5,2.3,-4.1,.9,-6.9,-.9
ink names-12 251.71,324.23 12.85x12.63 width=2 w=65,94,128,121,114,73,86,93,106,116,108,95,87 d=M8.5,.8c-3.2,-1.9,-9.3,-.4,-8.4,5.6c.8,5.8,5.2,1.4,6.1,-.4l.9,-1.7c1.1,2.9,.6,3.2,3.2,5.8
ink names-13 266.51,323.95 10.88x12.5 width=2 w=72,85,108,115,119,120,121,124,88,80 d=M8.4,.6c-1.4,-.4,-4.9,-1.6,-4.9,1.3c.1,1.3,2,2.6,2.5,3.8c2.3,5.6,-3.4,4.5,-6,3.6
ink names-14 280.87,323.67 4.6x13.2 width=2 w=99,122,125,119,106,105,96 d=M1.1,0c-.6,2.9,-1.1,5.7,-1.1,9.4c.8,.7,.9,.7,2.1,1.3
ink names-15 283.6,318.75 1.69x1.59 width=1.59 d=M0,0l.1,0
ink names-16 288.78,310.37 5.65x25.98 width=2 w=91,128,142,110,99,94,88 d=M2.8,0c-.7,4.7,-3.6,17.8,-2.6,23.1c.9,.1,1.5,0,2.5,-.1
ink names-17 391.83,322.59 18.98x14.08 width=2 w=85,96,120,102,66,77,106,128,129,108,100,90,84,68,79,100,126,104,89,85,83,81 d=M2.2,0l-2.2,11.4c.9,-2.6,1.7,-8.8,5.6,-9.4c2.9,-.4,1.6,6.3,1.4,8.3l.5,-1.6c.8,-2.2,2.4,-7.5,4.6,-7.7c2.6,-.3,.8,7.5,2.3,10.2l2,.3
ink names-18 413.61,322.8 4.61x13.9 width=2 w=99,122,125,119,106,105,96 d=M1.2,0c-.7,3.2,-1.3,6.2,-1.2,10.2c.8,.7,.9,.7,2.1,1.2
ink names-19 416.03,317.31 2.2x1.9 width=1.7 d=M0,0l.5,.2
ink names-20 421.15,321.48 14.28x14.48 width=2 w=88,105,134,108,62,80,107,129,115,95,90,88,86 d=M1.4,0l-1.4,11.5c1,-2.5,2.7,-10.8,7.2,-9.8c3.5,.8,1.2,6.9,2.4,9.7l2,.4
ink names-21 440.21,314.99 5.93x21.72 width=2 w=93,128,141,110,97,94,86 d=M1.9,0c-.7,4.3,-2.9,14.1,-1.4,18.9c1,-.1,1.4,-.3,2.6,-.8
ink names-22 438.56,321.87 8.58x2.48 width=2 w=85,89,84,82 d=M0,.7l6.8,-.7
# It is there until two.
ink sun-1 411.78,49 52.32x51.6 color=orange width=3.2 w=75,86,103,118,125,125,124,123,109,101,85,77,78,78,69,66 d=M24.2,1c-9,3.3,-16.7,4,-21.3,13.3c-2,4.1,-3.4,9.2,-2.7,13.8c1.6,11.5,13,19.7,24,19.5c19.8,-.5,31.1,-19.8,19.4,-36.7c-4.7,-6.8,-14.2,-8.1,-21.4,-10.9
ink sun-2 470.92,74.06 17.01x4.26 color=orange width=3 w=88,107,90,82 d=M0,0c5.1,1.5,8.6,1.2,13.8,.3
ink sun-3 460.83,94.8 15.13x13.73 color=orange width=3 w=96,131,108,93 d=M0,0c2.9,4.3,6.5,7.2,11.2,9.8
ink sun-4 431.77,108.49 5x13.98 color=orange width=3 w=102,126,110,104 d=M1.2,0c-1.6,3.8,-1.3,5.9,-.9,10.2
ink sun-5 407.18,98.52 11.64x13.14 color=orange width=3 w=94,128,113,102 d=M7.8,0c-4.4,2.9,-5.3,4.5,-7.8,9.3
ink sun-6 391.34,71.45 15.82x4.25 color=orange width=3 w=78,104,97,88 d=M12.7,1.1c-5.1,-1.6,-7.2,-1.3,-12.7,-.3
ink sun-7 401.61,44.4 12.88x11.18 color=orange width=3 w=68,86,82,76 d=M10.3,8.6c-3,-4.2,-5.8,-6.1,-10.3,-8.6
ink sun-8 437.18,27.43 3.32x14.27 color=orange width=3 w=65,79,71,66 d=M0,11.9c1.4,-4.3,1.1,-7.5,.1,-11.9
ink sun-9 459.81,42.04 10.81x10.91 color=orange width=3 w=74,87,75,69 d=M0,8.3c3.9,-2.2,5.9,-4.5,8.2,-8.3
ink sun-10 411.99,131.21 6.42x21.32 width=2 w=93,132,136,110,99,95,88 d=M2,0c-.7,4.5,-3.2,13.5,-1.3,18.6c1.1,0,1.8,-.2,3,-.5
ink sun-11 410.2,138.26 8.48x2.38 width=2 w=84,89,84,83 d=M0,.6l6.7,-.6
ink sun-12 421.04,140.2 4.5x12.5 width=2 w=102,125,130,98 d=M.8,0c-.5,4,-2,7.5,1.1,9.9
ink sun-13 423.05,135.55 2.29x1.59 width=1.59 d=M0,0l.7,0
ink sun-14 428.74,126.78 5.3x25.42 width=2 w=91,128,141,111,102,96,90 d=M2.3,0c-.7,4.8,-3.1,16.9,-2,22.3c.7,.3,1.2,.3,2.2,.3
ink sun-15 436.71,126.88 6.07x25.44 width=2 w=91,131,137,111,102,97,91 d=M3.3,0c-.9,4.7,-4,16.5,-3.2,22.2c1,.4,1.6,.4,2.7,.5
ink sun-16 453.15,128.48 12.56x24.55 width=2 w=59,78,115,121,126,127,118,93,84,79 d=M2,4.5c2.5,-5,8.4,-6.7,8,-.6c-.2,4.5,-7.7,14.1,-10,17.1c3.1,.1,6.1,.1,10,1
# The one thing to remember.
ink todo-1 173.1,363.51 17.58x14.88 width=2.2 w=87,102,131,105,90,65,82,89,102,112,121,127,109,71,64,61 d=M0,.4c.2,3.4,.2,8.6,1.6,11.6c1.3,-.9,3.4,-4.5,4.2,-6.6l.6,-1.5c1.1,2.6,1.3,5.4,2.6,7.6c2.6,-1.4,4.4,-7.2,5.7,-11.5
ink todo-2 192.76,363.47 16.73x15.45 width=2.2 w=65,96,137,122,110,46,113,112,95,83 d=M12.1,1.2c-5.7,-3.2,-14.1,.2,-11.7,8.5c2.2,7.2,7.3,-1.7,9.9,-4.8c.7,4.2,-.5,4.7,3.4,6.9
ink todo-3 213.25,354.71 7x22.91 width=2.2 w=93,101,109,114,125,131,117,107,95,89 d=M2.2,0l-.4,3c-.3,2.7,-2.5,13.4,-1.6,15.7c.8,2,2.3,1.2,3.9,1
ink todo-4 211.9,362.27 9.32x2.72 width=2.2 w=83,92,85,83 d=M0,.7l7.3,-.7
ink todo-5 223.04,363.8 12.25x15.6 width=2.2 w=72,93,63,91,123,134,117,101,78,73 d=M0,6c7.8,-.6,11.1,-4.5,7.6,-5.8c-4,-1.5,-8.4,6.8,-6.4,10.6c1.9,3.5,5.4,1.3,8.1,-.3
ink todo-6 237.52,362.63 12.88x15.18 width=2.2 w=90,115,140,108,69,84,80,79,77,76 d=M2.3,0l-2.3,12.1c1.2,-2.8,1.4,-6.5,4.8,-9c1.4,-1,3.3,-1.2,5,-1.7
ink todo-7 262.88,362.94 12.04x16.2 width=2.2 w=80,89,99,107,120,133,111,85,78,72,70,69,68 d=M6.9,0c-1.5,.6,-2.9,1.2,-4.1,2.4c-2.1,2.1,-4.7,8.6,-.8,10.5c4.4,2.1,8.4,-5.2,6.7,-9.2c-.7,-1.5,-2.3,-2.6,-3.5,-3.7
ink todo-8 278.97,363.47 15.24x15.24 width=2.2 w=87,104,138,107,55,88,116,128,112,101,91,91,84 d=M1.1,0l-1.1,12c1.2,-3.4,4.5,-14.5,8.7,-9.5c1.8,2.1,.7,6.4,1.1,8.8c1.1,.6,1.1,.6,2.4,.9
ink todo-9 307.23,351.18 17.65x27.89 width=2.2 w=61,81,118,121,123,120,123,125,125,108,92,76,69 d=M14.9,2.7c-3,-3.5,-10.4,-4.5,-10.4,2.4c0,4.2,6,6.5,7.3,10.5c1.2,3.9,-1,7.7,-4.3,9c-3.3,1.4,-4.8,-.2,-7.5,-2.5
ink todo-10 327.68,363.7 13.05x14.34 width=2.2 w=88,95,103,109,129,98,83,78,69,92,98,105,111,129,109,87 d=M.4,0l-.4,4.4c-.2,5.8,2.1,10.2,6.1,4c1.1,-1.7,2.2,-5.1,2.5,-6.3l.1,-.4c-.2,4.1,-1.5,7.5,1.5,9.8
ink todo-11 342.68,363.33 15.09x15.49 width=2.2 w=88,104,134,106,60,82,109,136,116,87 d=M1.6,0l-1.6,11.9c1,-2.8,2.7,-11.9,7.6,-10.3c4.8,1.5,-1.6,7.1,4.5,10.9
ink todo-12 360.34,349.86 16.88x29.09 width=2.2 w=65,105,139,103,73,77,76,76,68,78,83,95,103,145,97,87 d=M9.8,15.5c-9.7,-4.9,-12.5,9.8,-7,9.8c4.9,-.1,7.7,-8.6,8.9,-12.8c.6,-2.1,1.6,-9.3,1.8,-11l.2,-1.5c-1.7,7.8,-6,19,-2.1,25.9
ink todo-13 377.32,363.29 15.29x14.87 width=2.2 w=67,99,144,120,104,65,87,94,106,116,109,92,85 d=M10.7,.7c-6.1,-2.7,-13.3,2.8,-9.8,9.5c2.2,4.1,5.6,-1.5,6.9,-3.7l.9,-1.5c.7,3.2,.8,4.4,3.4,6.7
ink todo-14 392.15,362.42 16.26x27.71 width=2.2 w=87,90,95,98,121,63,83,89,102,112,130,130,122,114,82,68 d=M4.3,0c-.1,1.1,-.3,2.2,-.2,3.3c1.1,9.9,7,1.7,8.4,-.6l.9,-1.5c-.7,5.7,-3.2,14.2,-5.8,19.5c-2.4,4.9,-4.8,5.5,-7.6,1.6
ink todo-15 412.86,349.91 7.55x22.95 width=2.2 w=94,125,134,122,117,105,100 d=M4.6,0l-3.4,15.3l-1.2,4.7
ink todo-16 412.43,377.07 2.08x2.08 width=1.98 d=M0,0l.1,.1
ink todo-17 88.67,344.67 72.66x32.6 color=blue width=2.4 w=72,85,98,102,111,94,81,77,62,59 d=M70,26l-17.9,2.4c-15.2,2.2,-34.5,4.1,-45.2,-9.7c-4,-5.3,-4.8,-12.5,-6.9,-18.7
ink todo-18 80.46,344.19 20.07x13.37 color=blue width=2.4 w=63,79,70,92,128,104,92 d=M0,10.3l7.5,-10.3c4.1,1.7,6.1,4.9,9.5,8.3
# Each drawing moves as one.
group title: title-1 title-2 title-3 title-4 title-5 title-6 title-7 title-8
group tomato: tomato-1 tomato-2 tomato-3 tomato-4 tomato-5 tomato-6 tomato-7 tomato-8 tomato-9 tomato-10 tomato-11
group basil: basil-1 basil-2 basil-3 basil-4 basil-5 basil-6 basil-7 basil-8 basil-9
group mint: mint-1 mint-2 mint-3 mint-4 mint-5 mint-6 mint-7 mint-8 mint-9 mint-10 mint-11 mint-12 mint-13 mint-14 mint-15 mint-16 mint-17 mint-18
group sun: sun-1 sun-2 sun-3 sun-4 sun-5 sun-6 sun-7 sun-8 sun-9 sun-10 sun-11 sun-12 sun-13 sun-14 sun-15 sun-16
group todo: todo-1 todo-2 todo-3 todo-4 todo-5 todo-6 todo-7 todo-8 todo-9 todo-10 todo-11 todo-12 todo-13 todo-14 todo-15 todo-16 todo-17 todo-18
```

</details>
