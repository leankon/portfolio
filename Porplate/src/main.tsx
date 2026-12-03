import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./estilos.css";
import App from "./App";
import IdiomaProvider from "./ctx/IdiomaProvider";
import SitioProvider from "./ctx/SitioProvider";
import TemaProvider from "./ctx/TemaProvider";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <TemaProvider>
      <IdiomaProvider>
        <SitioProvider>
          <App />
        </SitioProvider>
      </IdiomaProvider>
    </TemaProvider>
  </StrictMode>
);
