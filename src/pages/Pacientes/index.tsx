import { useState, useEffect } from "react";
import styles from "./Pacientes.module.css";
import DetailModal from "../../components/DetailModal";
import PatientDetailContent from "../../components/PatientDetailContent";
import AssignmentModal from "../../components/AssignmentModal";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../services/supabaseClient";

type GravedadType = "blue" | "yellow" | "orange" | "red" | "gray" | "todos";

interface Paciente {
  id: string;
  nombre: string;
  diagnosis: string | null;
  gravedad: "blue" | "yellow" | "orange" | "red" | "gray";
  tareasAsignadas: number;
  tareasCompletadas: number;
  recursosAsignados: number;
  sentimentScore: number | null;
}

// Función para clasificar el sentiment score (1-100)
const classifySentiment = (
  averageScore: number | null
): { label: string; type: "blue" | "yellow" | "orange" | "red" | "gray" } => {
  if (averageScore === null) {
    return { label: "Sin datos", type: "gray" };
  }
  if (averageScore >= 80) {
    return { label: "Leve", type: "blue" };
  } else if (averageScore >= 60) {
    return { label: "Moderado", type: "yellow" };
  } else if (averageScore >= 40) {
    return { label: "Significativo", type: "orange" };
  } else {
    return { label: "Crítico", type: "red" };
  }
};

function Pacientes() {
  const { user } = useAuth();
  const [activeFilter, setActiveFilter] = useState<GravedadType>("todos");
  const [searchTerm, setSearchTerm] = useState("");
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isAssignmentModalOpen, setIsAssignmentModalOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Paciente | null>(null);
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPacientes = async () => {
      if (!user) return;

      try {
        // Consultar asignaciones del psicólogo actual incluyendo diagnosis
        const { data: assignments, error: assignmentsError } = await supabase
          .from("assignments")
          .select("id, patient_id, created_at, diagnosis")
          .eq("psychologist_id", user.id);

        if (assignmentsError) throw assignmentsError;

        if (!assignments || assignments.length === 0) {
          setPacientes([]);
          setLoading(false);
          return;
        }

        // Obtener detalles de cada paciente
        const pacientesData: Paciente[] = [];

        for (const assignment of assignments) {
          // Obtener nombre del paciente de la tabla users
          const { data: userData, error: userError } = await supabase
            .from("users")
            .select("full_name")
            .eq("id", assignment.patient_id)
            .single();

          if (userError) {
            console.error("Error fetching user:", userError);
            continue;
          }

          // Obtener sentiment score promedio de la tabla mood_tracker
          const { data: moodData, error: moodError } = await supabase
            .from("mood_tracker")
            .select("sentiment_score")
            .eq("user_id", assignment.patient_id);

          let averageScore: number | null = null;
          if (!moodError && moodData && moodData.length > 0) {
            const validScores = moodData.filter(
              (m) => m.sentiment_score !== null
            );
            if (validScores.length > 0) {
              averageScore =
                validScores.reduce(
                  (sum, m) => sum + (m.sentiment_score || 0),
                  0
                ) / validScores.length;
            }
          }

          // Obtener tareas asignadas y completadas
          const { data: assignedTasks, error: tasksError } = await supabase
            .from("patient_assigned_tasks")
            .select("id, is_completed")
            .eq("patient_id", assignment.patient_id);

          let tareasAsignadas = 0;
          let tareasCompletadas = 0;
          if (!tasksError && assignedTasks) {
            tareasAsignadas = assignedTasks.length;
            tareasCompletadas = assignedTasks.filter(
              (t) => t.is_completed
            ).length;
          }

          // Obtener recursos asignados
          const { data: assignedResources, error: resourcesError } =
            await supabase
              .from("patient_assigned_resources")
              .select("id")
              .eq("patient_id", assignment.patient_id);

          let recursosAsignados = 0;
          if (!resourcesError && assignedResources) {
            recursosAsignados = assignedResources.length;
          }

          const classification = classifySentiment(averageScore);

          pacientesData.push({
            id: assignment.patient_id,
            nombre: userData.full_name || "Sin nombre",
            diagnosis: assignment.diagnosis || null,
            gravedad: classification.type,
            tareasAsignadas,
            tareasCompletadas,
            recursosAsignados,
            sentimentScore: averageScore,
          });
        }

        setPacientes(pacientesData);
      } catch (error) {
        console.error("Error fetching patients:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPacientes();
  }, [user]);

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
      </div>

      <div className={styles.filterTabs}>
        <button
          className={activeFilter === "todos" ? styles.active : ""}
          onClick={() => setActiveFilter("todos")}
        >
          Todos
        </button>
        <button
          className={`${styles.gray} ${
            activeFilter === "gray" ? styles.active : ""
          }`}
          onClick={() => setActiveFilter("gray")}
        >
          ⚪ Sin datos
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

      {loading ? (
        <div className={styles.emptyState}>
          <p>Cargando pacientes...</p>
        </div>
      ) : filteredPacientes.length > 0 ? (
        <div className={styles.patientesList}>
          {filteredPacientes.map((paciente) => {
            return (
              <div
                key={paciente.id}
                className={`${styles.patientCard} ${styles[paciente.gravedad]}`}
              >
                <div className={styles.patientHeader}>
                  <h3 className={styles.patientName}>{paciente.nombre}</h3>
                  {paciente.diagnosis && (
                    <p className={styles.patientDescription}>
                      {paciente.diagnosis}
                    </p>
                  )}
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
                  <button
                    onClick={() => {
                      setSelectedPatient(paciente);
                      setIsDetailModalOpen(true);
                    }}
                  >
                    Ver detalles
                  </button>
                  <button
                    onClick={() => {
                      setSelectedPatient(paciente);
                      setIsAssignmentModalOpen(true);
                    }}
                  >
                    Asignar Recursos
                  </button>
                </div>
              </div>
            );
          })}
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
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedPatient(null);
        }}
      >
        {selectedPatient && (
          <PatientDetailContent
            patientId={selectedPatient.id}
            patientName={selectedPatient.nombre}
            diagnosis={selectedPatient.diagnosis}
            onClose={() => {
              setIsDetailModalOpen(false);
              setSelectedPatient(null);
            }}
          />
        )}
      </DetailModal>

      {/* Modal para asignar tareas y recursos */}
      {selectedPatient && (
        <AssignmentModal
          isOpen={isAssignmentModalOpen}
          patientId={selectedPatient.id}
          patientName={selectedPatient.nombre}
          onClose={() => {
            setIsAssignmentModalOpen(false);
          }}
          onSave={() => {
            // Recargar pacientes para actualizar contadores
            const fetchPacientes = async () => {
              if (!user) return;

              try {
                const { data: assignments, error: assignmentsError } =
                  await supabase
                    .from("assignments")
                    .select("id, patient_id, created_at, diagnosis")
                    .eq("psychologist_id", user.id);

                if (assignmentsError) throw assignmentsError;

                if (!assignments || assignments.length === 0) {
                  setPacientes([]);
                  return;
                }

                const pacientesData: Paciente[] = [];

                for (const assignment of assignments) {
                  const { data: userData, error: userError } = await supabase
                    .from("users")
                    .select("full_name")
                    .eq("id", assignment.patient_id)
                    .single();

                  if (userError) {
                    console.error("Error fetching user:", userError);
                    continue;
                  }

                  const { data: moodData, error: moodError } = await supabase
                    .from("mood_tracker")
                    .select("sentiment_score")
                    .eq("user_id", assignment.patient_id);

                  let averageScore: number | null = null;
                  if (!moodError && moodData && moodData.length > 0) {
                    const validScores = moodData.filter(
                      (m) => m.sentiment_score !== null
                    );
                    if (validScores.length > 0) {
                      averageScore =
                        validScores.reduce(
                          (sum, m) => sum + (m.sentiment_score || 0),
                          0
                        ) / validScores.length;
                    }
                  }

                  const { data: assignedTasks, error: tasksError } =
                    await supabase
                      .from("patient_assigned_tasks")
                      .select("id, is_completed")
                      .eq("patient_id", assignment.patient_id);

                  let tareasAsignadas = 0;
                  let tareasCompletadas = 0;
                  if (!tasksError && assignedTasks) {
                    tareasAsignadas = assignedTasks.length;
                    tareasCompletadas = assignedTasks.filter(
                      (t) => t.is_completed
                    ).length;
                  }

                  const { data: assignedResources, error: resourcesError } =
                    await supabase
                      .from("patient_assigned_resources")
                      .select("id")
                      .eq("patient_id", assignment.patient_id);

                  let recursosAsignados = 0;
                  if (!resourcesError && assignedResources) {
                    recursosAsignados = assignedResources.length;
                  }

                  const classification = classifySentiment(averageScore);

                  pacientesData.push({
                    id: assignment.patient_id,
                    nombre: userData.full_name || "Sin nombre",
                    diagnosis: assignment.diagnosis || null,
                    gravedad: classification.type,
                    tareasAsignadas,
                    tareasCompletadas,
                    recursosAsignados,
                    sentimentScore: averageScore,
                  });
                }

                setPacientes(pacientesData);
              } catch (error) {
                console.error("Error fetching patients:", error);
              }
            };

            fetchPacientes();
          }}
        />
      )}
    </div>
  );
}

export default Pacientes;
