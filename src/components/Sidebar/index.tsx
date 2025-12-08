import { NavLink } from "react-router-dom";
import styles from "./Sidebar.module.css";

function Sidebar() {
  return (
    <nav className={styles.sidebar}>
      <img src="/src/assets/imgMy.png" alt="My Emotions" />
      <NavLink
        to="/Home/Dashboard"
        className={({ isActive }) => (isActive ? styles.active : undefined)}
      >
        {" "}
        <img src="/src/assets/BxsDashboard.svg" alt="Dashboard" />
        Dashboard
      </NavLink>
      <NavLink
        to="/Home/Pacientes"
        className={({ isActive }) => (isActive ? styles.active : undefined)}
      >
        {" "}
        <img src="/src/assets/HealthiconsPerson.svg" alt="Pacientes" />
        Pacientes
      </NavLink>
      <NavLink
        to="/Home/Recursos"
        className={({ isActive }) => (isActive ? styles.active : undefined)}
      >
        {" "}
        <img src="/src/assets/FamiconsDocuments.svg" alt="Recursos" />
        Recursos
      </NavLink>
      <NavLink
        to="/Home/Tareas"
        className={({ isActive }) => (isActive ? styles.active : undefined)}
      >
        {" "}
        <img src="/src/assets/Fa7SolidTasks.svg" alt="Tareas" />
        Tareas
      </NavLink>
      <NavLink
        to="Configuracion"
        className={({ isActive }) => (isActive ? styles.active : undefined)}
      >
        {" "}
        <img
          src="/src/assets/MaterialSymbolsSettings.svg"
          alt="Configuracion"
        />
        Configuración
      </NavLink>
    </nav>
  );
}
export default Sidebar;
