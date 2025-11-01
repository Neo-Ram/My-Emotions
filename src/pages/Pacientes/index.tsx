import styles from './Pacientes.module.css'
function Pacientes() {
    return (
        <div className={styles.container}>
            <div className={styles.top}>
                <h1>Pacientes</h1>
                <p>Administra los pacientes</p>
            </div>
        </div>
    )
}

export default Pacientes