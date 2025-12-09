import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import MainLayout from "./layouts/MainLayout";
import Dashboard from "./pages/Dashboard";
import Pacientes from "./pages/Pacientes";
import Recursos from "./pages/Recursos";
import Tareas from "./pages/Tareas";
import Configuracion from "./pages/Configuracion";
function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/Home" element={<MainLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="Dashboard" element={<Dashboard />} />
          <Route path="Pacientes" element={<Pacientes />} />
          <Route path="Recursos" element={<Recursos />} />
          <Route path="Tareas" element={<Tareas />} />
          <Route path="Configuracion" element={<Configuracion />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
