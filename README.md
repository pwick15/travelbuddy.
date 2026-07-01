# travelbuddy. 🗺️ 

travelbuddy is designed to be an on-the-go tool, for keeping track of your global network of personal and professional connections on a beautifully visualised 3D interactive globe through Discord integration. Alongside this, is a feature-rich, simplified 2D Travel Log to record and compile countries you've explored. 

### 1. Global Connections on 3D Globe
![Global Connections on 3D Globe](assets/3d-connections.png)

### 2. Travel Log on 2D Map
![Travel Log on 2D Map](assets/2d-travel-log.png)

---

## Features
- **Discord Integration for Quick Entry**: Add connections on the fly by sending quick and dirty unstructured descriptions of connections to a Discord bot, which then automatically gets processed by an AI agent and added to the connections list.
- **AI-enabled Bulk Import**: Parse raw text logs/chat logs containing descriptions of people into fully structured connections using AI models.

---

## 🛠️ Tech Stack & Architectural Decisions

- **Frontend**: [React 19](https://react.dev/), [Vite](https://vite.dev/), [lucide-react](https://lucide-react.dev/) for crisp icons.
- **Visualization**: [react-globe.gl](https://github.com/vasturiano/react-globe.gl) for the 3D globe and HTML element overlays.
- **Backend Server**: [Express.js](https://expressjs.com/) for local data writing.
- **Storage**: SQLite for data persistence

---

## 🚀 Setup & Installation

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)
- [Astral's `uv`](https://github.com/astral-sh/uv) (for running python utilities if applicable)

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
