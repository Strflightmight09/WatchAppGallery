const result = ui.label("Tap to roll", { x: 120, y: 100, size: "large" });

function roll() {
    const value = 1 + Math.floor(Math.random() * 6);
    result.setText(String(value));
    haptics.pulse("short");
    phone.send(String(value));
}

ui.button("Roll", { x: 120, y: 172, width: 100, height: 44 }, roll);
