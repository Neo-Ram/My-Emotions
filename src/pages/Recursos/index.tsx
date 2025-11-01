import styles from "./Recursos.module.css";
function Recursos() {
  return (
    <div className={styles.container}>
      <div className={styles.top}>
        <h1>Recursos</h1>
        <p>Agrega, elimina o modifica recursos asignables a tus pacientes</p>
      </div>
      <div className={styles.submenu}>
        <button>+</button>
        <input type="text" placeholder="Buscar recurso..." />
        <select aria-placeholder="Opciones">
          <option value="todos">Todos</option>
          <option value="opcion1">Opción 1</option>
          <option value="opcion2">Opción 2</option>
        </select>
        <div className={styles.resourcesList}>
          <h2>Todos / Libros / Videos / articulos</h2>
          <div className={styles.recursoCard}>
            <h3>Recurso 1</h3>
            <p>Descripcion del recurso</p>
            <p>
              <img src="/src/assets/Fa7SolidTasks.svg" alt="iconoLibro" />{" "}
              categoria
            </p>
            <div className={styles.options}>
              <button>Editar</button>
              <button>Asignar</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Recursos;
