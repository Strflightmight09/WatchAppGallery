let count = Number(storage.get("count") || 0);
const display = ui.label(String(count), { x: 120, y: 92, size: "large" });

function show() {
    display.setText(String(count));
    storage.set("count", String(count));
}

ui.button("+1", { x: 120, y: 160, width: 110, height: 48 }, () => {
    count += 1;
    haptics.pulse("short");
    show();
});

touch.onSwipe(direction => {
    if (direction === "down" && count > 0)
        count -= 1;
    if (direction === "up")
        count = 0;
    show();
});

ui.label("Swipe down to undo, up to reset", { x: 120, y: 212, size: "small", color: "#9a9a9a" });
