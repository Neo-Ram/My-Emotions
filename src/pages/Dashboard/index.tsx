import styles from './Dashboard.module.css'
function Dashboard() {
    return (
        
        <div className={styles.container}>
            <div className={styles.top}>
                <h1>Dashboard</h1>
                <p>Resumen general de tus pacientes</p>
            </div>
            <div className={styles.boxes}>
                <div className={styles.box}>Caja 1</div>
                <div className={styles.box2}>Caja 2</div>
                <div className={styles.box3}>Caja 3</div>
            </div>
        </div>
        // Ocupo agregar graficas y demas componentes despues
        // Puedes usar librerias como recharts o chartjs
        // Realmente no se si se ocupe un dashboard
        // Me estoy quemando la cabeza dioquis
    )
}
export default Dashboard