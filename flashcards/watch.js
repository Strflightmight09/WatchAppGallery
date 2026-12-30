// Cards come from the phone page. Tap Flip to see the back, swipe left or right to move between cards.
const ACCENT = "#2bd576";
let cards = JSON.parse(storage.get("cards") || "[]");
let incoming = null;
let index = 0;
let isFlipped = false;

function render() {
    ui.clear();
    if (cards.length === 0) {
        ui.label("No cards yet", {y: 104, size: "medium"});
        ui.label("Add them on the phone", {y: 138, size: "small"});
        return;
    }
    const card = cards[index];
    ui.label((index + 1) + " / " + cards.length, {y: 40, size: "small", color: ACCENT});
    ui.label(isFlipped ? "Back" : "Front", {y: 62, size: "small"});
    ui.label(isFlipped ? card[1] : card[0], {y: 112, size: "medium"});
    ui.button(isFlipped ? "Front" : "Flip", {y: 180, width: 100, height: 40}, () => {
        isFlipped = !isFlipped;
        render();
    });
}

function move(step) {
    if (cards.length === 0)
        return;
    index = (index + step + cards.length) % cards.length;
    isFlipped = false;
    render();
}

touch.onSwipe(direction => {
    if (direction === "left")
        move(1);
    else if (direction === "right")
        move(-1);
});

/** The phone sends "start", then one card at a time as [front, back], then "end", since each message is small. */
phone.onMessage(message => {
    if (message === "start") {
        incoming = [];
        return;
    }
    if (message === "end") {
        if (incoming === null)
            return;
        const received = incoming;
        incoming = null;
        if (JSON.stringify(received) === JSON.stringify(cards)) {
            phone.send("saved " + cards.length);
            return;
        }
        try {
            storage.set("cards", JSON.stringify(received));
        } catch (error) {
            phone.send("full");
            return;
        }
        cards = received;
        index = 0;
        isFlipped = false;
        render();
        phone.send("saved " + cards.length);
        return;
    }
    const card = JSON.parse(message);
    if (incoming !== null && Array.isArray(card) && card.length === 2)
        incoming.push([String(card[0]), String(card[1])]);
});

render();

/** The phone page answers this with the cards, since a message sent while the app was closed never arrives. */
phone.send("ask");
