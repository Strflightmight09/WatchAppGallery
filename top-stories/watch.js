// The top Hacker News stories, fetched by the app's phone page and kept on the watch. Open the page in the phone's
// Custom tab, or open this app while the page is showing, to get the newest ones. Swipe down for the list again.
const STORY_COUNT = 8;
let titles = [];

function load() {
    const saved = storage.get("titles");
    titles = saved ? saved.split("\n") : [];
}

function shorten(text, length) {
    return text.length > length ? text.slice(0, length - 3) + "..." : text;
}

function toLines(text, width, count) {
    const lines = [];
    let line = "";
    text.split(" ").forEach(word => {
        if ((line + " " + word).trim().length > width) {
            lines.push(line);
            line = word;
        } else {
            line = (line + " " + word).trim();
        }
    });
    if (line)
        lines.push(line);
    if (lines.length > count) {
        lines.length = count;
        lines[count - 1] = shorten(lines[count - 1] + "...", width);
    }
    return lines;
}

function showList() {
    ui.clear();
    if (titles.length === 0) {
        ui.label("No stories yet", {y: 96, size: "medium"});
        ui.label("Open Top Stories in the", {y: 130, size: "small", color: "#9a9a9a"});
        ui.label("phone's Custom tab", {y: 150, size: "small", color: "#9a9a9a"});
        return;
    }
    ui.list(titles.map(title => shorten(title, 24)), showStory);
}

function showStory(index) {
    ui.clear();
    ui.label("Story " + (index + 1), {y: 52, size: "small", color: "#9a9a9a"});
    toLines(titles[index], 20, 5).forEach((line, row) => ui.label(line, {y: 84 + row * 24, size: "small"}));
}

phone.onMessage(message => {
    const story = JSON.parse(message);
    if (story.index === 0)
        titles = [];
    titles[story.index] = story.title;
    if (story.index === story.count - 1 || titles.length >= STORY_COUNT) {
        storage.set("titles", titles.join("\n"));
        showList();
    }
});

touch.onSwipe(direction => {
    if (direction === "down")
        showList();
});

load();
showList();
phone.send("refresh");
