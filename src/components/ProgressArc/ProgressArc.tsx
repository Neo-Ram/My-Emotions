interface ProgressArcProps {
  completed: number;
  total: number;
}

export function ProgressArc({ completed, total }: ProgressArcProps) {
  const percentage = (completed / total) * 100;
  const circumference = 2 * Math.PI * 45; // radio de 45
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "15px",
      }}
    >
      <svg width="150" height="100" viewBox="0 0 150 100">
        {/* Semicírculo de fondo */}
        <path
          d="M 20 80 A 45 45 0 0 1 130 80"
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="8"
          strokeLinecap="round"
        />
        {/* Semicírculo de progreso */}
        <path
          d="M 20 80 A 45 45 0 0 1 130 80"
          fill="none"
          stroke="#3b82f6"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: "stroke-dashoffset 0.5s ease",
            transformOrigin: "75px 75px",
          }}
        />
      </svg>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: "24px", fontWeight: "700", color: "#3a3a3a" }}>
          {completed}
        </div>
        <div style={{ fontSize: "12px", color: "#999" }}>
          de {total} tareas ({Math.round(percentage)}%)
        </div>
      </div>
    </div>
  );
}
