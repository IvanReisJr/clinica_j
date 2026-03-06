import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// MEDTRACE - Smart Healthcare Management v2
console.log("[MEDTRACE] App starting...");
createRoot(document.getElementById("root")!).render(<App />);
