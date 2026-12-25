const result = ui.label("Tap to flip", { x: 120, y: 100, size: "large" });

let flipping = null;

/** A press while a flip is still landing is ignored, so fast taps don't pile up timers. */
function flip() {
    if (flipping !== null)
        return;
    result.setText("...");
    flipping = timers.after(400, () => {
        flipping = null;
        result.setText(Math.random() < 0.5 ? "Heads" : "Tails");
        haptics.pulse("double");
    });
}

ui.button("Flip", { x: 120, y: 172, width: 100, height: 44 }, flip);
