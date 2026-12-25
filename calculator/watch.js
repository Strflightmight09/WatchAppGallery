// A four-function calculator that works left to right, like a pocket one.
const KEYS = [
    ["7", "8", "9", "/"],
    ["4", "5", "6", "*"],
    ["1", "2", "3", "-"],
    ["C", "0", "=", "+"],
];
const COLUMN_X = [54, 98, 142, 186];
const ROW_Y = [92, 124, 156, 188];
const MAXIMUM_DIGITS = 9;

let total = null;
let pendingOperator = null;
let entry = "0";
let isNewEntry = true;
const display = ui.label(entry, {y: 52, size: "large"});

function show(text) {
    display.setText(text.length > MAXIMUM_DIGITS + 2 ? Number(text).toPrecision(6) : text);
}

function apply(left, operator, right) {
    if (operator === "+") return left + right;
    if (operator === "-") return left - right;
    if (operator === "*") return left * right;
    if (operator === "/") return right === 0 ? NaN : left / right;
    return right;
}

/** Rounded to 8 decimals, except a number too large for that, which is shown as it is. */
function format(value) {
    if (!isFinite(value))
        return "Error";
    return Math.abs(value) >= 1e8 ? String(value) : String(Math.round(value * 1e8) / 1e8);
}

function press(key) {
    if (key === "C") {
        total = null;
        pendingOperator = null;
        entry = "0";
        isNewEntry = true;
    } else if (key >= "0" && key <= "9") {
        if (isNewEntry || entry === "0")
            entry = key;
        else if (entry.length < MAXIMUM_DIGITS)
            entry += key;
        isNewEntry = false;
    } else {
        const value = Number(entry);
        if (!isNewEntry || total === null)
            total = total === null ? value : apply(total, pendingOperator, value);
        entry = format(total);
        if (entry === "Error")
            total = null;
        pendingOperator = key === "=" ? null : key;
        isNewEntry = true;
    }
    show(entry);
}

KEYS.forEach((row, rowIndex) => row.forEach((key, columnIndex) => {
    ui.button(key, {x: COLUMN_X[columnIndex], y: ROW_Y[rowIndex], width: 38, height: 28}, () => press(key));
}));
