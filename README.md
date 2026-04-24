# GREED ISLAND: THE SPIDER'S WEB

A dark, dynamic Single Page Application (SPA) designed to simulate the reconstruction of the Phantom Troupe network using Kruskal's Minimum Spanning Tree (MST) Algorithm, paired with a robust Anomaly Detection System.

## Features
- **Dynamic Graph System**: Represents a 13-node weighted, undirected network.
- **Kruskal's MST Algorithm**: Real-time recomputation of the Minimum Spanning Tree utilizing a highly optimized Union-Find (DSU) structure.
- **Anomaly Detection**: Actively monitors the network for cursed edges. Any edge violating the stable range (1-20) or being non-positive is immediately flagged as highly suspicious and excluded from the network core.
- **Interactive Visualization**: A fully responsive SVG spider-web visualization of the network with real-time hover tooltips and dynamic color mapping.
- **Full Dashboard Controls**: Users can securely add, remove, update edges, and search for specific nodes.

## How to Run Locally
1. Clone or download this project repository.
2. Ensure you have the following files in the same directory:
   - `index.html`
   - `style.css`
   - `script.js`
   - `strategy.txt`
   - `README.md`
3. Open `index.html` directly in any modern web browser (e.g., Chrome, Firefox, Edge).
4. No backend or build tools (like npm or webpack) are required. It runs purely on Vanilla HTML, CSS, and JavaScript.

## Algorithm & Cursed Edge Detection
- The system employs **Kruskal's Algorithm** `O(E log E)` to find the MST. 
- **Cursed Edge Detection** intercepts the graph data prior to MST calculation. If an edge has a weight `<= 0` or outside the strictly positive `1-20` range, it is deemed cursed (anomalous). 
- Cursed edges are assigned a Suspicion Level (High/Medium/Low) and are explicitly excluded from the MST to preserve network stability.

## Initial State
Upon loading, the application processes the initial network data consisting of 13 nodes and 13 edges.
- **Detected Anomaly**: Edge `1-13` with weight `-5` is successfully detected as a high-level anomaly because the weight is not strictly positive and violates the allowed range.
- **Initial MST Result**: With the cursed edge excluded, the MST successfully computes the stable Spiders' Web utilizing the remaining 12 valid edges.
- **Total Weight**: The initial total weight of the computed MST is **78**.
