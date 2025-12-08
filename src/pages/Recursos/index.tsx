import { useState } from "react";
import styles from "./Recursos.module.css";
import DetailModal from "../../components/DetailModal";

function Recursos() {
  const [activeFilter, setActiveFilter] = useState("todos");
  const [searchTerm, setSearchTerm] = useState("");
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Datos de ejemplo
  const recursos = [
    {
      id: 1,
      title: "Técnicas de Respiración",
      description: "Ejercicios prácticos para manejar la ansiedad",
      category: "Libros",
      icon: "/src/assets/Fa7SolidTasks.svg",
    },
    {
      id: 2,
      title: "Meditación Guiada",
      description: "Videos de meditación de 10-20 minutos",
      category: "Videos",
      icon: "/src/assets/Fa7SolidTasks.svg",
    },
    {
      id: 3,
      title: "Gestión del Estrés",
      description: "Artículos sobre técnicas modernas",
      category: "Artículos",
      icon: "/src/assets/Fa7SolidTasks.svg",
    },
  ];

  const filteredRecursos = recursos.filter((recurso) => {
    const matchesSearch = recurso.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesFilter =
      activeFilter === "todos" ||
      recurso.category.toLowerCase() === activeFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className={styles.container}>
      <div className={styles.top}>
        <h1>Recursos</h1>
        <p>Agrega, elimina o modifica recursos asignables a tus pacientes</p>
      </div>

      <div className={styles.submenu}>
        <input
          type="text"
          placeholder="Buscar recurso..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button>+ Agregar Recurso</button>
      </div>

      <div className={styles.filterTabs}>
        <button
          className={activeFilter === "todos" ? styles.active : ""}
          onClick={() => setActiveFilter("todos")}
        >
          Todos
        </button>
        <button
          className={activeFilter === "libros" ? styles.active : ""}
          onClick={() => setActiveFilter("libros")}
        >
          📚 Libros
        </button>
        <button
          className={activeFilter === "videos" ? styles.active : ""}
          onClick={() => setActiveFilter("videos")}
        >
          🎥 Videos
        </button>
        <button
          className={activeFilter === "artículos" ? styles.active : ""}
          onClick={() => setActiveFilter("artículos")}
        >
          📄 Artículos
        </button>
      </div>

      <div className={styles.resourcesList}>
        {filteredRecursos.map((recurso) => (
          <div key={recurso.id} className={styles.resourcesCard}>
            <h3>{recurso.title}</h3>
            <p>{recurso.description}</p>
            <div className={styles.category}>
              <span
                className={`${styles.categoryBadge} ${
                  styles[recurso.category.toLowerCase()]
                }`}
              >
                <img src={recurso.icon} alt={recurso.category} />
                {recurso.category}
              </span>
            </div>
            <div className={styles.options}>
              <button onClick={() => setIsDetailModalOpen(true)}>Editar</button>
              <button>Eliminar</button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal dinamico: se muestra cuando isDetailModalOpen es true */}
      <DetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
      >
        {/* Aqui va lo que quieras mostrar dentro del modal */}
        <h2>Editar Recurso</h2>
        <p>Pon aqui el formulario o contenido que necesites</p>
      </DetailModal>
    </div>
  );
}

export default Recursos;
