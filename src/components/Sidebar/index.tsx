import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import styles from "./Sidebar.module.css";

function Sidebar() {
  const navigate = useNavigate();
  const { signOut } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut();
      navigate("/");
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    }
  };

  return (
    <nav className={styles.sidebar}>
      <img src="/vibrauralogin.gif" alt="Vibraura" />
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
        Configuración
      </NavLink>
      <button onClick={handleLogout} className={styles.logoutButton}>
        <img src="/src/assets/SolarLogout2Linear.svg" alt="Logout" />
        Cerrar sesión
      </button>
    </nav>
  );
}
export default Sidebar;
