
import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Cv from "./pages/Cv";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import Registro from "./pages/Registro";
import Login from "./pages/Login";
import Verificar from "./pages/Verificar";
import Dashboard from "./pages/Dashboard";
import EditorPortfolio from "./pages/EditorPortfolio";
import PortfolioPublico from "./pages/PortfolioPublico";
import { Esqueleto } from "./components/Estados";

const Admin = lazy(() => import("./admin/Admin"));

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/cv" element={<Cv />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/login" element={<Login />} />
        <Route path="/verificar" element={<Verificar />} />
        <Route path="/dashboard" element={<Dashboard />} />

        <Route
          path="/editor/:id"
          element={<EditorPortfolio />}
        />

        <Route
          path="/admin"
          element={
            <Suspense fallback={<Esqueleto />}>
              <Admin />
            </Suspense>
          }
        />

        <Route
          path="/:slug"
          element={<PortfolioPublico />}
        />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
