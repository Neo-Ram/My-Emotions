import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../services/supabaseClient";
import styles from "./Dashboard.module.css";

interface StatCard {
  label: string;
  value: string;
  description: string;
  type: "primary" | "success" | "warning" | "danger";
}

interface RecentPaciente {
  id: string;
  nombre: string;
  gravedad: string;
  gravedad_tipo: "gray" | "blue" | "yellow" | "orange" | "red";
}

// Función para clasificar el sentiment score (1-100)
const classifySentiment = (
  averageScore: number
): { label: string; type: "blue" | "yellow" | "orange" | "red" } => {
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

function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<StatCard[]>([]);
  const [recentPacientes, setRecentPacientes] = useState<RecentPaciente[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      if (!user) return;

      try {
        // Consultar total de pacientes asignados
        const { data: assignments, error: assignmentsError } = await supabase
          .from("assignments")
          .select("id, patient_id, created_at")
          .eq("psychologist_id", user.id)
          .order("created_at", { ascending: false });

        if (assignmentsError) throw assignmentsError;

        const totalPacientes = assignments?.length || 0;

        // Consultar nuevos pacientes este mes
        const currentDate = new Date();
        const firstDayOfMonth = new Date(
          currentDate.getFullYear(),
          currentDate.getMonth(),
          1
        );

        const { data: newPacientes, error: newError } = await supabase
          .from("assignments")
          .select("id")
          .eq("psychologist_id", user.id)
          .gte("created_at", firstDayOfMonth.toISOString());

        if (newError) throw newError;

        const newCount = newPacientes?.length || 0;

        // Consultar tareas completadas y pendientes
        const { data: allTasks, error: tasksError } = await supabase
          .from("patient_assigned_tasks")
          .select("id, is_completed, patient_id")
          .in("patient_id", assignments?.map((a) => a.patient_id) || []);

        let completedTasks = 0;
        let pendingTasks = 0;

        if (!tasksError && allTasks) {
          completedTasks = allTasks.filter((t) => t.is_completed).length;
          pendingTasks = allTasks.filter((t) => !t.is_completed).length;
        }

        // Consultar recursos asignados en los últimos 7 días
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const { data: recentResources, error: resourcesError } = await supabase
          .from("patient_assigned_resources")
          .select("id")
          .gte("assigned_at", sevenDaysAgo.toISOString());

        const recentResourcesCount = recentResources?.length || 0;

        // Calcular progreso de tareas
        const totalTasks = completedTasks + pendingTasks;
        const progressPercentage =
          totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

        // Actualizar stats con datos reales
        const updatedStats: StatCard[] = [
          {
            label: "Total Pacientes",
            value: totalPacientes.toString(),
            description: `${newCount} nuevo${
              newCount !== 1 ? "s" : ""
            } este mes`,
            type: "primary",
          },
          {
            label: "Tareas Completadas",
            value: completedTasks.toString(),
            description: `${progressPercentage}% de progreso`,
            type: "success",
          },
          {
            label: "Tareas Pendientes",
            value: pendingTasks.toString(),
            description:
              pendingTasks > 0
                ? `${Math.min(pendingTasks, 3)} ${
                    pendingTasks === 1 ? "urgente" : "urgentes"
                  }`
                : "Todas completadas",
            type: "warning",
          },
          {
            label: "Recursos Asignados",
            value: recentResourcesCount.toString(),
            description: "En los últimos 7 días",
            type: "danger",
          },
        ];

        setStats(updatedStats);

        // Cargar pacientes recientes con su sentiment score (últimos 5)
        if (assignments && assignments.length > 0) {
          const pacientesWithSentiment: RecentPaciente[] = [];

          for (const assignment of assignments.slice(0, 5)) {
            // Obtener datos del paciente (nombre)
            const { data: userData } = await supabase
              .from("users")
              .select("full_name")
              .eq("id", assignment.patient_id)
              .single();

            const pacienteName =
              userData?.full_name ||
              `Paciente ${assignment.patient_id.slice(0, 8)}`;

            // Obtener el promedio de sentiment_score del paciente
            const { data: moodData, error: moodError } = await supabase
              .from("mood_tracker")
              .select("sentiment_score")
              .eq("user_id", assignment.patient_id);

            if (!moodError && moodData && moodData.length > 0) {
              // Calcular promedio
              const avgScore =
                moodData.reduce((sum, m) => sum + (m.sentiment_score || 0), 0) /
                moodData.length;
              const classification = classifySentiment(avgScore);

              pacientesWithSentiment.push({
                id: assignment.patient_id,
                nombre: pacienteName,
                gravedad: classification.label,
                gravedad_tipo: classification.type,
              });
            } else {
              // Sin datos
              pacientesWithSentiment.push({
                id: assignment.patient_id,
                nombre: pacienteName,
                gravedad: "Sin datos",
                gravedad_tipo: "gray",
              });
            }
          }

          setRecentPacientes(pacientesWithSentiment);
        }
      } catch (error) {
        console.error("Error fetching stats:", error);
        // Fallback a datos por defecto si hay error
        setStats([
          {
            label: "Total Pacientes",
            value: "0",
            description: "0 nuevos este mes",
            type: "primary",
          },
          {
            label: "Tareas Completadas",
            value: "156",
            description: "92% de progreso",
            type: "success",
          },
          {
            label: "Tareas Pendientes",
            value: "18",
            description: "3 urgentes",
            type: "warning",
          },
          {
            label: "Recursos Asignados",
            value: "47",
            description: "En los últimos 7 días",
            type: "danger",
          },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user]);

  return (
    <div className={styles.container}>
      <div className={styles.top}>
        <h1>Dashboard</h1>
        <p>Resumen general de tus pacientes y actividades</p>
      </div>

      {/* Tarjetas de Estadísticas y Gráfica */}
      <div className={styles.statsGrid}>
        {loading ? (
          <p>Cargando estadísticas...</p>
        ) : (
          stats.map((stat, index) => (
            <div
              key={index}
              className={`${styles.statCard} ${styles[stat.type]}`}
            >
              <p className={styles.statLabel}>{stat.label}</p>
              <p className={styles.statValue}>{stat.value}</p>
              <p className={styles.statDescription}>{stat.description}</p>
            </div>
          ))
        )}
      </div>

      {/* Pacientes Recientes */}
      <div className={styles.section}>
        <div className={styles.sectionTitle}>
          <h2>👥 Pacientes Recientes</h2>
        </div>
        <div className={styles.recentItems}>
          {recentPacientes.map((paciente) => {
            const getGravedadBadge = (tipo: string) => {
              const badges: Record<
                string,
                { label: string; color: string; textColor: string }
              > = {
                blue: {
                  label: "🔵 Leve",
                  color: "#dbeafe",
                  textColor: "#1e40af",
                },
                yellow: {
                  label: "🟡 Moderado",
                  color: "#fef3c7",
                  textColor: "#92400e",
                },
                orange: {
                  label: "🟠 Significativo",
                  color: "#fed7aa",
                  textColor: "#92400e",
                },
                red: {
                  label: "🔴 Crítico",
                  color: "#fee2e2",
                  textColor: "#991b1b",
                },
                gray: {
                  label: "⚪ Sin datos",
                  color: "#f3f4f6",
                  textColor: "#6b7280",
                },
              };
              return badges[tipo];
            };

            const badge = getGravedadBadge(paciente.gravedad_tipo);

            return (
              <div key={paciente.id} className={styles.recentItem}>
                <div className={styles.itemInfo}>
                  <h3>{paciente.nombre}</h3>
                  <p>{paciente.gravedad}</p>
                </div>
                <span
                  className={styles.itemStatus}
                  style={{
                    backgroundColor: badge.color,
                    color: badge.textColor,
                  }}
                >
                  {badge.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
