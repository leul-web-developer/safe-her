import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./i18n";
import "./styles.css";
import { ThemeProvider } from "./theme/ThemeContext";

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Missing #root application element.");
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </React.StrictMode>,
);
