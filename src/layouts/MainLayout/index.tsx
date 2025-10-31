import { Outlet } from "react-router-dom"
import Sidebar from "../../components/Sidebar"
import styles from './MainLayout.module.css'
function MainLayout() {
    return (
        <div className={styles.container}>
            <Sidebar />
            <div className={styles.content}>
                <Outlet />
            </div>
        </div>
    )
}
export default MainLayout