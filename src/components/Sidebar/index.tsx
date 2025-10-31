import { NavLink } from "react-router-dom"
import styles from './Sidebar.module.css'
function Sidebar() {
    return (
        <nav className={styles.sidebar}>
            <p>Aqui habra una imagen</p>
            <NavLink to="Dashboard"
                className={({ isActive }) => isActive ? styles.active : undefined}>Inicio</NavLink>
            <NavLink to="Pacientes"
                className={({ isActive }) => isActive ? styles.active : undefined}>Pacientes</NavLink>
            <NavLink to="Recursos"
                className={({ isActive }) => isActive ? styles.active : undefined}>Recursos</NavLink>
            <NavLink to="Tareas"
                className={({ isActive }) => isActive ? styles.active : undefined}>Tareas</NavLink>
        </nav>
    )
}
export default Sidebar