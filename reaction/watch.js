const message = ui.label("Tap when it buzzes", { x: 120, y: 90, size: "medium" });
const best = ui.label(bestText(), { x: 120, y: 214, size: "small", color: "#9a9a9a" });
let buzzedAt = null;
let waitTimer = null;

function bestText() {
    const value = storage.get("best");
    return value === null ? "No best yet" : `Best ${value} ms`;
}

function startRound() {
    buzzedAt = null;
    message.setText("Wait for it...");
    waitTimer = timers.after(1500 + Math.floor(Math.random() * 3000), () => {
        buzzedAt = Date.now();
        message.setText("Now!");
        haptics.pulse("long");
    });
}

function press() {
    if (waitTimer === null)
        return startRound();
    if (buzzedAt === null) {
        timers.cancel(waitTimer);
        waitTimer = null;
        return message.setText("Too soon. Tap to retry");
    }
    if (buzzedAt === 0) {
        waitTimer = null;
        return message.setText("Needs the time. Try later");
    }
    const milliseconds = Date.now() - buzzedAt;
    const previousBest = Number(storage.get("best") || Infinity);
    if (milliseconds < previousBest)
        storage.set("best", String(milliseconds));
    message.setText(`${milliseconds} ms`);
    best.setText(bestText());
    waitTimer = null;
}

ui.button("Tap", { x: 120, y: 160, width: 120, height: 52 }, press);
