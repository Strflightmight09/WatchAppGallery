const result = ui.label("Tap to flip", { x: 120, y: 100, size: "large" });

function flip() {
    result.setText("...");
    timers.after(400, () => {
        result.setText(Math.random() < 0.5 ? "Heads" : "Tails");
        haptics.pulse("double");
    });
}

ui.button("Flip", { x: 120, y: 172, width: 100, height: 44 }, flip);
