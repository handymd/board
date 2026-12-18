# Software

<!-- Written by make-readme.mjs from the .board files. Change those, and run it again. -->

[All the families](README.md)

## Sequence diagram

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

## Class diagram

The arrowheads say how classes relate: a hollow triangle points to what a class is, a diamond sits at the one that has the others.

<picture><source media="(prefers-color-scheme: dark)" srcset="tracks-dark.png"><img src="tracks-light.png" width="440" alt="A listener makes playlists, a playlist has tracks, and songs and episodes are tracks."></picture>

[`tracks.board`](tracks.board)

```
rect listener "Listener\n────\n+ name" align=left
rect playlist "Playlist\n────\n+ title\n────\n+ add(Track)" align=left
rect track "Track\n────\n+ title\n+ seconds" align=left
rect song "Song\n────\n+ artist" align=left
rect episode "Episode\n────\n+ show" align=left
listener -> playlist "makes"
playlist -- track start=diamond-open
track <- song start=triangle-open
track <- episode start=triangle-open
```

## Class diagram, arranged

The same arrowheads, with a place for each class.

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

## Object diagram

Objects with their values, as a class diagram has classes.

<picture><source media="(prefers-color-scheme: dark)" srcset="weekend-dark.png"><img src="weekend-light.png" width="340" alt="A playlist named Weekend with two songs."></picture>

[`weekend.board`](weekend.board)

```
rect list "weekend : Playlist\n────\nname = \"Weekend\"" align=left
rect t1 "t1 : Song\n────\ntitle = \"Morning\"\nseconds = 214" align=left
rect t2 "t2 : Song\n────\ntitle = \"Rain\"\nseconds = 187" align=left
list -- t1
list -- t2
```

## Entity relationship diagram

Labels say how many. There are no crow's feet among the heads.

<picture><source media="(prefers-color-scheme: dark)" srcset="loans-dark.png"><img src="loans-light.png" width="480" alt="The tables of a library: members, loans, copies, books and authors."></picture>

[`loans.board`](loans.board)

```
layout right
rect member "Member\n────\nid\nname\nemail\njoined_at" align=left
rect loan "Loan\n────\nid\nmember_id\ncopy_id\nloaned_at\ndue_at\nreturned_at" align=left
rect copy "Copy\n────\nid\nbook_id\nbarcode\ncondition" align=left
rect book "Book\n────\nisbn\ntitle\nyear" align=left
rect author "Author\n────\nid\nname\nborn" align=left
member -- loan "1 : N" start=none end=none
copy -- loan "1 : N"
book -- copy "1 : N"
book -- author "N : M"
```

## State diagram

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

## Use case diagram

Actors, ellipses, and dashed lines for what a case includes.

<picture><source media="(prefers-color-scheme: dark)" srcset="library-dark.png"><img src="library-light.png" width="500" alt="A reader and a librarian, what each does in a library, and what needs signing in."></picture>

[`library.board`](library.board)

```
layout right
actor reader "Reader"
actor staff "Librarian"
ellipse find "Find a book"
ellipse borrow "Borrow a book"
ellipse extend "Extend a loan"
ellipse sign "Sign in"
ellipse fine "Settle a fine"
reader -- find
reader -- borrow
reader -- extend
borrow -> sign "«include»" dashed
extend -> sign "«include»" dashed
staff -- fine
fine -> sign "«include»" dashed
```

## Component diagram

`component-box` has UML's mark in its corner.

<picture><source media="(prefers-color-scheme: dark)" srcset="orders-dark.png"><img src="orders-light.png" width="560" alt="A website and a phone app use an orders API, which uses a database, payments and a mailer."></picture>

[`orders.board`](orders.board)

```
layout right
component-box web "Website"
component-box app "Phone app"
component-box api "Orders API"
component-box pay "Payments"
component-box mail "Mailer"
cylinder db "Orders"
web -> api "REST"
app -> api "REST"
api -> db "SQL"
api -> pay "charge" dashed
api -> mail "receipt" dashed
```

## Deployment diagram

A `cube` is a machine, and its text says what runs on it.

<picture><source media="(prefers-color-scheme: dark)" srcset="servers-dark.png"><img src="servers-light.png" width="260" alt="A phone, the edge, two servers and a database host."></picture>

[`servers.board`](servers.board)

```
cube phone "Phone\n────\nApp 2.1"
cube edge "Edge\n────\nCDN, TLS"
cube host1 "Server 1\n────\napi:8080"
cube host2 "Server 2\n────\napi:8080"
cube data "Database host\n────\nPostgres 17"
phone -> edge "HTTPS"
edge -> host1
edge -> host2
host1 -> data "TCP 5432"
host2 -> data
```

## Architecture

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

## C4 containers

Each frame is a rectangle with a dashed outline behind the parts, so everything has a place.

<picture><source media="(prefers-color-scheme: dark)" srcset="containers-dark.png"><img src="containers-light.png" width="640" alt="A cloud with a frontend and a backend in it, a browser and a phone outside, and a payment service."></picture>

<details>
<summary>The text of <code>containers.board</code>, 22 lines</summary>

```
rect cloud 160,20 390x440 "Cloud" valign=top align=left dashed stroke=blue
rect front 175,60 360x120 "Frontend" valign=top align=left dashed stroke=gray
rect back 175,220 360x220 "Backend" valign=top align=left dashed stroke=gray
actor browser 35,90 64x76 "Browser"
actor phone 35,240 64x76 "Phone"
round-rect web 190,100 100x56 "Web\nserver"
round-rect cdn 310,100 100x56 "CDN"
round-rect api 190,250 100x56 "API"
round-rect queue 310,250 100x56 "Queue"
round-rect worker 430,250 100x56 "Worker"
cylinder cache 190,350 100x60 "Cache"
cylinder db 430,350 100x60 "Database"
cloud pay 560,240 130x76 "Payment\nservice"
browser.right -> web.left "HTTPS"
phone.right -> api.left "REST"
web.right -> cdn.left
web.bottom -> api.top "calls"
api.right -> queue.left
queue.right -> worker.left
api.bottom -> cache.top "reads"
worker.bottom -> db.top "writes"
worker.right -> pay.left "bill"
```

</details>

## Microservices

Each service has a database, and a queue carries the events.

<picture><source media="(prefers-color-scheme: dark)" srcset="services-dark.png"><img src="services-light.png" width="420" alt="A gateway, three services with a database each, and events that lead to email."></picture>

[`services.board`](services.board)

```
hexagon gate "Gateway"
rect users "Users"
rect orders "Orders"
rect stock "Stock"
cylinder udb "Users"
cylinder odb "Orders"
cylinder sdb "Stock"
queue bus "Events"
rect mail "Email"
gate -> users
gate -> orders
gate -> stock
users -> udb
orders -> odb
stock -> sdb
orders -> bus "placed"
bus -> mail
```

## Robustness diagram

`boundary`, `control` and `entity` are shapes of their own.

<picture><source media="(prefers-color-scheme: dark)" srcset="search-page-dark.png"><img src="search-page-light.png" width="480" alt="A reader uses a search page, which finds books and loans."></picture>

[`search-page.board`](search-page.board)

```
layout right
actor user "Reader"
boundary page "Search page"
control find "Find books"
entity book "Book"
entity loan "Loan"
user -> page
page -> find
find -> book
find -> loan
```

## Event model

A color for each kind of step.

<picture><source media="(prefers-color-scheme: dark)" srcset="booking-dark.png"><img src="booking-light.png" width="640" alt="Booking a room as a screen, a command, an event, a view and a screen."></picture>

[`booking.board`](booking.board)

```
layout right
rect ui1 "Screen\nBook a room"
rect cmd "Command\nBook room" fill=blue-soft
rect ev "Event\nRoom booked" fill=orange-soft
rect view "View\nMy bookings" fill=green-soft
rect ui2 "Screen\nMy bookings"
ui1 -> cmd
cmd -> ev
ev -> view
view -> ui2
```

## Requirements

What contains, satisfies and verifies a requirement is said on the lines.

<picture><source media="(prefers-color-scheme: dark)" srcset="speed-dark.png"><img src="speed-light.png" width="340" alt="Two requirements on speed, an image server and a speed test."></picture>

[`speed.board`](speed.board)

```
rect req "Requirement 1\n────\nLoads in one second\nRisk: high" align=left
rect sub "Requirement 1.1\n────\nPictures are small\nRisk: low" align=left
component-box img "Image server"
document test "Speed test"
req -> sub "contains"
img -> sub "satisfies" dashed
test -> req "verifies" dashed
```

## Git branches

Dots and thick straight lines, each with a place.

<picture><source media="(prefers-color-scheme: dark)" srcset="branches-dark.png"><img src="branches-light.png" width="640" alt="A main branch, a feature that is merged, and a hotfix."></picture>

[`branches.board`](branches.board)

```
text main 10,150 "main" bold color=blue
text feat 150,40 "feature/search" bold color=green
text hot 420,250 "hotfix" bold color=red
60,200 -- 660,200 straight width=3 color=blue
170,200 -- 230,90 straight width=3 color=green
230,90 -- 390,90 straight width=3 color=green
390,90 -- 450,200 straight width=3 color=green
450,200 -- 500,290 straight width=3 color=red
500,290 -- 560,200 straight width=3 color=red
circle c1 50,190 20x20 "" fill=blue stroke=blue
circle c2 160,190 20x20 "" fill=blue stroke=blue
circle c3 300,190 20x20 "" fill=blue stroke=blue
circle c4 440,190 20x20 "" fill=blue stroke=blue
circle c5 550,190 20x20 "" fill=blue stroke=blue
circle f1 220,80 20x20 "" fill=green stroke=green
circle f2 300,80 20x20 "" fill=green stroke=green
circle f3 380,80 20x20 "" fill=green stroke=green
circle h1 490,280 20x20 "" fill=red stroke=red
capsule t1 268,225 84x30 "v1.0" fill=yellow
capsule t2 560,225 84x30 "v1.0.1" fill=yellow
```

## Packet

Rows with `gap=0`, and sizes that stand for the bits.

<picture><source media="(prefers-color-scheme: dark)" srcset="udp-dark.png"><img src="udp-light.png" width="620" alt="The start of a UDP packet: ports, length, checksum and data."></picture>

[`udp.board`](udp.board)

```
text title "The start of a UDP packet" bold
column udp gap=0: r1 r2 r3
row r1 gap=0: sp dp
row r2 gap=0: len sum
row r3 gap=0: data
rect sp 300x48 "Source port · bits 0–15"
rect dp 300x48 "Destination port · bits 16–31"
rect len 300x48 "Length · bits 32–47"
rect sum 300x48 "Checksum · bits 48–63"
rect data 600x64 "Data" fill=gray-soft
```

## Syntax diagram

Lines that skip a part or repeat it.

<picture><source media="(prefers-color-scheme: dark)" srcset="number-dark.png"><img src="number-light.png" width="600" alt="How a number is written: a sign or none, digits, and a point with more digits or none."></picture>

[`number.board`](number.board)

```
layout right
start a
capsule minus "-"
rect digit "digit"
capsule dot "."
rect more "digit"
end z
a -> digit
a -> minus
minus -> digit
digit -> digit "again"
digit -> dot
digit -> z
dot -> more
more -> more "again"
more -> z
```

## Blocks

Two columns side by side, with lines between their members.

<picture><source media="(prefers-color-scheme: dark)" srcset="parts-dark.png"><img src="parts-light.png" width="460" alt="What people see, a website and a phone app, beside what runs behind it, an API and a store."></picture>

[`parts.board`](parts.board)

```
row top: front back
column front: ft web phone
column back: bt api store
text ft "What people see" bold
text bt "What runs behind it" bold
rect web 200x56 "Website"
rect phone 200x56 "Phone app"
rect api 200x56 "API"
cylinder store 200x72 "Store"
web -> api
phone -> api
api -> store
```
