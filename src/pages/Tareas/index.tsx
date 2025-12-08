import { useState } from "react";
import styles from "./Tareas.module.css";
import DetailModal from "../../components/DetailModal";

type TipoType = "todas" | "recomendada" | "obligatoria" | "critica";

interface Tarea {
  id: number;
  titulo: string;
  descripcion: string;
  tipo: "recomendada" | "obligatoria" | "critica";
}

function Tareas() {
  const [activeFilter, setActiveFilter] = useState<TipoType>("todas");
  const [searchTerm, setSearchTerm] = useState("");
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Datos de ejemplo
  const tareas: Tarea[] = [
    {
      id: 1,
      titulo: "Ejercicio de respiración",
      descripcion:
        "Realizar 5 minutos de ejercicios de respiración diafragmática",
      tipo: "recomendada",
    },
    {
      id: 2,
      titulo: "Diario emocional",
      descripcion: "Registrar emociones y eventos del día en el diario",
      tipo: "obligatoria",
    },
    {
      id: 3,
      titulo: "Meditación guiada",
      descripcion: "Completar sesión de meditación de 10 minutos",
      tipo: "recomendada",
    },
    {
      id: 4,
      titulo: "Seguimiento de salud mental",
      descripcion: "Completar evaluación semanal de bienestar",
      tipo: "critica",
    },
    {
      id: 5,
      titulo: "Lectura de autoayuda",
      descripcion: "Leer capítulo 3 del libro recomendado",
      tipo: "obligatoria",
    },
  ];

  const filteredTareas = tareas.filter((tarea) => {
    const matchesSearch = tarea.titulo
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesFilter =
      activeFilter === "todas" || tarea.tipo === activeFilter;
    return matchesSearch && matchesFilter;
  });

  const getTipoLabel = (tipo: string) => {
    switch (tipo) {
      case "recomendada":
        return "💡 Recomendada";
      case "obligatoria":
        return "📋 Obligatoria";
      case "critica":
        return "🔴 Crítica";
      default:
        return tipo;
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.top}>
        <h1>Tareas</h1>
        <p>Crea y gestiona tareas para asignar a tus pacientes</p>
      </div>

      <div className={styles.submenu}>
        <input
          type="text"
          placeholder="Buscar tarea..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button>➕ Nueva Tarea</button>
      </div>

      <div className={styles.filterTabs}>
        <button
          className={activeFilter === "todas" ? styles.active : ""}
          onClick={() => setActiveFilter("todas")}
        >
          Todas
        </button>
        <button
          className={`${styles.blue} ${
            activeFilter === "recomendada" ? styles.active : ""
          }`}
          onClick={() => setActiveFilter("recomendada")}
        >
          🔵 Recomendada
        </button>
        <button
          className={`${styles.yellow} ${
            activeFilter === "obligatoria" ? styles.active : ""
          }`}
          onClick={() => setActiveFilter("obligatoria")}
        >
          🟡 Obligatoria
        </button>
        <button
          className={`${styles.red} ${
            activeFilter === "critica" ? styles.active : ""
          }`}
          onClick={() => setActiveFilter("critica")}
        >
          🔴 Crítica
        </button>
      </div>

      {filteredTareas.length > 0 ? (
        <div className={styles.tasksList}>
          {filteredTareas.map((tarea) => (
            <div
              key={tarea.id}
              className={`${styles.taskCard} ${styles[tarea.tipo]}`}
            >
              <div className={styles.taskHeader}>
                <h3 className={styles.taskTitle}>{tarea.titulo}</h3>
                <p className={styles.taskDescription}>{tarea.descripcion}</p>
                <span className={`${styles.taskStatus} ${styles[tarea.tipo]}`}>
                  {getTipoLabel(tarea.tipo)}
                </span>
              </div>

              <div className={styles.taskActions}>
                <button onClick={() => setIsDetailModalOpen(true)}>
                  Editar
                </button>
                <button>Eliminar</button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className={styles.emptyState}>
          <p>
            No se encontraron tareas que coincidan con tu búsqueda o filtro.
          </p>
        </div>
      )}

      {/* Modal dinamico para editar tareas */}
      <DetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
      >
        <h2>Editar Tarea</h2>
        <p>Pon aqui el formulario o contenido que necesites</p>
      </DetailModal>
    </div>
  );
}

export default Tareas;
