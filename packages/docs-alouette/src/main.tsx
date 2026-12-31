import "./global.css";
import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";

const root = document.querySelector("#root");
if (!root) throw new Error("Missing #root");

createRoot(root).render(<App />);
