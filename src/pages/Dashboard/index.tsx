import styles from "./Dashboard.module.css";

function Dashboard() {
  const stats = [
    {
      label: "Total Pacientes",
      value: "24",
      description: "5 nuevos este mes",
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
  ];

  const recentPacientes = [
    {
      id: 1,
      nombre: "Juan Pérez",
      gravedad: "Leve",
      gravedad_tipo: "blue",
    },
    {
      id: 2,
      nombre: "María López",
      gravedad: "Moderado",
      gravedad_tipo: "yellow",
    },
    {
      id: 3,
      nombre: "Carlos García",
      gravedad: "Significativo",
      gravedad_tipo: "orange",
    },
    {
      id: 4,
      nombre: "Ana Rodríguez",
      gravedad: "Crítico",
      gravedad_tipo: "red",
    },
  ];

  return (
    <div className={styles.container}>
      <div className={styles.top}>
        <h1>Dashboard</h1>
        <p>Resumen general de tus pacientes y actividades</p>
      </div>

      {/* Tarjetas de Estadísticas y Gráfica */}
      <div className={styles.statsGrid}>
        {stats.map((stat, index) => (
          <div
            key={index}
            className={`${styles.statCard} ${styles[stat.type]}`}
          >
            <p className={styles.statLabel}>{stat.label}</p>
            <p className={styles.statValue}>{stat.value}</p>
            <p className={styles.statDescription}>{stat.description}</p>
          </div>
        ))}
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
