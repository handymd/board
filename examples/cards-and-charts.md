# Comparisons, cards and charts

<!-- Written by make-readme.mjs from the .board files. Change those, and run it again. -->

[All the families](README.md)

## Comparison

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

## Kanban

A `row` of `column`s.

<picture><source media="(prefers-color-scheme: dark)" srcset="kanban-dark.png"><img src="kanban-light.png" width="620" alt="Nine cards in four columns: to do, doing, to check and done."></picture>

[`kanban.board`](kanban.board)

```
row board: todo doing check done
column todo: h1 a1 a2 a3
column doing: h2 b1 b2
column check: h3 c1 c2
column done: h4 d1 d2
text h1 "To do" bold
text h2 "Doing" bold
text h3 "To check" bold
text h4 "Done" bold
round-rect a1 "Fix the login" fill=red-soft
round-rect a2 "Release notes"
round-rect a3 "Price page"
round-rect b1 "Move invoices"
round-rect b2 "Export CSV"
round-rect c1 "Dark colors"
round-rect c2 "Search order"
round-rect d1 "Upgrade Go"
round-rect d2 "Cache invoices"
```

## Retrospective

Columns of sticky notes.

<picture><source media="(prefers-color-scheme: dark)" srcset="retro-dark.png"><img src="retro-light.png" width="600" alt="What went well, what went badly and what to try next."></picture>

[`retro.board`](retro.board)

```
row wall: good bad try
column good: g0 g1 g2 g3
column bad: b0 b1 b2 b3
column try: t0 t1 t2 t3
rect g0 "Went well" fill=green-soft
rect b0 "Went badly" fill=red-soft
rect t0 "Try next" fill=yellow-soft
note g1 "Out two days early" fill=green
note g2 "Reviews in pairs"
note g3 "Tests run faster"
note b1 "Two outages on Friday" fill=pink
note b2 "Meetings all Wednesday"
note b3 "We guessed too low"
note t1 "No releases on Friday"
note t2 "One name for each bug"
note t3 "Cut big jobs up"
```

## User journey

A `grid` with a row for what is done, thought and felt.

<picture><source media="(prefers-color-scheme: dark)" srcset="journey-dark.png"><img src="journey-light.png" width="620" alt="Four stages of getting to know an app."></picture>

[`journey.board`](journey.board)

```
grid j 5: . s1 s2 s3 s4 does d1 d2 d3 d4 thinks t1 t2 t3 t4 feels f1 f2 f3 f4
rect s1 "Hears of it" fill=gray-soft
rect s2 "Signs up" fill=gray-soft
rect s3 "First note" fill=gray-soft
rect s4 "Next day" fill=gray-soft
text does "Does" bold
text thinks "Thinks" bold
text feels "Feels" bold
rect d1 "Opens a link"
rect d2 "Types a code"
rect d3 "Writes a list"
rect d4 "Opens the list"
rect t1 "What is this?"
rect t2 "Not again"
rect t3 "That was quick"
rect t4 "Still there"
rect f1 "Curious" fill=green-soft
rect f2 "Annoyed" fill=red-soft
rect f3 "At ease" fill=green-soft
rect f4 "Sure" fill=green-soft
```

## Key numbers

A `row` of cards.

<picture><source media="(prefers-color-scheme: dark)" srcset="year-dark.png"><img src="year-light.png" width="620" alt="Revenue, people, who stayed, and stars."></picture>

[`year.board`](year.board)

```
text title "The year in numbers" bold size=20
row cards: a b c d
rect a "2.4 M\nrevenue, +23%"
rect b "186 k\npeople, +31%"
rect c "92%\nstayed, +3"
rect d "4.7\nstars, +0.2" fill=green-soft
```

## Steps

Each step is a `column`, and one chain joins the numbers.

<picture><source media="(prefers-color-scheme: dark)" srcset="coffee-dark.png"><img src="coffee-light.png" width="620" alt="Coffee in five steps: grind, heat, bloom, pour and drink."></picture>

<details>
<summary>The text of <code>coffee.board</code>, 22 lines</summary>

```
row steps: s1 s2 s3 s4 s5
column s1: n1 t1 x1
column s2: n2 t2 x2
column s3: n3 t3 x3
column s4: n4 t4 x4
column s5: n5 t5 x5
circle n1 "1"
circle n2 "2"
circle n3 "3" fill=yellow-soft
circle n4 "4"
circle n5 "5"
text t1 "Grind" bold align=center
text t2 "Heat" bold align=center
text t3 "Bloom" bold align=center
text t4 "Pour" bold align=center
text t5 "Drink" bold align=center
text x1 "15 g\nmedium" size=12 align=center
text x2 "92 °C" size=12 align=center
text x3 "30 ml\nfor 30 s" size=12 align=center
text x4 "three times\nto 250 ml" size=12 align=center
text x5 "while hot" size=12 align=center
n1 -> n2 -> n3 -> n4 -> n5
```

</details>

## Timeline

A `grid` with the years in the middle row.

<picture><source media="(prefers-color-scheme: dark)" srcset="company-dark.png"><img src="company-light.png" width="640" alt="A company from 2015 to 2025."></picture>

[`company.board`](company.board)

```
circle y1 30,0 72x72 "2015"
circle y2 170,0 72x72 "2017"
circle y3 310,0 72x72 "2020"
circle y4 450,0 72x72 "2022"
circle y5 590,0 72x72 "2025" fill=yellow-soft
text e1 0,86 132x44 "Three people\nin a garage" align=center
text e2 140,86 132x44 "First 100\ncustomers" align=center
text e3 280,86 132x44 "The app goes\non phones" align=center
text e4 420,86 132x44 "An office\nin Berlin" align=center
text e5 560,86 132x44 "First\nprofit" align=center
y1 -- y2 -- y3 -- y4 -- y5
```

## Milestones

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

## Bar chart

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

## Parts of a whole

A `row` with `gap=0`, and widths that stand for hours.

<picture><source media="(prefers-color-scheme: dark)" srcset="day-dark.png"><img src="day-light.png" width="620" alt="A day as one bar: sleep, work, meals, play and the rest."></picture>

[`day.board`](day.board)

```
text title "A day, 24 hours" bold size=18
row bar gap=0: a b c d e
rect a 200x56 "Sleep 8" fill=purple-soft
rect b 200x56 "Work 8" fill=blue-soft
rect c 100x56 "Meals 4" fill=green-soft
rect d 75x56 "Play 3" fill=yellow-soft
rect e 25x56 "1" fill=gray-soft
```

## Treemap

Areas that stand for sizes, worked out by whoever writes the board.

<picture><source media="(prefers-color-scheme: dark)" srcset="disk-dark.png"><img src="disk-light.png" width="600" alt="What fills a disk: photos, videos, apps, documents and the rest."></picture>

[`disk.board`](disk.board)

```
text title 0,0 400x28 "What fills the disk, 500 GB" bold
rect photos 0,40 340x190 "Photos\n210 GB" fill=blue-soft
rect video 0,230 340x110 "Videos\n120 GB" fill=indigo-soft
rect apps 340,40 260x140 "Apps\n90 GB" fill=green-soft
rect docs 340,180 150x160 "Documents\n50 GB" fill=yellow-soft
rect rest 490,180 110x160 "Other\n30 GB" fill=gray-soft
```

## Two sets of numbers

Bars that grow away from the middle.

<picture><source media="(prefers-color-scheme: dark)" srcset="cats-dogs-dark.png"><img src="cats-dogs-light.png" width="620" alt="Cats and dogs compared in five numbers."></picture>

<details>
<summary>The text of <code>cats-dogs.board</code>, 27 lines</summary>

```
rect hc 20,20 215x30 "Cats" size=20 bold stroke=none fill=none
rect hd 445,20 215x30 "Dogs" size=20 bold stroke=none fill=none
rect cv1 20,70 70x30 "15 h" bold stroke=none fill=none
rect cb1 95,70 140x30 " " fill=orange-soft
rect f1 245,70 190x30 "Sleep per day" bold stroke=none fill=none
rect db1 445,70 112x30 " " fill=blue-soft
rect dv1 590,70 70x30 "12 h" bold stroke=none fill=none
rect cv2 20,120 70x30 "4.5 kg" bold stroke=none fill=none
rect cb2 203,120 32x30 " " fill=orange-soft
rect f2 245,120 190x30 "Weight" bold stroke=none fill=none
rect db2 445,120 140x30 " " fill=blue-soft
rect dv2 590,120 70x30 "20 kg" bold stroke=none fill=none
rect cv3 20,170 70x30 "48 km/h" bold stroke=none fill=none
rect cb3 136,170 99x30 " " fill=orange-soft
rect f3 245,170 190x30 "Top speed" bold stroke=none fill=none
rect db3 445,170 140x30 " " fill=blue-soft
rect dv3 590,170 70x30 "68 km/h" bold stroke=none fill=none
rect cv4 20,220 70x30 "200 M" bold stroke=none fill=none
rect cb4 142,220 93x30 " " fill=orange-soft
rect f4 245,220 190x30 "Scent receptors" bold stroke=none fill=none
rect db4 445,220 140x30 " " fill=blue-soft
rect dv4 590,220 70x30 "300 M" bold stroke=none fill=none
rect cv5 20,270 70x30 "9,500" bold stroke=none fill=none
rect cb5 146,270 89x30 " " fill=orange-soft
rect f5 245,270 190x30 "Years with humans" bold stroke=none fill=none
rect db5 445,270 140x30 " " fill=blue-soft
rect dv5 590,270 70x30 "15,000" bold stroke=none fill=none
```

</details>

## Funnel

A `column` of trapezoids, each narrower.

<picture><source media="(prefers-color-scheme: dark)" srcset="funnel-dark.png"><img src="funnel-light.png" width="500" alt="Visited, signed up, tried it and paid."></picture>

[`funnel.board`](funnel.board)

```
grid f 2 gap=6: a . b rb c rc d rd
trapezoid a 420x60 "Visited\n48,000"
trapezoid b 336x60 "Signed up\n12,000"
trapezoid c 252x60 "Tried it\n3,600"
trapezoid d 168x60 "Paid\n720" fill=yellow-soft
text rb "↓ 25%"
text rc "↓ 30%"
text rd "↓ 20%"
```

## Pyramid

Trapezoids with `flip=v`, under a triangle.

<picture><source media="(prefers-color-scheme: dark)" srcset="pyramid-dark.png"><img src="pyramid-light.png" width="620" alt="Five levels of working with data, from collecting it to automating."></picture>

[`pyramid.board`](pyramid.board)

```
triangle p1 180,20 120x64 "Automate" size=12
trapezoid p2 140,88 200x64 "Predict" flip=v
trapezoid p3 100,156 280x64 "Report" flip=v
trapezoid p4 60,224 360x64 "Clean" flip=v
trapezoid p5 20,292 440x64 "Collect" fill=yellow-soft flip=v
text n1 490,31 180x42 "Systems act alone,\npeople review" 
text n2 490,99 180x42 "Forecasts and models\nguide planning"
text n3 490,167 180x42 "Weekly dashboards\nfor every team"
text n4 490,235 180x42 "One definition for\nevery number"
text n5 490,303 180x42 "Events logged from\napp and website"
p1.right -- n1.left dotted color=gray
p2.right -- n2.left dotted color=gray
p3.right -- n3.left dotted color=gray
p4.right -- n4.left dotted color=gray
p5.right -- n5.left dotted color=gray
```

## Iceberg

A triangle above the water, a trapezoid below.

<picture><source media="(prefers-color-scheme: dark)" srcset="iceberg-dark.png"><img src="iceberg-light.png" width="600" alt="What people see of a launch, and what is under the water."></picture>

[`iceberg.board`](iceberg.board)

```
0,170 -- 720,170 dotted color=blue width=2
triangle tip 210,30 180x140 " " fill=gray-soft
trapezoid deep 130,170 340x220 " " fill=blue-soft
text a 500,40 220x24 "What people see" bold
text s1 500,74 220x22 "A smooth launch day"
text s2 500,104 220x22 "Five-star reviews"
text b 500,200 200x24 "What it took" bold
text d1 180,200 240x24 "Late nights" align=center
text d2 180,242 240x24 "Two rewrites" align=center
text d3 180,284 240x24 "A long list of bugs" align=center
text d4 180,326 240x24 "Ideas thrown away" align=center
```

## Cycle

Curved lines between places on a circle.

<picture><source media="(prefers-color-scheme: dark)" srcset="water-dark.png"><img src="water-light.png" width="520" alt="The water cycle in five steps."></picture>

[`water.board`](water.board)

```
rect cen 270,195 140x76 "Water\ncycle" bold size=20 stroke=none fill=none
round-rect evap 265,42 150x56 "Evaporation\nSun lifts water" 
round-rect cond 446,146 150x56 "Condensation\nVapour cools down"
round-rect prec 377,313 150x56 "Precipitation\nRain and snow" fill=blue-soft
round-rect coll 153,313 150x56 "Collection\nGathers in seas"
round-rect gw 84,146 150x56 "Groundwater\nSeeps into soil"
evap.right -> cond.top curve color=blue
cond.bottom -> prec.top curve color=blue
prec.left -> coll.right curve color=blue
coll.top -> gw.bottom curve color=blue
gw.top -> evap.left curve color=blue
```

## Quadrants

Four rectangles, with the items placed on them.

<picture><source media="(prefers-color-scheme: dark)" srcset="effort-dark.png"><img src="effort-light.png" width="600" alt="Ideas by value and effort."></picture>

[`effort.board`](effort.board)

```
rect tl 80,40 280x170 "Quick wins" valign=top align=left bold fill=yellow-soft
rect tr 370,40 280x170 "Big bets" valign=top align=left bold
rect bl 80,220 280x170 "Fill-ins" valign=top align=left bold
rect br 370,220 280x170 "Money pits" valign=top align=left bold
round-rect i1 110,96 130x34 "Export to PDF"
round-rect i2 200,150 130x34 "Dark mode"
round-rect i3 400,92 130x34 "Offline sync"
round-rect i4 500,146 130x34 "Team sharing"
round-rect i5 110,270 130x34 "New icons"
round-rect i6 200,330 130x34 "Emoji picker"
round-rect i7 420,276 130x34 "Voice notes"
round-rect i8 480,334 130x34 "Plugin API"
text av 10,100 "High\nvalue" size=12
text al 10,280 "Low\nvalue" size=12
64,390 -> 64,40
rect ae1 80,398 100x21 "Low effort" stroke=none fill=none size=12
rect ae2 550,398 100x21 "High effort" stroke=none fill=none size=12
190,409 -> 540,409
```

## Kinds of problem

Four rectangles and an ellipse on top.

<picture><source media="(prefers-color-scheme: dark)" srcset="kinds-of-problem-dark.png"><img src="kinds-of-problem-light.png" width="520" alt="Complex, complicated, chaotic and clear problems, and what to do with each."></picture>

[`kinds-of-problem.board`](kinds-of-problem.board)

```
rect complex 0,0 280x170 " " fill=gray-soft
rect hard 290,0 280x170 " " fill=gray-soft
rect chaos 0,180 280x170 " " fill=gray-soft
rect clear 290,180 280x170 " " fill=gray-soft
text a1 20,36 240x26 "Complex" align=center bold
text a2 20,64 240x24 "Try, watch, respond" align=center
text b1 310,36 240x26 "Complicated" align=center bold
text b2 310,64 240x24 "Watch, analyse, respond" align=center
text c1 20,262 240x26 "Chaotic" align=center bold
text c2 20,290 240x24 "Act, watch, respond" align=center
text d1 310,262 240x26 "Clear" align=center bold
text d2 310,290 240x24 "Watch, sort, respond" align=center
ellipse centre 205,130 160x90 "Don't know yet" fill=yellow-soft
```

## Value chain map

Places along two axes.

<picture><source media="(prefers-color-scheme: dark)" srcset="tea-dark.png"><img src="tea-light.png" width="600" alt="A cup of tea and what it needs, from new to taken for granted."></picture>

[`tea.board`](tea.board)

```
0,360 -> 660,360 width=2
0,360 -> 0,0 width=2
220,0 -- 220,360 dotted
440,0 -- 440,360 dotted
text vis -2,-34 140x28 "Seen by the user" color=gray
text g 20,366 160x28 "New" color=gray
text p 240,366 160x28 "A product" color=gray
text c 460,366 180x28 "Taken for granted" color=gray
capsule tea 300,20 110x40 "Cup of tea"
capsule water 520,130 110x40 "Hot water"
capsule leaf 300,130 110x40 "Tea leaves"
capsule kettle 300,220 110x40 "Kettle"
capsule power 520,300 110x40 "Electricity"
tea -- water straight
tea -- leaf straight
water -- kettle straight
kettle -- power straight
```

## Venn diagram

`opacity=` lets the circles show through each other, and their texts stay dark.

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

## Business model canvas

Nine boxes, each with a place.

<picture><source media="(prefers-color-scheme: dark)" srcset="roaster-dark.png"><img src="roaster-light.png" width="620" alt="The business of a coffee roaster."></picture>

[`roaster.board`](roaster.board)

```
rect kp 20,20 124x300 "Key partners" valign=top bold
rect ka 148,20 124x148 "Key activities" valign=top bold
rect kr 148,172 124x148 "Key resources" valign=top bold
rect vp 276,20 124x300 "What it's worth" valign=top bold fill=yellow-soft
rect cr 404,20 124x148 "Relations" valign=top bold
rect ch 404,172 124x148 "Channels" valign=top bold
rect cs 532,20 124x300 "Customers" valign=top bold
rect co 20,324 318x100 "Cost structure" valign=top bold
rect re 342,324 314x100 "Revenue streams" valign=top bold
text kpb 28,50 108x100 "Family roasters\nin 6 countries\n\nRegional\nparcel courier" size=12 align=left
text kab 156,50 108x100 "Roasting weekly\n\nCurating each\nmonth's box" size=12 align=left
text krb 156,202 108x100 "Roastery lease\n\nSubscriber data" size=12 align=left
text vpb 284,50 108x140 "Fresh coffee,\nroasted within\n5 days of\nshipping\n\nA new origin\nevery month" size=12 align=left
text crb 412,50 108x100 "Tasting notes\nin every box\n\nSupport chat" size=12 align=left
text chb 412,202 108x100 "Website and\napp\n\nInstagram\ncollabs" size=12 align=left
text csb 540,50 108x140 "Home brewers\nwho want to\nlearn\n\nOffice kitchens\nof 10+ people" size=12 align=left
text cob 30,358 296x54 "Green beans (46% of costs)\nPackaging and postage (31%)" size=12 align=left
text reb 352,358 296x54 "Monthly plans from 14 euros\nGift boxes and one-off orders" size=12 align=left
```

## Recipe card

Text in several sizes on one card. A text box narrower than its text wraps it.

<picture><source media="(prefers-color-scheme: dark)" srcset="pancakes-dark.png"><img src="pancakes-light.png" width="600" alt="Lemon ricotta pancakes: what goes in, and four steps."></picture>

[`pancakes.board`](pancakes.board)

```
rect card 20,20 640x410 " " width=2
text title 40,34 600x32 "Lemon Ricotta Pancakes" size=24 bold
round-rect time 40,78 130x30 "Time: 25 min" fill=yellow-soft
round-rect serves 180,78 110x30 "Serves 4" fill=yellow-soft
40,122 -- 640,122 color=gray
text ih 40,134 210x24 "Ingredients" size=16 bold
text ing 40,166 210x170 "250 g ricotta\n2 eggs\n120 g flour\n1 tsp baking powder\n2 tbsp sugar\n1 lemon, zest and juice\n200 ml milk\nbutter for the pan" align=left
262,134 -- 262,410 dotted color=gray
text mh 280,134 300x24 "Method" size=16 bold
circle n1 280,166 32x32 "1" bold
circle n2 280,232 32x32 "2" bold
circle n3 280,298 32x32 "3" bold
circle n4 280,364 32x32 "4" bold
text s1 326,166 300x42 "Whisk the ricotta, eggs, sugar and lemon zest until smooth." align=left
text s2 326,232 300x42 "Fold in the flour, baking powder and milk. Rest 5 minutes." align=left
text s3 326,298 300x42 "Fry 3 tbsp batter per pancake in butter, 2 minutes a side." align=left
text s4 326,364 300x42 "Stack, drizzle with lemon juice and serve with berries." align=left
```
