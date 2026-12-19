# Mind maps

<!-- Written by make-readme.mjs from the .board files. Change those, and run it again. -->

[All the families](README.md)

## Trip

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

## Meeting notes

What was decided, what is to do, and what is still open. `- [ ]` and `- [x]` are tasks, and the words are Markdown.

<picture><source media="(prefers-color-scheme: dark)" srcset="meeting-dark.png"><img src="meeting-light.png" width="500" alt="A team meeting: what was decided and what was dropped, two tasks, one of them done, and a question."></picture>

[`meeting.board`](meeting.board)

```
mindmap m 0,0 "- **Team meeting**\n  - Decided\n    - Ship on the 14th\n    - ~~A new logo~~\n  - To do\n    - [x] Ana writes the help page\n    - [ ] Ben fixes the `login`\n  - Open\n    - Who answers the phones?"
```

## Book notes

A branch for each question.

<picture><source media="(prefers-color-scheme: dark)" srcset="book-dark.png"><img src="book-light.png" width="520" alt="Notes on a book about sleep."></picture>

[`book.board`](book.board)

```
mindmap m 0,0 "- A book on sleep\n  - Why we sleep\n    - Memory\n    - Repair\n  - What spoils it\n    - Late coffee\n    - Bright screens\n  - What I'll change\n    - No phone in bed\n    - Up at the same time"
```

## Work breakdown

The numbers are part of the text, and the check boxes say how far it is.

<picture><source media="(prefers-color-scheme: dark)" srcset="shed-tasks-dark.png"><img src="shed-tasks-light.png" width="420" alt="A garden shed broken down into plan, base, build and finish, with the plan and the digging done."></picture>

[`shed-tasks.board`](shed-tasks.board)

```
mindmap m 0,0 "- Garden shed\n  - 1 Plan\n    - [x] 1.1 Measure\n    - [x] 1.2 Permit\n  - 2 Base\n    - [x] 2.1 Dig\n    - [ ] 2.2 Pour\n  - 3 Build\n    - [ ] 3.1 Walls\n    - [ ] 3.2 Roof\n  - 4 Finish\n    - [ ] 4.1 Paint"
```

## Weighing a choice

For, against, and what to find out first.

<picture><source media="(prefers-color-scheme: dark)" srcset="move-dark.png"><img src="move-light.png" width="500" alt="Whether to move to the coast."></picture>

[`move.board`](move.board)

```
mindmap m 0,0 "- Move to the coast?\n  - For\n    - The sea\n    - Cheaper rent\n  - Against\n    - Far from friends\n    - A long way to work\n  - Find out first\n    - Schools\n    - Trains in winter"
```

## Study outline

A subject and its parts.

<picture><source media="(prefers-color-scheme: dark)" srcset="cells-dark.png"><img src="cells-light.png" width="380" alt="Animal, plant and bacteria cells."></picture>

[`cells.board`](cells.board)

```
mindmap m 0,0 "- Cells\n  - Animal\n    - Nucleus\n    - Mitochondria\n  - Plant\n    - Cell wall\n    - Chloroplasts\n  - Bacteria\n    - No nucleus"
```

## Folders and files

Any tree of names does.

<picture><source media="(prefers-color-scheme: dark)" srcset="folder-dark.png"><img src="folder-light.png" width="380" alt="A project with docs, src, tests and a README."></picture>

[`folder.board`](folder.board)

```
mindmap m 0,0 "- project\n  - docs\n    - guide.md\n  - src\n    - main.go\n    - store.go\n  - tests\n    - store_test.go\n  - README.md"
```

## Both sides of the root

`layout=both` grows the map to both sides of its root, and `split=3` puts its first three branches on the right. It can also grow to the left, down or up.

<picture><source media="(prefers-color-scheme: dark)" srcset="resolutions-dark.png"><img src="resolutions-light.png" width="640" alt="A mind map of a year's plans, with three branches on each side of its root."></picture>

[`resolutions.board`](resolutions.board)

```
mindmap year 0,0 "- My year\n  - Learn\n    - Swim front crawl\n    - Ten songs on the ukulele\n  - Go\n    - Lisbon in spring\n    - Grandma, every month\n  - Make\n    - A bench for the balcony\n    - The photo book, finally\n  - Read\n    - One book a month\n    - The fat Russian one\n  - Less\n    - Phone in bed\n    - Meetings after four\n  - Keep\n    - Sunday pancakes\n    - Running with Jo" layout=both split=3
```

## Branches on both sides

Made of nodes with places, where a mind map says `layout=both`.

<picture><source media="(prefers-color-scheme: dark)" srcset="portugal-dark.png"><img src="portugal-light.png" width="640" alt="A holiday in Portugal in the middle, with three branches on each side and sticky notes."></picture>

[`portugal.board`](portugal.board)

```
ellipse hol 280,170 120x70 "Holiday in\nPortugal" bold fill=yellow-soft
round-rect flights 130,60 110x44 "Flights"
round-rect stay 130,183 110x44 "Stay"
round-rect budget 130,310 110x44 "Budget"
round-rect food 440,60 110x44 "Food"
round-rect sights 440,183 110x44 "Sights"
round-rect pack 440,310 110x44 "Packing"
note n1 10,48 110x90 "Book before\n1 March" size=12
note n2 560,48 110x90 "Pastel de nata\nat Manteigaria,\nbefore 9 am" size=12
note n3 10,298 110x90 "About 1,800\neuros for two,\ntwo weeks" size=12
hol -- flights
hol -- stay
hol -- budget
hol -- food
hol -- sights
hol -- pack
flights.left -- n1.right dashed
food.right -- n2.left dashed
budget.left -- n3.right dashed
```
