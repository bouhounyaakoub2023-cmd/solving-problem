const SVG_NS = "http://www.w3.org/2000/svg";
const GRAPH_SIZE = 600;
const RADIUS = 240;
const CENTER = GRAPH_SIZE / 2;

// Initial state
let graph = {
    nodes: 13,
    edges: [
        { id: '1-2', from: 1, to: 2, weight: 4 },
        { id: '2-3', from: 2, to: 3, weight: 7 },
        { id: '3-4', from: 3, to: 4, weight: 5 },
        { id: '4-5', from: 4, to: 5, weight: 9 },
        { id: '5-6', from: 5, to: 6, weight: 3 },
        { id: '6-7', from: 6, to: 7, weight: 8 },
        { id: '7-8', from: 7, to: 8, weight: 6 },
        { id: '8-9', from: 8, to: 9, weight: 2 },
        { id: '9-10', from: 9, to: 10, weight: 11 },
        { id: '10-11', from: 10, to: 11, weight: 10 },
        { id: '11-12', from: 11, to: 12, weight: 1 },
        { id: '12-13', from: 12, to: 13, weight: 12 },
        { id: '1-13', from: 1, to: 13, weight: -5 }
    ]
};

let mstResult = { edges: [], totalWeight: 0, complete: false };
let anomalies = [];
let nodePositions = {};

// Union-Find class for Kruskal's
class UnionFind {
    constructor(size) {
        this.parent = Array.from({ length: size + 1 }, (_, i) => i);
        this.rank = Array(size + 1).fill(0);
    }
    find(i) {
        if (this.parent[i] === i) return i;
        return this.parent[i] = this.find(this.parent[i]);
    }
    union(i, j) {
        let rootI = this.find(i);
        let rootJ = this.find(j);
        if (rootI !== rootJ) {
            if (this.rank[rootI] < this.rank[rootJ]) {
                this.parent[rootI] = rootJ;
            } else if (this.rank[rootI] > this.rank[rootJ]) {
                this.parent[rootJ] = rootI;
            } else {
                this.parent[rootJ] = rootI;
                this.rank[rootI]++;
            }
            return true;
        }
        return false;
    }
}

function init() {
    calculateNodePositions();
    updateSystem();
}

function calculateNodePositions() {
    for (let i = 1; i <= graph.nodes; i++) {
        // -90 degrees to start from top
        const angle = (i - 1) * (2 * Math.PI / graph.nodes) - Math.PI / 2;
        nodePositions[i] = {
            x: CENTER + RADIUS * Math.cos(angle),
            y: CENTER + RADIUS * Math.sin(angle)
        };
    }
}

function addEdge(graphObj, edge) {
    // Check if edge already exists
    const exists = graphObj.edges.findIndex(e => 
        (e.from === edge.from && e.to === edge.to) || 
        (e.from === edge.to && e.to === edge.from)
    );
    if (exists !== -1) {
        alert("Edge already exists. Use update weight instead.");
        return;
    }
    graphObj.edges.push(edge);
    updateSystem();
}

function removeEdge(graphObj, edgeId) {
    const initialLength = graphObj.edges.length;
    graphObj.edges = graphObj.edges.filter(e => e.id !== edgeId);
    if (graphObj.edges.length === initialLength) {
        alert("Edge ID not found.");
        return;
    }
    updateSystem();
}

function updateWeight(graphObj, edgeId, newWeight) {
    const edge = graphObj.edges.find(e => e.id === edgeId);
    if (edge) {
        edge.weight = newWeight;
        updateSystem();
    } else {
        alert("Edge ID not found.");
    }
}

function detectAnomaly(graphObj) {
    let detected = [];
    graphObj.edges.forEach(edge => {
        let isCursed = false;
        let suspicion = "None";
        let reason = [];

        if (isNaN(edge.weight)) {
            isCursed = true;
            suspicion = "High";
            reason.push("Weight is not a valid number.");
        } else {
            if (edge.weight <= 0) {
                isCursed = true;
                suspicion = "High";
                reason.push("Weight is not strictly positive.");
            }
            if (edge.weight < 1 || edge.weight > 20) {
                isCursed = true;
                if (suspicion !== "High") suspicion = edge.weight > 20 ? "Medium" : "Low";
                reason.push("Weight violates the allowed range 1–20.");
            }
        }

        if (isCursed) {
            detected.push({
                edgeId: edge.id,
                weight: edge.weight,
                suspicion: suspicion,
                reason: reason.join(" "),
                action: "Excluded from MST."
            });
        }
    });
    return detected;
}

function computeMST(graphObj) {
    const currentAnomalies = detectAnomaly(graphObj);
    const cursedIds = new Set(currentAnomalies.map(a => a.edgeId));
    
    // Filter valid edges and sort
    let validEdges = graphObj.edges.filter(e => !cursedIds.has(e.id));
    validEdges.sort((a, b) => a.weight - b.weight);

    let uf = new UnionFind(graphObj.nodes);
    let mst = [];
    let totalWeight = 0;

    for (let edge of validEdges) {
        if (uf.union(edge.from, edge.to)) {
            mst.push(edge);
            totalWeight += edge.weight;
            if (mst.length === graphObj.nodes - 1) break;
        }
    }

    return {
        edges: mst,
        totalWeight: totalWeight,
        complete: mst.length === graphObj.nodes - 1
    };
}

function searchNode(graphObj, node) {
    const connectedEdges = graphObj.edges.filter(e => e.from === node || e.to === node);
    const resultsContainer = document.getElementById("search-results");
    
    if (connectedEdges.length === 0) {
        resultsContainer.innerHTML = `<p>No edges connected to node ${node}.</p>`;
        return;
    }

    let html = `<p>Edges connected to Node ${node}:</p><ul>`;
    connectedEdges.forEach(e => {
        html += `<li>${e.id} (Weight: ${e.weight})</li>`;
    });
    html += `</ul>`;
    resultsContainer.innerHTML = html;
}

function updateSystem() {
    anomalies = detectAnomaly(graph);
    mstResult = computeMST(graph);
    
    renderGraph();
    renderMSTReport();
    renderAnomalyReport();
    renderDataLedger();
}

function renderGraph() {
    const container = document.getElementById("graph-container");
    container.innerHTML = "";

    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", `0 0 ${GRAPH_SIZE} ${GRAPH_SIZE}`);

    const mstEdgeIds = new Set(mstResult.edges.map(e => e.id));
    const cursedIds = new Set(anomalies.map(a => a.edgeId));

    // Draw Edges
    graph.edges.forEach(edge => {
        const fromPos = nodePositions[edge.from];
        const toPos = nodePositions[edge.to];
        
        let statusClass = "valid";
        if (cursedIds.has(edge.id)) statusClass = "cursed";
        else if (mstEdgeIds.has(edge.id)) statusClass = "mst";

        // Line
        const line = document.createElementNS(SVG_NS, "line");
        line.setAttribute("x1", fromPos.x);
        line.setAttribute("y1", fromPos.y);
        line.setAttribute("x2", toPos.x);
        line.setAttribute("y2", toPos.y);
        line.setAttribute("class", `edge ${statusClass}`);
        
        // Interaction
        line.addEventListener("mouseenter", (e) => showTooltip(e, edge, statusClass));
        line.addEventListener("mouseleave", hideTooltip);
        line.addEventListener("mousemove", moveTooltip);

        svg.appendChild(line);

        // Weight Text Background
        const midX = (fromPos.x + toPos.x) / 2;
        const midY = (fromPos.y + toPos.y) / 2;

        const rect = document.createElementNS(SVG_NS, "rect");
        rect.setAttribute("x", midX - 12);
        rect.setAttribute("y", midY - 10);
        rect.setAttribute("width", 24);
        rect.setAttribute("height", 20);
        rect.setAttribute("class", "edge-weight-bg");
        svg.appendChild(rect);

        // Weight Text
        const text = document.createElementNS(SVG_NS, "text");
        text.setAttribute("x", midX);
        text.setAttribute("y", midY);
        text.setAttribute("class", "edge-weight-text");
        text.textContent = edge.weight;
        svg.appendChild(text);
    });

    // Draw Nodes
    for (let i = 1; i <= graph.nodes; i++) {
        const pos = nodePositions[i];
        
        const circle = document.createElementNS(SVG_NS, "circle");
        circle.setAttribute("cx", pos.x);
        circle.setAttribute("cy", pos.y);
        circle.setAttribute("r", 20);
        circle.setAttribute("class", "node");
        
        const text = document.createElementNS(SVG_NS, "text");
        text.setAttribute("x", pos.x);
        text.setAttribute("y", pos.y);
        text.setAttribute("class", "node-text");
        text.textContent = i;

        svg.appendChild(circle);
        svg.appendChild(text);
    }

    container.appendChild(svg);
}

function renderMSTReport() {
    document.getElementById("mst-complete-status").textContent = mstResult.complete ? "YES" : "NO";
    document.getElementById("mst-total-weight").textContent = mstResult.totalWeight;
    document.getElementById("hero-total-weight").textContent = mstResult.totalWeight;

    const list = document.getElementById("mst-edges-container");
    list.innerHTML = "";
    mstResult.edges.forEach(edge => {
        const li = document.createElement("li");
        li.innerHTML = `<span>${edge.id}</span> <span>w: ${edge.weight}</span>`;
        list.appendChild(li);
    });
}

function renderAnomalyReport() {
    const container = document.getElementById("anomaly-container");
    container.innerHTML = "";

    if (anomalies.length === 0) {
        container.innerHTML = `<div class="no-anomaly">No anomalous edges detected. The network is stable.</div>`;
        return;
    }

    anomalies.forEach(a => {
        const card = document.createElement("div");
        card.className = "anomaly-card";
        card.innerHTML = `
            <h4>Suspicious Edge: ${a.edgeId} <span>Weight: ${a.weight}</span></h4>
            <p><strong>Suspicion Level:</strong> ${a.suspicion}</p>
            <p class="anomaly-reason"><strong>Reason:</strong><br>${a.reason}</p>
            <p class="anomaly-action"><strong>Action:</strong> ${a.action}</p>
        `;
        container.appendChild(card);
    });
}

function renderDataLedger() {
    const tbody = document.getElementById("data-table-body");
    tbody.innerHTML = "";

    const mstEdgeIds = new Set(mstResult.edges.map(e => e.id));
    const cursedIds = new Set(anomalies.map(a => a.edgeId));

    graph.edges.forEach(edge => {
        let status = "VALID";
        let statusClass = "tag-valid";
        
        if (cursedIds.has(edge.id)) {
            status = "CURSED";
            statusClass = "tag-cursed";
        } else if (mstEdgeIds.has(edge.id)) {
            status = "IN MST";
            statusClass = "tag-mst";
        }

        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${edge.id}</td>
            <td>${edge.from}</td>
            <td>${edge.to}</td>
            <td>${edge.weight}</td>
            <td><span class="status-tag ${statusClass}">${status}</span></td>
        `;
        tbody.appendChild(tr);
    });
}

// Tooltip logic
const tooltip = document.getElementById("edge-tooltip");

function showTooltip(e, edge, statusClass) {
    let statusText = "VALID";
    if (statusClass === "mst") statusText = "IN MST";
    if (statusClass === "cursed") statusText = "CURSED";

    let html = `
        <h4>Edge ${edge.id}</h4>
        <p><strong>From:</strong> ${edge.from} <strong>To:</strong> ${edge.to}</p>
        <p><strong>Weight:</strong> ${edge.weight}</p>
        <p><strong>Status:</strong> <span class="status-${statusClass}">${statusText}</span></p>
    `;

    if (statusClass === "cursed") {
        const anomaly = anomalies.find(a => a.edgeId === edge.id);
        if (anomaly) {
            html += `<p><strong>Suspicion:</strong> ${anomaly.suspicion}</p>`;
            html += `<p><strong>Reason:</strong> ${anomaly.reason}</p>`;
        }
    }

    tooltip.innerHTML = html;
    tooltip.classList.remove("hidden");
    moveTooltip(e);
}

function hideTooltip() {
    tooltip.classList.add("hidden");
}

function moveTooltip(e) {
    const rect = document.getElementById("visualization").getBoundingClientRect();
    let x = e.clientX - rect.left + 20;
    let y = e.clientY - rect.top + 20;
    tooltip.style.left = `${x}px`;
    tooltip.style.top = `${y}px`;
}

// Control Handlers
function handleAddEdge() {
    const from = parseInt(document.getElementById("add-from").value);
    const to = parseInt(document.getElementById("add-to").value);
    const weight = parseInt(document.getElementById("add-weight").value);

    if (isNaN(from) || isNaN(to) || isNaN(weight)) {
        alert("Please enter valid numbers.");
        return;
    }
    if (from < 1 || from > graph.nodes || to < 1 || to > graph.nodes) {
        alert(`Node IDs must be between 1 and ${graph.nodes}.`);
        return;
    }
    if (from === to) {
        alert("Self-loops are not allowed.");
        return;
    }

    // Ensure smaller ID first for consistency
    const f = Math.min(from, to);
    const t = Math.max(from, to);
    const id = `${f}-${t}`;

    addEdge(graph, { id, from: f, to: t, weight });
    
    // Clear inputs
    document.getElementById("add-from").value = "";
    document.getElementById("add-to").value = "";
    document.getElementById("add-weight").value = "";
}

function handleRemoveEdge() {
    const id = document.getElementById("remove-id").value.trim();
    if (!id) return;
    removeEdge(graph, id);
    document.getElementById("remove-id").value = "";
}

function handleUpdateWeight() {
    const id = document.getElementById("update-id").value.trim();
    const weight = parseInt(document.getElementById("update-weight").value);
    if (!id || isNaN(weight)) {
        alert("Please provide valid Edge ID and new Weight.");
        return;
    }
    updateWeight(graph, id, weight);
    document.getElementById("update-id").value = "";
    document.getElementById("update-weight").value = "";
}

function handleSearchNode() {
    const node = parseInt(document.getElementById("search-node").value);
    if (isNaN(node) || node < 1 || node > graph.nodes) {
        alert(`Please enter a valid node between 1 and ${graph.nodes}.`);
        return;
    }
    searchNode(graph, node);
}

// Bootstrap
window.onload = init;
