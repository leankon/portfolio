import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Cv from "./pages/Cv";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import { Esqueleto } from "./components/Estados";

// El panel de administración se descarga aparte: quien solo mira el portfolio no lo baja.
const Admin = lazy(() => import("./admin/Admin"));

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/cv" element={<Cv />} />
        <Route
          path="/admin"
          element={
            <Suspense fallback={<Esqueleto />}>
              <Admin />
            </Suspense>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
