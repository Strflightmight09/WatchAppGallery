// Exchange rates into your home currency, refreshed by the phone a few times a day. Tap a currency for a few amounts
// in it. Swipe down for the list again. The home currency and the list are set on the app's phone page.
let rates = [];
let home = "";

/** Rates come from the phone as "ILS|USD:3.612|EUR:3.905". */
function load() {
    const saved = storage.get("rates");
    if (!saved)
        return;
    const parts = saved.split("|");
    home = parts[0];
    rates = parts.slice(1).map(part => ({code: part.split(":")[0], value: Number(part.split(":")[1])}));
}

/** Small values keep three significant digits, so a weak currency doesn't show as 0.00. */
function format(value) {
    return value >= 100 ? value.toFixed(0) : value >= 10 ? value.toFixed(1) : value >= 1 ? value.toFixed(2) : value.toPrecision(3);
}

function showList() {
    ui.clear();
    if (rates.length === 0) {
        ui.label("No rates yet", {y: 96, size: "medium"});
        ui.label("The phone gets them when", {y: 130, size: "small", color: "#9a9a9a"});
        ui.label("it's online", {y: 150, size: "small", color: "#9a9a9a"});
        return;
    }
    ui.list(rates.map(rate => "1 " + rate.code + " = " + format(rate.value) + " " + home), showAmounts);
}

function showAmounts(index) {
    const rate = rates[index];
    ui.clear();
    ui.label(rate.code + " in " + home, {y: 52, size: "medium"});
    [10, 50, 100, 500].forEach((amount, row) => {
        ui.label(amount + " " + rate.code + " = " + format(amount * rate.value) + " " + home, {y: 92 + row * 26, size: "small"});
    });
}

phone.onMessage(message => {
    storage.set("rates", message);
    load();
    showList();
});

touch.onSwipe(direction => {
    if (direction === "down")
        showList();
});

load();
showList();
phone.send("refresh");
