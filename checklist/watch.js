// A list written on the app's phone page, like shopping, ticked off on the watch. A tap ticks or unticks an item, and
// the phone hears of it. The phone sends the list one item per message, as {index, count, done, text}, and the watch
// keeps it as lines, with "x " in front of a ticked one.
let items = [];

function load() {
    const saved = storage.get("items");
    items = saved ? saved.split("\n").map(line => ({done: line.startsWith("x "), text: line.slice(2)})) : [];
}

function save() {
    storage.set("items", items.map(item => (item.done ? "x " : "- ") + item.text).join("\n"));
}

function shorten(text, length) {
    return text.length > length ? text.slice(0, length - 3) + "..." : text;
}

function show() {
    ui.clear();
    if (items.length === 0) {
        ui.label("The list is empty", {y: 96, size: "medium"});
        ui.label("Write it on the phone,", {y: 130, size: "small", color: "#9a9a9a"});
        ui.label("in the Custom tab", {y: 150, size: "small", color: "#9a9a9a"});
        return;
    }
    ui.list(items.map(item => (item.done ? "[x] " : "[ ] ") + shorten(item.text, 20)), toggle);
}

function toggle(index) {
    items[index].done = !items[index].done;
    save();
    haptics.pulse("short");
    phone.send({index: index, done: items[index].done});
    show();
}

let incoming = [];

phone.onMessage(message => {
    const item = JSON.parse(message);
    if (item.index === 0)
        incoming = [];
    if (item.count > 0)
        incoming[item.index] = {done: item.done, text: item.text};
    if (item.count === 0 || item.index === item.count - 1) {
        items = incoming.filter(entry => entry);
        save();
        show();
    }
});

/**
 * A short sum of the texts, which the phone page works out the same way, so it can tell its list is still the one the
 * ticks below were made on.
 */
function sumOfTexts() {
    let sum = 0;
    items.forEach(item => {
        for (let index = 0; index < item.text.length; index++)
            sum = (sum * 31 + item.text.charCodeAt(index)) % 1000000007;
        sum = (sum * 31 + 10) % 1000000007;
    });
    return sum;
}

load();
show();
// The ticks go along, since one made while the phone was away never reached it, and the list the phone sends back
// would otherwise untick it.
phone.send({ask: true, ticks: items.map(item => (item.done ? "x" : "-")).join(""), sum: sumOfTexts()});
