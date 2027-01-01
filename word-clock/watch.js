// Tells the time in words, to the nearest five minutes.
const ACCENT = "#2bd576";
const HOURS = ["twelve", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven"];
const PHRASES = ["o'clock", "five past", "ten past", "quarter past", "twenty past", "twenty-five past", "half past",
    "twenty-five to", "twenty to", "quarter to", "ten to", "five to"];

// Until the phone sets the watch's time, as after a restart with the phone away, the face shows dashes.
const first = ui.label("", {y: 84, size: "medium"});
const second = ui.label("--", {y: 120, size: "large", color: ACCENT});
const third = ui.label("", {y: 156, size: "medium"});

face.onMinute(() => {
    const now = clock.now();
    const step = Math.round(now.getMinutes() / 5) % 12;
    const roundsUp = now.getMinutes() >= 58;
    const hour = (now.getHours() + (step > 6 || roundsUp ? 1 : 0)) % 12;
    if (step === 0) {
        first.setText("It's");
        second.setText(HOURS[hour]);
        third.setText("o'clock");
    } else {
        first.setText(PHRASES[step]);
        second.setText(HOURS[hour]);
        third.setText("");
    }
});
