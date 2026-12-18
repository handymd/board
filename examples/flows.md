# Flows and processes

<!-- Written by make-readme.mjs from the .board files. Change those, and run it again. -->

[All the families](README.md)

## Flow chart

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

## Swimlanes

A `grid` with a row for each lane, and lines across it. No frames are drawn around the lanes.

<picture><source media="(prefers-color-scheme: dark)" srcset="swimlane-dark.png"><img src="swimlane-light.png" width="640" alt="An order goes between a customer, a shop and a warehouse, each in a row of its own."></picture>

[`swimlane.board`](swimlane.board)

```
grid lanes 5: l1 order . sorry get l2 . ok bad . l3 . pack ship .
text l1 "Customer" bold
text l2 "Shop" bold
text l3 "Warehouse" bold
capsule order "Order"
diamond ok "In stock?"
rect bad "Write an apology" fill=red-soft
rect sorry "Get a refund" fill=red-soft
rect pack "Pack"
rect ship "Send"
capsule get "Receive"
order -> ok
ok -> bad "no"
bad -> sorry
ok -> pack "yes"
pack -> ship -> get
```

## Activity diagram

A `fork` is the bar where work splits, and where it joins.

<picture><source media="(prefers-color-scheme: dark)" srcset="bookshop-dark.png"><img src="bookshop-light.png" width="420" alt="An order is packed, invoiced and labelled at the same time, then checked for size."></picture>

[`bookshop.board`](bookshop.board)

```
capsule order "Order comes in"
fork split
rect pack "Pack the books"
rect bill "Write the invoice"
rect label "Print the label"
fork join
diamond fits "Fits in one box?"
rect two "Split it in two"
end done
order -> split
split -> pack
split -> bill
split -> label
pack -> join
bill -> join
label -> join
join -> fits
fits -> done "yes"
fits -> two "no"
two -> done
```

## Business process

A circle starts it, a thick one ends it, and a diamond with a plus does two things at once. BPMN's other marks have no shapes of their own.

<picture><source media="(prefers-color-scheme: dark)" srcset="restaurant-dark.png"><img src="restaurant-light.png" width="620" alt="An order in a restaurant: cook and pour at the same time, then serve."></picture>

[`restaurant.board`](restaurant.board)

```
layout right
circle s 40x40 ""
rect take "Order"
diamond split "+"
rect cook "Cook"
rect drink "Pour"
diamond join "+"
rect serve "Serve"
circle e 40x40 "" width=4
s -> take
take -> split
split -> cook
split -> drink
cook -> join
drink -> join
join -> serve
serve -> e
```

## Decision tree

Diamonds ask, rectangles answer.

<picture><source media="(prefers-color-scheme: dark)" srcset="way-to-go-dark.png"><img src="way-to-go-light.png" width="460" alt="How to get there: on foot, by bus, by car or by bike, by distance, rain and bags."></picture>

[`way-to-go.board`](way-to-go.board)

```
diamond far "More than 5 km?"
diamond rain "Is it raining?"
diamond bags "Heavy bags?"
rect walk "Walk"
rect bus "Take the bus"
rect bike "Cycle"
rect car "Take the car"
far -> rain "no"
far -> bags "yes"
rain -> bus "yes"
rain -> walk "no"
bags -> car "yes"
bags -> bike "no"
```

## Release pipeline

`layout right`, with a `chevron` for each stage.

<picture><source media="(prefers-color-scheme: dark)" srcset="release-dark.png"><img src="release-light.png" width="640" alt="Build, test, then production if it passed, or a fix if not."></picture>

[`release.board`](release.board)

```
layout right
chevron build "Build"
chevron test "Test"
diamond ok "Passed?"
chevron live "Production" fill=green-soft
rect fix "Fix it" fill=red-soft
build -> test
test -> ok
ok -> live "yes"
ok -> fix "no"
```

## Data pipeline

The shape says what each part is: a cylinder, a document, a cloud, a queue.

<picture><source media="(prefers-color-scheme: dark)" srcset="data-dark.png"><img src="data-light.png" width="640" alt="Customers, logs and a partner's API go through a queue and a cleaning step to a warehouse, a dashboard and alerts."></picture>

[`data.board`](data.board)

```
layout right
cylinder crm "Customers"
document logs "Logs"
cloud api "Partner API"
queue in "Queue"
rect clean "Clean"
cylinder wh "Warehouse"
rect dash "Dashboard"
hexagon alert "Alerts"
crm -> in
logs -> in
api -> in
in -> clean
clean -> wh
wh -> dash
wh -> alert
```

## Value stream

A box for each step and its time, a triangle for what waits between two.

<picture><source media="(prefers-color-scheme: dark)" srcset="workshop-dark.png"><img src="workshop-light.png" width="640" alt="Saw, sand, paint and ship, with three days and one day of waiting."></picture>

[`workshop.board`](workshop.board)

```
layout right
rect mill "Saw\n────\n2 min" align=left
triangle w1 72x62 "3 d"
rect sand "Sand\n────\n5 min" align=left
triangle w2 72x62 "1 d"
rect paint "Paint\n────\n8 min" align=left
rect ship "Ship\n────\n4 min" align=left
mill -> w1
w1 -> sand
sand -> w2
w2 -> paint
paint -> ship
```

## AI agent

Lines that go back are led around the rest.

<picture><source media="(prefers-color-scheme: dark)" srcset="agent-dark.png"><img src="agent-light.png" width="460" alt="A language model answers a question, or first uses a tool and reads its result."></picture>

[`agent.board`](agent.board)

```
capsule ask "A question"
hexagon model "Language model"
diamond need "Needs a tool?"
rect search "Search the notes"
rect calc "Run a sum"
capsule answer "The answer" fill=green-soft
ask -> model
model -> need
need -> answer "no"
need -> search "yes"
need -> calc "yes"
search -> model "result"
calc -> model "result"
```

## Large flow chart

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
