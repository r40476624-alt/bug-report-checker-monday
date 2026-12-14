import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "@vibe/core/tokens";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
