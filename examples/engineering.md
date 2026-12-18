# Engineering and planning

<!-- Written by make-readme.mjs from the .board files. Change those, and run it again. -->

[All the families](README.md)

## Network

Plain lines, with no arrowheads.

<picture><source media="(prefers-color-scheme: dark)" srcset="office-dark.png"><img src="office-light.png" width="420" alt="An office network: the internet, a firewall, a router, two switches and what hangs on them."></picture>

[`office.board`](office.board)

```
cloud net "Internet"
hexagon wall "Firewall"
rect router "Router"
rect sw1 "Switch\nFloor 1"
rect sw2 "Switch\nFloor 2"
rect pc "Desks 1–8"
rect printer "Printer"
cylinder nas "File server"
rect wifi "Wi-Fi"
net -- wall
wall -- router
router -- sw1 "1 Gb"
router -- sw2 "1 Gb"
sw1 -- pc
sw1 -- printer
sw2 -- nas
sw2 -- wifi
```

## Data flow diagram

`data-store` is a line above and a line below, and an ellipse is a process.

<picture><source media="(prefers-color-scheme: dark)" srcset="shopping-dark.png"><img src="shopping-light.png" width="300" alt="An order goes from a shopper through three processes, with two stores and a bank."></picture>

[`shopping.board`](shopping.board)

```
rect shopper "Shopper"
ellipse take "1\nTake the order"
data-store orders "Orders"
ellipse pack "2\nPack it"
ellipse bill "3\nCharge the card"
data-store stock "Stock"
rect bank "Bank"
shopper -> take "order"
take -> orders "new order"
take -> bill "amount"
orders -> pack "what to pack"
pack -> stock "taken items"
bill -> bank "charge"
```

## Control loop

The way back runs under the row, so each part has a place.

<picture><source media="(prefers-color-scheme: dark)" srcset="thermostat-dark.png"><img src="thermostat-light.png" width="640" alt="A thermostat, a heater and a room, with a thermometer that leads back."></picture>

[`thermostat.board`](thermostat.board)

```
text want 0,50 100x40 "Set to 21 °C" align=center
circle sum 140,50 40x40 "Σ"
rect ctl 230,40 110x60 "Thermostat"
rect heat 390,40 110x60 "Heater"
ellipse room 550,35 110x70 "Room"
rect sensor 390,150 110x50 "Thermometer"
want -> sum
sum -> ctl "error"
ctl -> heat
heat -> room
room.bottom -> sensor.right
sensor.left -> sum.bottom
text minus 125,96 20x24 "−" align=center
```

## Fault tree

Hexagons with AND and OR. The gates have no shapes of their own.

<picture><source media="(prefers-color-scheme: dark)" srcset="no-light-dark.png"><img src="no-light-light.png" width="460" alt="Why there is no light in a room: the bulb is dead, or the power cut and the battery is flat."></picture>

[`no-light.board`](no-light.board)

```
rect top "No light in the room" fill=red-soft
hexagon or1 "OR"
rect bulb "The bulb is dead"
rect power "No power"
hexagon or2 "OR"
hexagon and1 "AND"
ellipse worn "Worn out"
ellipse knock "Broken"
ellipse grid "Power cut"
ellipse spare "Battery flat"
top -- or1
or1 -- bulb
or1 -- power
bulb -- or2
or2 -- worn
or2 -- knock
power -- and1
and1 -- grid
and1 -- spare
```

## Fishbone

Slanted lines between points, and a place for each text.

<picture><source media="(prefers-color-scheme: dark)" srcset="late-dark.png"><img src="late-light.png" width="640" alt="Causes of late deliveries in six groups along a spine."></picture>

<details>
<summary>The text of <code>late.board</code>, 26 lines</summary>

```
rect c1 40,20 130x56 "Carriers" bold
rect c2 200,20 130x56 "Warehouse" bold
rect c3 360,20 130x56 "Address data" bold
rect c4 40,324 130x56 "Weather" bold
rect c5 200,324 130x56 "Planning" bold
rect c6 360,324 130x56 "Vehicles" bold
rect head 520,165 140x70 "Late\ndeliveries" bold fill=yellow-soft
40,200 -> 520,200 width=3
105,76 -- 165,200
265,76 -- 325,200
425,76 -- 485,200
105,324 -- 165,200
265,324 -- 325,200
425,324 -- 485,200
text a1 128,96 150x21 "Strikes at hubs"
text a2 150,140 150x21 "Missed pickups"
text b1 288,96 150x21 "Picking errors"
text b2 310,140 150x21 "Short staffing"
text c1a 448,96 150x21 "Wrong addresses"
text c2a 470,140 150x21 "Missing phone no."
text d1 130,280 150x21 "Storm closures"
text d2 152,236 150x21 "Flooded roads"
text e1 290,280 150x21 "Late cutoff times"
text e2 312,236 150x21 "No buffer time"
text f1 450,280 150x21 "Van breakdowns"
text f2 472,236 150x21 "Fuel shortages"
```

</details>

## Critical path

The longest way through is red and thick.

<picture><source media="(prefers-color-scheme: dark)" srcset="shed-dark.png"><img src="shed-light.png" width="480" alt="Building a shed: plan, permit, base and build are on the critical path, and ordering wood isn't."></picture>

[`shed.board`](shed.board)

```
layout right
rect a "Plan\n5 days"
rect b "Permit\n15 days"
rect c "Order wood\n10 days"
rect d "Base\n4 days"
rect e "Build\n6 days"
a -> b color=red width=3
a -> c
b -> d color=red width=3
d -> e color=red width=3
c -> e
```

## Gantt chart

Bars on a scale of weeks, each with a place: nothing here knows about dates.

<picture><source media="(prefers-color-scheme: dark)" srcset="plan-dark.png"><img src="plan-light.png" width="640" alt="A plan of eight weeks from research to launch."></picture>

<details>
<summary>The text of <code>plan.board</code>, 30 lines</summary>

```
170,44 -- 170,330 dotted color=gray
230,44 -- 230,330 dotted color=gray
290,44 -- 290,330 dotted color=gray
350,44 -- 350,330 dotted color=gray
410,44 -- 410,330 dotted color=gray
470,44 -- 470,330 dotted color=gray
530,44 -- 530,330 dotted color=gray
590,44 -- 590,330 dotted color=gray
650,44 -- 650,330 dotted color=gray
rect w1 170,20 60x21 "W1" stroke=none fill=none bold
rect w2 230,20 60x21 "W2" stroke=none fill=none bold
rect w3 290,20 60x21 "W3" stroke=none fill=none bold
rect w4 350,20 60x21 "W4" stroke=none fill=none bold
rect w5 410,20 60x21 "W5" stroke=none fill=none bold
rect w6 470,20 60x21 "W6" stroke=none fill=none bold
rect w7 530,20 60x21 "W7" stroke=none fill=none bold
rect w8 590,20 60x21 "W8" stroke=none fill=none bold
text l1 20,60 140x21 "Research" align=left
text l2 20,104 140x21 "Design" align=left
text l3 20,148 140x21 "Build" align=left
text l4 20,192 140x21 "Documentation" align=left
text l5 20,236 140x21 "Testing" align=left
text l6 20,280 140x21 "Launch" align=left bold
round-rect research 170,56 120x28 "Research" fill=yellow-soft
round-rect design 230,100 180x28 "Design" fill=yellow-soft
round-rect build 350,144 240x28 "Build" fill=yellow-soft
round-rect docs 410,188 120x28 "Docs"
round-rect testing 530,232 120x28 "Testing" fill=yellow-soft
rect golive 560,279 70x21 "Go live" stroke=none fill=none
diamond launch 636,276 28x28 " " fill=yellow-soft
```

</details>

## Roadmap

A `grid` of four columns.

<picture><source media="(prefers-color-scheme: dark)" srcset="roadmap-dark.png"><img src="roadmap-light.png" width="480" alt="Now, next and later for an app, its sync and its website."></picture>

[`roadmap.board`](roadmap.board)

```
grid r 4: . now next later app a1 a2 a3 sync s1 s2 s3 site w1 w2 w3
rect now "Now" fill=gray-soft
rect next "Next" fill=gray-soft
rect later "Later" fill=gray-soft
text app "App" bold
text sync "Sync" bold
text site "Website" bold
round-rect a1 "Write offline" fill=yellow-soft
round-rect a2 "Widgets"
round-rect a3 "Watch"
round-rect s1 "Twice as fast" fill=yellow-soft
round-rect s2 "Past versions"
round-rect s3 "Your own server"
round-rect w1 "New front page" fill=yellow-soft
round-rect w2 "Gallery"
round-rect w3 "Five languages"
```

## Floor plan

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

## Labelled drawing

Shapes, lines between points, and a label for each part.

<picture><source media="(prefers-color-scheme: dark)" srcset="bicycle-dark.png"><img src="bicycle-light.png" width="480" alt="A bicycle with its saddle, frame, handlebars, pedals and wheels named."></picture>

<details>
<summary>The text of <code>bicycle.board</code>, 27 lines</summary>

```
circle rw 75,225 150x150 " " width=3
circle fw 385,225 150x150 " " width=3
150,300 -- 280,300 width=3 straight
150,300 -- 255,195 width=3 straight
255,195 -- 280,300 width=3 straight
255,195 -- 410,200 width=3 straight
280,300 -- 420,225 width=3 straight
410,200 -- 460,300 width=3 straight
255,164 -- 255,195 width=3 straight
410,200 -- 405,172 width=3 straight
392,170 -- 428,170 width=4 straight
round-rect saddle 222,148 70x16 " " fill=gray
circle crank 266,286 28x28 " " width=2
circle hub1 144,294 12x12 " " fill=gray
circle hub2 454,294 12x12 " " fill=gray
rect lsad 80,120 80x21 "Saddle" stroke=none fill=none
rect lbar 450,125 100x21 "Handlebars" stroke=none fill=none
rect lfra 302,60 60x21 "Frame" stroke=none fill=none
rect lrw 100,405 100x21 "Rear wheel" stroke=none fill=none
rect lped 245,405 70x21 "Pedals" stroke=none fill=none
rect lfw 410,405 100x21 "Front wheel" stroke=none fill=none
lsad.right -> 222,155 dotted color=gray straight
lbar.left -> 428,170 dotted color=gray straight
lfra.bottom -> 332,197 dotted color=gray straight
lrw.top -> 150,375 dotted color=gray straight
lped.top -> 280,314 dotted color=gray straight
lfw.top -> 460,375 dotted color=gray straight
```

</details>
