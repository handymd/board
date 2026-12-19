# Mermaid's diagrams as boards

<!-- Written by make-readme.mjs from the .board files. Change those, and run it again. -->

The 34 kinds of diagram in the documentation of Mermaid 13, and what a board does for each. A board doesn't have a syntax for each kind: the same few lines draw all of them, and you can move and change what they draw. Where the last column is empty, the plain form of the diagram is there. Mermaid has more options for most.

handy.md turns a flowchart, a sequence diagram, a state diagram and a mindmap written in Mermaid into a board. The others are written anew.

| Mermaid | As a board | Written with | What differs |
|---|---|---|---|
| Flowchart | [Flow chart](flows.md#flow-chart) | Lines | Subgraphs have no frame unless you place a rectangle behind them |
| Swimlanes | [Swimlanes](flows.md#swimlanes) | Rows and columns | Lanes have no frames |
| Sequence diagram | [Sequence diagram](software.md#sequence-diagram) | Lines | No loops, alternatives or activation bars. Notes stand under the diagram, not beside a message |
| ZenUML | [Sequence diagram](software.md#sequence-diagram) | Lines | As a sequence diagram |
| Class diagram | [Class diagram](software.md#class-diagram) | Lines |  |
| State diagram | [State diagram](software.md#state-diagram) | Lines | No states inside states |
| Entity relationship diagram | [Entity relationship diagram](software.md#entity-relationship-diagram) | Lines | Labels such as `1 : N` in place of crow's feet |
| Use case diagram | [Use case diagram](software.md#use-case-diagram) | Lines | The system's frame needs a place |
| Requirement diagram | [Requirements](software.md#requirements) | Lines |  |
| Architecture | [Architecture](software.md#architecture) | Lines | Shapes in place of icons |
| C4 | [C4 containers](software.md#c4-containers) | Places | Frames need places |
| Block diagram | [Blocks](software.md#blocks) | Rows and columns |  |
| Agentflow | [AI agent](flows.md#ai-agent) | Lines | No containers |
| Event modeling | [Event model](software.md#event-model) | Lines | One chain, without lanes |
| Git graph | [Git branches](software.md#git-branches) | Places | Each commit needs a place |
| Packet | [Packet](software.md#packet) | Rows and columns | You work out the widths |
| Railroad diagram | [Syntax diagram](software.md#syntax-diagram) | Lines |  |
| Mindmap | [Meeting notes](mind-maps.md#meeting-notes) | A list |  |
| TreeView | [Folders and files](mind-maps.md#folders-and-files) | A list | As a mind map |
| JSON and YAML | [Folders and files](mind-maps.md#folders-and-files) | A list | Only as a mind map you write: a board doesn't read data |
| Ishikawa (fishbone) | [Fishbone](engineering.md#fishbone) | Places | Everything needs a place |
| Kanban | [Kanban](cards-and-charts.md#kanban) | Rows and columns |  |
| Timeline | [Timeline](cards-and-charts.md#timeline) | Places |  |
| User journey | [User journey](cards-and-charts.md#user-journey) | Rows and columns | A color in place of a score |
| Gantt | [Gantt chart](engineering.md#gantt-chart) | Places | Bars need places, and nothing knows about dates |
| Quadrant chart | [Quadrants](cards-and-charts.md#quadrants) | Places | Items need places |
| Cynefin | [Kinds of problem](cards-and-charts.md#kinds-of-problem) | Places | Everything needs a place |
| Wardley map | [Value chain map](cards-and-charts.md#value-chain-map) | Places | Everything needs a place |
| Venn diagram | [Venn diagram](cards-and-charts.md#venn-diagram) | Places | Circles need places |
| Treemap | [Treemap](cards-and-charts.md#treemap) | Places | You work out the areas |
| XY chart | [Bar chart](cards-and-charts.md#bar-chart) | Rows and columns | Bars only, with heights you work out. No line graphs |
| Pie chart | no, but [parts of a whole](cards-and-charts.md#parts-of-a-whole) | Rows and columns | One bar in parts says the same |
| Radar chart | no |  | Use Mermaid |
| Sankey diagram | no |  | Use Mermaid |
