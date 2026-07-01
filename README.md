# WorldWide Connections (WWC) & Travel Log

A premium, interactive web application that helps you visualize your global network of connections on a 3D interactive globe, alongside a feature-rich, simplified 2D Travel Log to record and compile countries you've explored.

---

## 🗺️ Introduction
WorldWide Connections is designed for developers, digital nomads, and global networking enthusiasts. It allows you to add professional and personal connections, geocode locations, filter by relationship tags, and map your travels in a cohesive, glassmorphic dark-mode dashboard.

---

## 🎨 Images of Core Functionality
*(Placeholder for actual application screenshots)*
* **3D Globe Interface**: A rotating 3D view of the Earth with custom markers representing clustered connection nodes.
* **2D Travel Log**: A simplified, high-contrast flat map of the world displaying countries in white/black styles with terracotta/matte orange highlights of visited destinations.

---

## 🚀 Core Features (The Non-Obvious Ones)
* **Mathematical Vector Projection**: The 2D World Map is drawn entirely on a local responsive SVG using Plate Carrée (Equirectangular) projection coordinates mapping longitude and latitude linearly to a `2000x1000` viewbox. No map API key required.
* **Intelligent Auto-Centering**: Searching or clicking a country computes its centroid dynamically from its Polygon boundary ring array or bounding box, panning and zooming the map to center exactly on that nation.
* **Offline Country Geometries Cache**: Bundled natural earth country geometry coordinates (477KB) in the project, removing dependency on external network fetches for maps and enabling instantaneous offline loading.
* **Smart Connection Continent Inference**: Automatic geocoding of raw city inputs via Nominatim and coordinates-based bounding box checks to categorize contacts into correct continents.
* **Grok-enabled Bulk Import**: A parsing extraction utility that converts raw text logs/chat logs containing descriptions of people into fully structured connections using AI models.

---

## 🛠️ Tech Stack & Architectural Decisions
* **Frontend**: [React 19](https://react.dev/), [Vite](https://vite.dev/), [lucide-react](https://lucide-react.dev/) for crisp icons.
* **Visualization**: [react-globe.gl](https://github.com/vasturiano/react-globe.gl) for the 3D globe and HTML element overlays.
* **SVG Vector Engine**: Pure SVG paths derived from GeoJSON standard boundaries.
* **Styling**: Modern, premium CSS variables featuring HSL color schemes, glassmorphic backdrop-filters, subtle gradients, and animations.
* **Backend Server**: [Express.js](https://expressjs.com/) for local data writing.
* **Storage**: Flat `.json` files (`connections.json`, `visited.json`, and `visited_countries.json`) stored in `src/data/` for simple Git-tracked local persistence.

---

## 🚀 Setup & Installation

### Prerequisites
* [Node.js](https://nodejs.org/) (v18 or higher)
* [Astral's `uv`](https://github.com/astral-sh/uv) (for running python utilities if applicable)

### Steps
1. **Clone and Install**:
   ```bash
   npm install
   ```

2. **Configure Environment**:
   Create a `.env` file in the root directory (optional, for OpenAI / xAI extraction keys):
   ```env
   XAI_API_KEY=your-api-key-here
   ```

3. **Start the Development Server**:
   ```bash
   npm run dev
   ```
   This will simultaneously launch the Express persistence server on port `3001` and the Vite dev server.

4. **Build for Production**:
   ```bash
   npm run build
   ```
