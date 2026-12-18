# Examples

<!-- Written by make-readme.mjs from the .board files. Change those, and run it again. -->

77 scenes, each a file of its own here, with its picture for a light and a dark page. handy.md drew the pictures. [One board in three steps](../README.md#one-board-in-three-steps) is in [`saturday`](saturday).

The last column says how a board is written:

- **Lines:** what there is and what joins what. The app finds the places.
- **Rows and columns:** `row`, `column` and `grid` set things out. The app finds the places.
- **A list:** a mind map. The app finds the places.
- **Places:** each thing says where it is, because that means something, or because no layout does it yet.
- **A pen:** strokes, which an editor writes.

If you know Mermaid, see [its kinds of diagram, one by one](mermaid.md).

## [Flows and processes](flows.md)

| Scene | What to see in it | Written with |
|---|---|---|
| [Flow chart](flows.md#flow-chart) | One path has a color, and the rest is left plain. | Lines |
| [Swimlanes](flows.md#swimlanes) | A `grid` with a row for each lane, and lines across it. No frames are drawn around the lanes. | Rows and columns |
| [Activity diagram](flows.md#activity-diagram) | A `fork` is the bar where work splits, and where it joins. | Lines |
| [Business process](flows.md#business-process) | A circle starts it, a thick one ends it, and a diamond with a plus does two things at once. BPMN's other marks have no shapes of their own. | Lines |
| [Decision tree](flows.md#decision-tree) | Diamonds ask, rectangles answer. | Lines |
| [Release pipeline](flows.md#release-pipeline) | `layout right`, with a `chevron` for each stage. | Lines |
| [Data pipeline](flows.md#data-pipeline) | The shape says what each part is: a cylinder, a document, a cloud, a queue. | Lines |
| [Value stream](flows.md#value-stream) | A box for each step and its time, a triangle for what waits between two. | Lines |
| [AI agent](flows.md#ai-agent) | Lines that go back are led around the rest. | Lines |
| [Large flow chart](flows.md#large-flow-chart) | 31 nodes, and not one position. | Lines |

## [Software](software.md)

| Scene | What to see in it | Written with |
|---|---|---|
| [Sequence diagram](software.md#sequence-diagram) | `layout sequence` makes each line a message, from top to bottom. A text or a note that no line joins stands under it. | Lines |
| [Class diagram](software.md#class-diagram) | The arrowheads say how classes relate: a hollow triangle points to what a class is, a diamond sits at the one that has the others. | Lines |
| [Class diagram, arranged](software.md#class-diagram-arranged) | The same arrowheads, with a place for each class. | Places |
| [Object diagram](software.md#object-diagram) | Objects with their values, as a class diagram has classes. | Lines |
| [Entity relationship diagram](software.md#entity-relationship-diagram) | Labels say how many. There are no crow's feet among the heads. | Lines |
| [State diagram](software.md#state-diagram) | `start` and `end` are the dots. | Lines |
| [Use case diagram](software.md#use-case-diagram) | Actors, ellipses, and dashed lines for what a case includes. | Lines |
| [Component diagram](software.md#component-diagram) | `component-box` has UML's mark in its corner. | Lines |
| [Deployment diagram](software.md#deployment-diagram) | A `cube` is a machine, and its text says what runs on it. | Lines |
| [Architecture](software.md#architecture) | The shape says what each part is: a cloud, a cylinder, a hexagon. | Lines |
| [C4 containers](software.md#c4-containers) | Each frame is a rectangle with a dashed outline behind the parts, so everything has a place. | Places |
| [Microservices](software.md#microservices) | Each service has a database, and a queue carries the events. | Lines |
| [Robustness diagram](software.md#robustness-diagram) | `boundary`, `control` and `entity` are shapes of their own. | Lines |
| [Event model](software.md#event-model) | A color for each kind of step. | Lines |
| [Requirements](software.md#requirements) | What contains, satisfies and verifies a requirement is said on the lines. | Lines |
| [Git branches](software.md#git-branches) | A lane for each branch, its name at the left. Commits are rings the same distance apart, and `curve` lines leave and join the main lane. | Places |
| [Packet](software.md#packet) | Rows with `gap=0`, and sizes that stand for the bits. | Rows and columns |
| [Syntax diagram](software.md#syntax-diagram) | Lines that skip a part or repeat it. | Lines |
| [Blocks](software.md#blocks) | Two columns side by side, with lines between their members. | Rows and columns |

## [Engineering and planning](engineering.md)

| Scene | What to see in it | Written with |
|---|---|---|
| [Network](engineering.md#network) | Plain lines, with no arrowheads. | Lines |
| [Data flow diagram](engineering.md#data-flow-diagram) | `data-store` is a line above and a line below, and an ellipse is a process. | Lines |
| [Control loop](engineering.md#control-loop) | The way back runs under the row, so each part has a place. | Places |
| [Fault tree](engineering.md#fault-tree) | Hexagons with AND and OR. The gates have no shapes of their own. | Lines |
| [Fishbone](engineering.md#fishbone) | Slanted lines between points, and a place for each text. | Places |
| [Critical path](engineering.md#critical-path) | The longest way through is red and thick. | Lines |
| [Gantt chart](engineering.md#gantt-chart) | Bars on a scale of weeks, each with a place: nothing here knows about dates. | Places |
| [Roadmap](engineering.md#roadmap) | A `grid` of four columns. | Rows and columns |
| [Floor plan](engineering.md#floor-plan) | The furniture moves in groups, and the walls are locked. | Places |
| [Labelled drawing](engineering.md#labelled-drawing) | Shapes, lines between points, and a label for each part. | Places |

## [Mind maps](mind-maps.md)

| Scene | What to see in it | Written with |
|---|---|---|
| [Trip](mind-maps.md#trip) | The whole map is one node, and its text is a Markdown list. Lines join two of its branches to sticky notes. | Places |
| [Meeting notes](mind-maps.md#meeting-notes) | What was decided, what is to do, and what is still open. `- [ ]` and `- [x]` are tasks, and the words are Markdown. | A list |
| [Book notes](mind-maps.md#book-notes) | A branch for each question. | A list |
| [Work breakdown](mind-maps.md#work-breakdown) | The numbers are part of the text, and the check boxes say how far it is. | A list |
| [Weighing a choice](mind-maps.md#weighing-a-choice) | For, against, and what to find out first. | A list |
| [Study outline](mind-maps.md#study-outline) | A subject and its parts. | A list |
| [Folders and files](mind-maps.md#folders-and-files) | Any tree of names does. | A list |
| [Both sides of the root](mind-maps.md#both-sides-of-the-root) | `layout=both` grows the map to both sides of its root, and `split=3` puts its first three branches on the right. It can also grow to the left, down or up. | A list |
| [Branches on both sides](mind-maps.md#branches-on-both-sides) | Made of nodes with places, where a mind map says `layout=both`. | Places |

## [Comparisons, cards and charts](cards-and-charts.md)

| Scene | What to see in it | Written with |
|---|---|---|
| [Comparison](cards-and-charts.md#comparison) | A `grid` of three columns, with `.` for the empty corner. No line joins the boxes, and none has a position. | Rows and columns |
| [Kanban](cards-and-charts.md#kanban) | A `row` of `column`s. | Rows and columns |
| [Retrospective](cards-and-charts.md#retrospective) | Columns of sticky notes. | Rows and columns |
| [User journey](cards-and-charts.md#user-journey) | A `grid` with a row for what is done, thought and felt. | Rows and columns |
| [Key numbers](cards-and-charts.md#key-numbers) | A `row` of cards. | Rows and columns |
| [Steps](cards-and-charts.md#steps) | Each step is a `column`, and one chain joins the numbers. | Rows and columns |
| [Timeline](cards-and-charts.md#timeline) | A `grid` with the years in the middle row. | Places |
| [Milestones](cards-and-charts.md#milestones) | Written as one chain. | Lines |
| [Bar chart](cards-and-charts.md#bar-chart) | A `row` of `column`s, set on one line by `valign=bottom`. A bar is a rectangle with a size. | Rows and columns |
| [Parts of a whole](cards-and-charts.md#parts-of-a-whole) | A `row` with `gap=0`, and widths that stand for hours. | Rows and columns |
| [Treemap](cards-and-charts.md#treemap) | Areas that stand for sizes, worked out by whoever writes the board. | Places |
| [Two sets of numbers](cards-and-charts.md#two-sets-of-numbers) | Bars that grow away from the middle. | Places |
| [Funnel](cards-and-charts.md#funnel) | A `column` of trapezoids, each narrower. | Rows and columns |
| [Pyramid](cards-and-charts.md#pyramid) | Trapezoids with `flip=v`, under a triangle. | Places |
| [Iceberg](cards-and-charts.md#iceberg) | A triangle above the water, a trapezoid below. | Places |
| [Cycle](cards-and-charts.md#cycle) | Curved lines between places on a circle. | Places |
| [Quadrants](cards-and-charts.md#quadrants) | Four rectangles, with the items placed on them. | Places |
| [Kinds of problem](cards-and-charts.md#kinds-of-problem) | Four rectangles and an ellipse on top. | Places |
| [Value chain map](cards-and-charts.md#value-chain-map) | Places along two axes. | Places |
| [Venn diagram](cards-and-charts.md#venn-diagram) | `opacity=` lets the circles show through each other, and their texts stay dark. | Places |
| [Business model canvas](cards-and-charts.md#business-model-canvas) | Nine boxes, each with a place. | Places |
| [Recipe card](cards-and-charts.md#recipe-card) | Text in several sizes on one card. A text box narrower than its text wraps it. | Places |

## [People and drawing by hand](people-and-drawings.md)

| Scene | What to see in it | Written with |
|---|---|---|
| [Family tree](people-and-drawings.md#family-tree) | Names that no line declares are nodes too, so a tree is little more than its lines. | Lines |
| [Organization chart](people-and-drawings.md#organization-chart) | Plain lines, from the top down. | Lines |
| [Handwriting](people-and-drawings.md#handwriting) | A pen whose width varies, a highlighter, and a group for each drawing. An editor writes these lines, not a person. | A pen |
| [Pictures](people-and-drawings.md#pictures) | An `image` names a file beside the board, here SVGs from [`pictures`](pictures). One is faded with `opacity=`. | Places |
| [Text and sticky notes](people-and-drawings.md#text-and-sticky-notes) | Text boxes, notes with pale colors of their own, and outlines. | Places |
| [Placed nodes](people-and-drawings.md#placed-nodes) | Every node says where it is and how large. | Places |
| [Routes and arrowheads](people-and-drawings.md#routes-and-arrowheads) | Straight, curved, rounded and sharp lines, and a route of its own with `via=`. | Places |
