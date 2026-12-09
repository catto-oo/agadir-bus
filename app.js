// below are extra functions to help
function valueOrNull(thing) {
    return thing ?? "Not Available";
}

function moneyWithCurrencyString(line, amount) {
    if (amount) { return `${amount} ${line.fares.currency}`; }
    else { return "Unknown"; }
}

function justForFrequencyLol(line) {
    if (line.service.frequency_min) {
        const min = line.service.frequency_min.min;
        const max = line.service.frequency_min.max;

        // if one or more aren't available, don't show either
        if (!max || !min) { return "Not Available"; }

        return `${min} - ${max} minutes`;
    }

    return "Not Available";
}

// above are extra functions to help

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

function homePageFillCards(lines) {
    const container = document.getElementById("cards");

    lines.forEach(line => {
        const card = document.createElement("div");
        card.classList.add("card");

        const title = document.createElement("h2");
        title.id = "line-title";
        title.textContent = `Line ${line.number}`;

        const name = document.createElement("p");
        name.id = "line-name";
        name.textContent = "Name: " + valueOrNull(line.name.en);

        const operator = document.createElement("p");
        operator.id = "line-operator";
        operator.textContent = "Operator: " + line.operator;

        const status = document.createElement("p");
        status.id = "line-status";
        status.textContent = "Status: " + line.status;

        const link = document.createElement("a");
        link.id = "line-link";
        link.href = `line.html?line=${line.id}`
        link.textContent = "View line details";

        card.append(title, name, operator, status, link);
        container.append(card);
    });
}

function linePageFillDetails(lines) {
    const lineContainer = document.getElementById("line-container");
    const parameters = new URLSearchParams(window.location.search);
    const lineId = parameters.get("line");
    const line = lines.find(currline => currline.id === lineId);
    
    if (!line) {
        // if non-existent line
        lineContainer.textContent = `Line Id "${lineId}" not found! `;
        const backButton = document.createElement("a");
        backButton.id = "back-button-if-fail";
        backButton.href = "index.html";
        backButton.textContent = "Back to Home Page.";
        lineContainer.append(backButton);
    } else {
        // if we got a line
        document.title = `Agadir - Line ${line.number}`;

        // head details
        const head = document.createElement("div");
        head.id = "line-details-heading";

        const title = document.createElement("h1");
        title.id = "line-details-title";
        title.textContent = `Line ${line.number}`;
        
        const name = document.createElement("p");
        name.id = "line-details-name";
        name.textContent = "Name: " + valueOrNull(line.name.en);

        const operator = document.createElement("p");
        operator.id = "line-details-operator";
        operator.textContent = "Operator: " + line.operator;

        const status = document.createElement("p");
        status.id = "line-details-status";
        status.textContent = "Status: " + line.status;

        head.append(title, name, operator, status);
        lineContainer.append(head);

        // fares table
        const fares = document.createElement("div");
        fares.id = "line-details-fares";

        const faresTitle = document.createElement("h2");
        faresTitle.id = "fares-title";
        faresTitle.textContent = "Fares";

        const table = document.createElement("table"); table.id = "fares-table";
        const thead = document.createElement("thead");
        const tbody = document.createElement("tbody");

        const rowHead = document.createElement("tr");
        const th1 = document.createElement("th"); th1.textContent = "Fare Type"; 
        const th2 = document.createElement("th"); th2.textContent = "Price";
        rowHead.append(th1, th2);
        thead.append(rowHead);

        const rowsData = [
            ["Standard", moneyWithCurrencyString(line, line.fares.standard)],
            ["Ikhlas", moneyWithCurrencyString(line, line.fares.ikhlas)],
            ["Student", line.fares.student ? (line.fares.student.free ? "Free" + (line.fares.student.conditions ? ` (Condition: ${line.fares.student.conditions})` : "") : moneyWithCurrencyString(line, line.fares.standard)) : "Not Available"]
        ]

        rowsData.forEach(([type, price]) => {
            const tr = document.createElement("tr");
            const tdType = document.createElement("td"); tdType.textContent = type;
            const tdPrice = document.createElement("td"); tdPrice.textContent = price;

            tr.append(tdType, tdPrice);
            tbody.append(tr);
        })

        table.append(thead, tbody);

        // fares information source
        const faresSource = document.createElement("p"); 
        faresSource.id = "fares-source";
        faresSource.textContent = "Source: " + valueOrNull(line.fares.source);

        const faresSourceDate = document.createElement("p"); 
        faresSourceDate.id = "fares-source-date";
        faresSourceDate.textContent = "Verified: " + valueOrNull(line.fares.verified);

        fares.append(faresTitle, table, faresSource, faresSourceDate);
        lineContainer.append(fares);

        // service section
        const service = document.createElement("div");
        service.id = "line-details-service";

        const serviceTitle = document.createElement("h2");
        serviceTitle.id = "line-details-service-title";
        serviceTitle.textContent = "Service";

        const dl = document.createElement("dl");

        const firstBus = document.createElement("dt");
        firstBus.id = "service-first";
        firstBus.textContent = "First Bus:";
        const firstBusTime = document.createElement("dd");
        firstBusTime.textContent = valueOrNull(line.service.first_bus);

        const lastBus = document.createElement("dt");
        lastBus.id = "service-last";
        lastBus.textContent = "Last Bus:";
        const lastBusTime = document.createElement("dd");
        lastBusTime.textContent = valueOrNull(line.service.last_bus);

        const freqMins = document.createElement("dt");
        freqMins.id = "service-frequency";
        freqMins.textContent = "Frequency:";
        const freqMinsVal = document.createElement("dd");
        freqMinsVal.textContent = justForFrequencyLol(line);

        dl.append(firstBus, firstBusTime, lastBus, lastBusTime, freqMins, freqMinsVal);

        // service information source
        const serviceSource = document.createElement("p"); 
        serviceSource.id = "service-source";
        serviceSource.textContent = "Source: " + valueOrNull(line.service.source);

        const serviceSourceDate = document.createElement("p"); 
        serviceSourceDate.id = "service-source-date";
        serviceSourceDate.textContent = "Verified: " + valueOrNull(line.service.verified);

        service.append(serviceTitle, dl, serviceSource,serviceSourceDate);
        lineContainer.append(service);
    }
}

function mapFill() {
    const mapContainer = document.getElementById("map");

    if (mapContainer) {
        const map = L.map("map").setView([30.4, -9.57], 12);
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 18,
            minZoom: 10,
            attribution: "© OpenStreetMap contributors"
        }).addTo(map);
    }
}

async function start() {
    try {
        const lines = await loadLines();
        if (!lines) throw new Error("Unable to load lines. Please try again later.");

        const homeContainer = document.getElementById("cards");
        const lineContainer = document.getElementById("line-container");
        if (homeContainer) { homePageFillCards(lines); }
        else if (lineContainer) { linePageFillDetails(lines); mapFill(); }
        
    } catch (e) {
        const homeContainer = document.getElementById("cards");
        const lineContainer = document.getElementById("line-container");
        if (homeContainer) { container = homeContainer; }
        else if (lineContainer) { container = lineContainer; }
        container.textContent = e.message;
    }
}

start();