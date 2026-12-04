async function loadLines() {
    try {
        const response = await fetch("data/lines.json");
        if (!response.ok) {
            throw new Error(`HTTP error! Status : ${response.status}`);
        }
        const data = await response.json();
        return data.lines;

    } catch (e) {
        console.error(`Failed to fetch: ${e.message}`)
    }
}

function fillCards(lines) {
    const container = document.getElementById("cards");

    lines.forEach(line => {
        const card = document.createElement("div");
        card.classList.add("card");

        const title = document.createElement("h2");
        title.id = "line-title";
        title.textContent = `Line ${line.number}`;

        const name = document.createElement("p");
        name.id = "line-name";
        name.textContent = line.name.en ?? "Name Not Available";

        const operator = document.createElement("p");
        operator.id = "line-operator";
        operator.textContent = line.operator;

        const status = document.createElement("p");
        status.id = "line-status";
        status.textContent = line.status;

        const link = document.createElement("a");
        link.id = "line-link";
        link.href = `line.html?line=${line.id}`
        link.textContent = "View line details";

        card.append(title, name, operator, status, link);
        container.append(card);
    });
}

async function start() {
    try {
        const lines = await loadLines();
        if (!lines) throw new Error("Unable to load lines. Please try again later.");
        fillCards(lines);
    } catch (e) {
        const container = document.getElementById("cards");
        container.textContent = e.message;
    }
}

start();