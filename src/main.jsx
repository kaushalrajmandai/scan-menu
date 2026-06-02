import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";

// Entry point. We wrap <App /> in <BrowserRouter> so any component in the tree
// can use routing (links, route params, navigation). StrictMode is a React dev
// helper that surfaces potential problems — it only runs extra checks in dev.
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);
