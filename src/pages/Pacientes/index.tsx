import { useState } from "react";
import styles from "./Pacientes.module.css";
import DetailModal from "../../components/DetailModal";

type GravedadType = "blue" | "yellow" | "orange" | "red" | "todos";

interface Paciente {
  id: number;
  nombre: string;
  descripcion: string;
  gravedad: "blue" | "yellow" | "orange" | "red";
  tareasAsignadas: number;
  tareasCompletadas: number;
  recursosAsignados: number;
}

function Pacientes() {
  const [activeFilter, setActiveFilter] = useState<GravedadType>("todos");
  const [searchTerm, setSearchTerm] = useState("");
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Datos de ejemplo
  const pacientes: Paciente[] = [
    {
      id: 1,
      nombre: "Juan Pérez",
      descripcion: "Paciente con ansiedad leve",
      gravedad: "blue",
      tareasAsignadas: 5,
      tareasCompletadas: 3,
      recursosAsignados: 2,
    },
    {
      id: 2,
      nombre: "María López",
      descripcion: "Paciente con estrés moderado",
      gravedad: "yellow",
      tareasAsignadas: 8,
      tareasCompletadas: 6,
      recursosAsignados: 4,
    },
    {
      id: 3,
      nombre: "Carlos García",
      descripcion: "Paciente con depresión significativa",
      gravedad: "orange",
      tareasAsignadas: 10,
      tareasCompletadas: 4,
      recursosAsignados: 6,
    },
    {
      id: 4,
      nombre: "Ana Rodríguez",
      descripcion: "Paciente en crisis emocional",
      gravedad: "red",
      tareasAsignadas: 7,
      tareasCompletadas: 1,
      recursosAsignados: 5,
    },
  ];

  const filteredPacientes = pacientes.filter((paciente) => {
    const matchesSearch = paciente.nombre
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesFilter =
      activeFilter === "todos" || paciente.gravedad === activeFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className={styles.container}>
      <div className={styles.top}>
        <h1>Pacientes</h1>
        <p>Administra y da seguimiento a tus pacientes</p>
      </div>

      <div className={styles.submenu}>
        <input
          type="text"
          placeholder="Buscar paciente por nombre..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button>➕ Agregar Paciente</button>
      </div>

      <div className={styles.filterTabs}>
        <button
          className={activeFilter === "todos" ? styles.active : ""}
          onClick={() => setActiveFilter("todos")}
        >
          Todos
        </button>
        <button
          className={`${styles.blue} ${
            activeFilter === "blue" ? styles.active : ""
          }`}
          onClick={() => setActiveFilter("blue")}
        >
          🔵 Leve
        </button>
        <button
          className={`${styles.yellow} ${
            activeFilter === "yellow" ? styles.active : ""
          }`}
          onClick={() => setActiveFilter("yellow")}
        >
          🟡 Moderado
        </button>
        <button
          className={`${styles.orange} ${
            activeFilter === "orange" ? styles.active : ""
          }`}
          onClick={() => setActiveFilter("orange")}
        >
          🟠 Significativo
        </button>
        <button
          className={`${styles.red} ${
            activeFilter === "red" ? styles.active : ""
          }`}
          onClick={() => setActiveFilter("red")}
        >
          🔴 Crítico
        </button>
      </div>

      {filteredPacientes.length > 0 ? (
        <div className={styles.patientesList}>
          {filteredPacientes.map((paciente) => (
            <div
              key={paciente.id}
              className={`${styles.patientCard} ${styles[paciente.gravedad]}`}
            >
              <div className={styles.patientHeader}>
                <h3 className={styles.patientName}>{paciente.nombre}</h3>
                <p className={styles.patientDescription}>
                  {paciente.descripcion}
                </p>
              </div>

              <div className={styles.patientStats}>
                <div className={styles.statItem}>
                  <span>📋</span>
                  <span>
                    {paciente.tareasCompletadas}/{paciente.tareasAsignadas}{" "}
                    tareas completadas
                  </span>
                </div>
                <div className={styles.statItem}>
                  <span>📚</span>
                  <span>{paciente.recursosAsignados} recursos asignados</span>
                </div>
              </div>

              <div className={styles.patientActions}>
                <button onClick={() => setIsDetailModalOpen(true)}>
                  Ver detalles
                </button>
                <button onClick={() => setIsDetailModalOpen(true)}>
                  Asignar Recursos
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className={styles.emptyState}>
          <p>
            No se encontraron pacientes que coincidan con tu búsqueda o filtro.
          </p>
        </div>
      )}

      {/* Modal dinamico para ver detalles o asignar recursos */}
      <DetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
      >
        <h2>Detalles del Paciente</h2>
        <p>Pon aqui el formulario o contenido que necesites</p>
      </DetailModal>
    </div>
  );
}

export default Pacientes;
