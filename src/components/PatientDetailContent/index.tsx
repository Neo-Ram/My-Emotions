import { useState, useEffect } from "react";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Line,
} from "recharts";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../services/supabaseClient";
import styles from "./PatientDetailContent.module.css";

interface PatientStats {
  stat_sleep: number;
  stat_anxiety: number;
  stat_energy: number;
  stat_social: number;
  stat_mood: number;
}

interface MoodEntry {
  decimalTime: number;
  displayTime: string;
  score: number;
  reason?: string;
}

interface PatientDetailContentProps {
  patientId: string;
  patientName: string;
  diagnosis: string | null;
  onClose: () => void;
}

function PatientDetailContent({
  patientId,
  patientName,
  diagnosis: initialDiagnosis,
  onClose,
}: PatientDetailContentProps) {
  const { user } = useAuth();
  const [diagnosis, setDiagnosis] = useState(initialDiagnosis || "");
  const [diagnosisDirty, setDiagnosisDirty] = useState(false);
  const [recommendation, setRecommendation] = useState("");
  const [recommendationDirty, setRecommendationDirty] = useState(false);
  const [stats, setStats] = useState<PatientStats>({
    stat_sleep: 50,
    stat_anxiety: 50,
    stat_energy: 50,
    stat_social: 50,
    stat_mood: 50,
  });
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [moodData, setMoodData] = useState<MoodEntry[]>([]);
  const [monthlyData, setMonthlyData] = useState<any[]>([]);
  const [currentMonthName, setCurrentMonthName] = useState("");
  const [daysInCurrentMonth, setDaysInCurrentMonth] = useState(30);
  const [criticalEntries, setCriticalEntries] = useState<any[]>([]);

  // Función para obtener el color basado en el score
  const getColorFromScore = (score: number): string => {
    if (score <= 20) {
      return "#FF0000"; // Rojo
    } else if (score <= 40) {
      return "#FF9900"; // Naranja
    } else if (score <= 60) {
      return "#FFFF00"; // Amarillo
    } else if (score <= 80) {
      return "#0066FF"; // Azul
    } else {
      return "#00CC00"; // Verde
    }
  };

  // Custom tooltip for mood tracker chart
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const isDaily = data.displayTime !== undefined; // Daily data tiene displayTime
      const label = isDaily ? `Hora: ${data.displayTime}` : `Día: ${data.day}`;

      return (
        <div
          style={{
            backgroundColor: "#fff",
            padding: "10px",
            border: "1px solid #ccc",
            borderRadius: "8px",
          }}
        >
          <p style={{ fontWeight: "bold", margin: 0 }}>{label}</p>
          <p style={{ margin: 0, color: getColorFromScore(data.score) }}>
            Score: {data.score}%
          </p>
          {data.reason && (
            <p style={{ fontSize: "12px", color: "#666", marginTop: 5 }}>
              "{data.reason}"
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  useEffect(() => {
    const fetchPatientStats = async () => {
      try {
        // Obtener el registro más reciente de stats del paciente
        const { data: statsData, error: statsError } = await supabase
          .from("patient_stats_history")
          .select("*")
          .eq("patient_id", patientId)
          .order("created_at", { ascending: false })
          .limit(1)
          .single();

        if (statsError && statsError.code !== "PGRST116") {
          // PGRST116 es "no rows returned"
          throw statsError;
        }

        if (statsData) {
          const statsObj: PatientStats = {
            stat_sleep: statsData.stat_sleep || 50,
            stat_anxiety: statsData.stat_anxiety || 50,
            stat_energy: statsData.stat_energy || 50,
            stat_social: statsData.stat_social || 50,
            stat_mood: statsData.stat_mood || 50,
          };
          setStats(statsObj);
          setNotes(statsData.notes || "");
        }

        // Obtener la recomendación desde assignments
        if (user?.id) {
          const { data: assignmentData, error: assignmentError } =
            await supabase
              .from("assignments")
              .select("recommendation")
              .eq("psychologist_id", user.id)
              .eq("patient_id", patientId)
              .single();

          if (assignmentError && assignmentError.code !== "PGRST116") {
            throw assignmentError;
          }

          if (assignmentData?.recommendation) {
            setRecommendation(assignmentData.recommendation);
          }
        }
      } catch (error) {
        console.error("Error fetching patient stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPatientStats();
  }, [patientId, user?.id]);

  // Obtener datos del mood tracker del día de hoy
  useEffect(() => {
    const fetchMoodData = async () => {
      try {
        const today = new Date();
        const todayStart = new Date(
          today.getFullYear(),
          today.getMonth(),
          today.getDate()
        ).toISOString();
        const todayEnd = new Date(
          today.getFullYear(),
          today.getMonth(),
          today.getDate() + 1
        ).toISOString();

        const { data: moodEntries, error: moodError } = await supabase
          .from("mood_tracker")
          .select("created_at, sentiment_score, reason")
          .eq("user_id", patientId)
          .gte("created_at", todayStart)
          .lt("created_at", todayEnd)
          .order("created_at", { ascending: true });

        if (moodError) throw moodError;

        if (moodEntries && moodEntries.length > 0) {
          // Transformamos cada registro a un formato que la gráfica numérica entienda
          const formattedData = moodEntries.map((entry) => {
            const date = new Date(entry.created_at);

            // Usamos UTC para mantener tu corrección de horario anterior
            const hour = date.getUTCHours();
            const minute = date.getUTCMinutes();

            // CONVERSIÓN MÁGICA: Hora Decimal (ej: 13:30 -> 13.5)
            // Esto permite que el punto se dibuje a la mitad de la hora
            const decimalTime = hour + minute / 60;

            // Formateamos la hora bonita para el Tooltip (ej: "13:05")
            const timeString = `${hour.toString().padStart(2, "0")}:${minute
              .toString()
              .padStart(2, "0")}`;

            return {
              decimalTime: decimalTime,
              displayTime: timeString,
              score: entry.sentiment_score,
              reason: entry.reason,
            };
          });

          setMoodData(formattedData);
        } else {
          setMoodData([]);
        }
      } catch (error) {
        console.error("Error fetching mood data:", error);
      }
    };

    fetchMoodData();
  }, [patientId]);

  // Obtener datos del DIARIO (diary_entries) del mes actual
  useEffect(() => {
    const fetchMonthlyData = async () => {
      try {
        const today = new Date();
        const currentMonth = today.getMonth();
        const currentYear = today.getFullYear();

        // Configurar textos
        const monthName = today.toLocaleString("es-MX", { month: "long" });
        setCurrentMonthName(
          monthName.charAt(0).toUpperCase() + monthName.slice(1)
        );

        const lastDayOfCurrentMonth = new Date(
          currentYear,
          currentMonth + 1,
          0
        );
        const totalDays = lastDayOfCurrentMonth.getDate();
        setDaysInCurrentMonth(totalDays);

        // Definimos las fechas en formato texto simple YYYY-MM-DD
        // Esto es clave porque tu columna entry_date es tipo DATE, no TIMESTAMP
        const firstDayStr = new Date(currentYear, currentMonth, 1)
          .toISOString()
          .split("T")[0];
        const lastDayStr = lastDayOfCurrentMonth.toISOString().split("T")[0];

        // --- CAMBIO CLAVE AQUÍ ---
        const { data: entries, error } = await supabase
          .from("diary_entries")
          .select("entry_date, sentiment_score") // Pedimos entry_date en vez de created_at
          .eq("user_id", patientId)
          .gte("entry_date", firstDayStr) // Filtramos por la fecha del diario
          .lte("entry_date", lastDayStr);

        if (error) throw error;

        // Agrupar por día
        const groupedByDay: { [key: number]: number[] } = {};

        if (entries) {
          entries.forEach((entry) => {
            // entry.entry_date viene como "2025-12-05"
            // Le agregamos "T00:00" para que el new Date no se confunda con la zona horaria
            const date = new Date(entry.entry_date + "T00:00:00");
            const day = date.getDate();

            if (!groupedByDay[day]) groupedByDay[day] = [];
            groupedByDay[day].push(entry.sentiment_score);
          });
        }

        // Rellenar array
        const monthlyArray = [];
        for (let day = 1; day <= totalDays; day++) {
          const scores = groupedByDay[day] || [];
          const avgScore =
            scores.length > 0
              ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
              : null;

          monthlyArray.push({
            day: day,
            score: avgScore,
          });
        }

        setMonthlyData(monthlyArray);
      } catch (error) {
        console.error("Error fetching monthly data:", error);
      }
    };

    fetchMonthlyData();
  }, [patientId]);

  // Obtener entradas críticas del diario (score <= 20)
  useEffect(() => {
    const fetchCriticalEntries = async () => {
      try {
        const { data: entries, error } = await supabase
          .from("diary_entries")
          .select("id, entry_date, title, content, sentiment_score")
          .eq("user_id", patientId)
          .lte("sentiment_score", 20)
          .order("entry_date", { ascending: false })
          .limit(10); // Límite de 10 entradas críticas más recientes

        if (error) throw error;

        setCriticalEntries(entries || []);
      } catch (error) {
        console.error("Error fetching critical entries:", error);
      }
    };

    fetchCriticalEntries();
  }, [patientId]);

  const handleDiagnosisBlur = async () => {
    if (!diagnosisDirty) return;

    try {
      // Actualizar el diagnóstico en la tabla assignments
      const { error } = await supabase
        .from("assignments")
        .update({ diagnosis })
        .eq("patient_id", patientId);

      if (error) throw error;

      setDiagnosisDirty(false);
    } catch (error) {
      console.error("Error updating diagnosis:", error);
      alert("Error al actualizar el diagnóstico");
    }
  };

  const handleRecommendationBlur = async () => {
    if (!recommendationDirty) return;

    try {
      // Actualizar la recomendación en la tabla assignments
      const { error } = await supabase
        .from("assignments")
        .update({ recommendation })
        .eq("patient_id", patientId);

      if (error) throw error;

      setRecommendationDirty(false);
    } catch (error) {
      console.error("Error updating recommendation:", error);
      alert("Error al actualizar la recomendación");
    }
  };

  const handleStatChange = (stat: keyof PatientStats, value: number) => {
    setStats((prev) => ({
      ...prev,
      [stat]: value,
    }));
  };

  const handleSaveChanges = async () => {
    setSaving(true);
    try {
      if (!user) {
        alert("Error: Usuario no autenticado");
        return;
      }

      const { error } = await supabase.from("patient_stats_history").insert([
        {
          patient_id: patientId,
          psychologist_id: user.id,
          stat_sleep: stats.stat_sleep,
          stat_anxiety: stats.stat_anxiety,
          stat_energy: stats.stat_energy,
          stat_social: stats.stat_social,
          stat_mood: stats.stat_mood,
          notes,
        },
      ]);

      if (error) throw error;

      alert("Cambios guardados correctamente");
    } catch (error) {
      console.error("Error saving stats:", error);
      alert("Error al guardar los cambios");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        Cargando información del paciente...
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Encabezado con nombre del paciente */}
      <div className={styles.header}>
        <h2>{patientName}</h2>
      </div>

      {/* Sección de diagnóstico */}
      <div className={styles.diagnosisSection}>
        <label style={{ fontWeight: "bold" }}>Diagnóstico:</label>
        <textarea
          value={diagnosis}
          onChange={(e) => {
            setDiagnosis(e.target.value);
            setDiagnosisDirty(true);
          }}
          onBlur={handleDiagnosisBlur}
          placeholder="Ingresa o edita el diagnóstico..."
          className={styles.diagnosisInput}
        />
      </div>

      {/* Sección de Radar Chart con Sliders */}
      <div className={styles.evaluationSection}>
        {/* Radar Chart a la izquierda */}
        <div className={styles.radarContainer}>
          <h3>Evaluación Visual</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart
              data={[
                {
                  name: "Sueño",
                  value: stats.stat_sleep,
                  fullMark: 100,
                },
                {
                  name: "Ansiedad",
                  value: stats.stat_anxiety,
                  fullMark: 100,
                },
                {
                  name: "Energía",
                  value: stats.stat_energy,
                  fullMark: 100,
                },
                {
                  name: "Social",
                  value: stats.stat_social,
                  fullMark: 100,
                },
                {
                  name: "Ánimo",
                  value: stats.stat_mood,
                  fullMark: 100,
                },
              ]}
            >
              <PolarGrid
                strokeDasharray="0"
                stroke="#e5e7eb"
                radialLines={true}
              />
              <PolarAngleAxis dataKey="name" tick={{ fontSize: 12 }} />
              <PolarRadiusAxis angle={90} domain={[0, 100]} tick={false} />
              <Radar
                name="Evaluación Actual"
                dataKey="value"
                stroke="#a78bfa"
                fill="#d8b4fe"
                fillOpacity={0.7}
              />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Sliders a la derecha */}
        <div className={styles.slidersContainer}>
          <h3>Ajusta los valores</h3>

          <div className={styles.statsGrid}>
            {/* Sleep */}
            <div className={styles.statControl}>
              <label>Calidad del Sueño</label>
              <div className={styles.sliderContainer}>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={stats.stat_sleep}
                  onChange={(e) =>
                    handleStatChange("stat_sleep", parseInt(e.target.value))
                  }
                  className={styles.slider}
                />
                <span className={styles.value}>{stats.stat_sleep}</span>
              </div>
            </div>

            {/* Anxiety */}
            <div className={styles.statControl}>
              <label>Nivel de Ansiedad</label>
              <div className={styles.sliderContainer}>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={stats.stat_anxiety}
                  onChange={(e) =>
                    handleStatChange("stat_anxiety", parseInt(e.target.value))
                  }
                  className={styles.slider}
                />
                <span className={styles.value}>{stats.stat_anxiety}</span>
              </div>
            </div>

            {/* Energy */}
            <div className={styles.statControl}>
              <label>Energía / Motivación</label>
              <div className={styles.sliderContainer}>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={stats.stat_energy}
                  onChange={(e) =>
                    handleStatChange("stat_energy", parseInt(e.target.value))
                  }
                  className={styles.slider}
                />
                <span className={styles.value}>{stats.stat_energy}</span>
              </div>
            </div>

            {/* Social */}
            <div className={styles.statControl}>
              <label>Interacción Social</label>
              <div className={styles.sliderContainer}>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={stats.stat_social}
                  onChange={(e) =>
                    handleStatChange("stat_social", parseInt(e.target.value))
                  }
                  className={styles.slider}
                />
                <span className={styles.value}>{stats.stat_social}</span>
              </div>
            </div>

            {/* Mood */}
            <div className={styles.statControl}>
              <label>Estado de Ánimo</label>
              <div className={styles.sliderContainer}>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={stats.stat_mood}
                  onChange={(e) =>
                    handleStatChange("stat_mood", parseInt(e.target.value))
                  }
                  className={styles.slider}
                />
                <span className={styles.value}>{stats.stat_mood}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sección de Notas */}
      <div className={styles.section}>
        <label style={{ fontWeight: "bold" }}>Notas Generales:</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Agrega notas adicionales sobre el paciente..."
          className={styles.notesInput}
        />
      </div>

      {/* Botones de acción */}
      <div className={styles.actions}>
        <button
          onClick={handleSaveChanges}
          disabled={saving}
          className={styles.saveButton}
        >
          {saving ? "Guardando..." : "Guardar Cambios"}
        </button>
        <button onClick={onClose} className={styles.closeButton}>
          Cerrar
        </button>
      </div>

      {/* Sección de Mood Tracker */}
      <div className={styles.moodTrackerSection}>
        <h2>Historial de Mood Tracker - Hoy</h2>

        {moodData && moodData.length > 0 ? (
          <div className={styles.moodTrackerChart}>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart
                data={moodData}
                margin={{ top: 5, right: 30, left: 50, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="decimalTime"
                  type="number"
                  domain={[0, 24]}
                  tickCount={25}
                  interval={0}
                  allowDataOverflow={true}
                  tick={{ fontSize: 10 }}
                  tickFormatter={(hour) => `${Math.floor(hour)}:00`}
                />
                <YAxis
                  domain={[0, 100]}
                  ticks={[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="linear"
                  dataKey="score"
                  stroke="#a78bfa"
                  strokeWidth={2}
                  connectNulls={true}
                  dot={(props) => {
                    const { cx, cy, payload } = props;
                    // Solo renderizar punto si hay dato
                    if (payload.score === null) {
                      return null;
                    }
                    return (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={6}
                        fill={getColorFromScore(payload.score)}
                        stroke="#fff"
                        strokeWidth={2}
                      />
                    );
                  }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className={styles.noDataMessage}>
            No hay registros de Mood Tracker para hoy.
          </p>
        )}

        <div className={styles.recommendationSection}>
          <label
            htmlFor="recommendation"
            className={styles.label}
            style={{ fontWeight: "bold" }}
          >
            Recomendación para el paciente:
          </label>
          <textarea
            id="recommendation"
            className={styles.recommendationInput}
            value={recommendation}
            onChange={(e) => {
              setRecommendation(e.target.value);
              setRecommendationDirty(true);
            }}
            onBlur={handleRecommendationBlur}
            placeholder="Escribe una recomendación basada en el análisis del mood tracker..."
            spellCheck="false"
          />
        </div>

        <div className={styles.moodTrackerSection}>
          <h3 className={styles.sectionTitle}>Historial Diario</h3>

          <div className={styles.moodTrackerChart}>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart
                data={monthlyData}
                margin={{ top: 10, right: 30, left: 20, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />

                <XAxis
                  dataKey="day"
                  type="number"
                  domain={[1, daysInCurrentMonth]}
                  tickCount={daysInCurrentMonth}
                  interval={0}
                  allowDataOverflow={true}
                  tick={{ fontSize: 10 }}
                  label={{
                    value: currentMonthName,
                    position: "insideBottom",
                    offset: -5,
                    style: { fontWeight: "bold", fill: "#666" },
                  }}
                />

                <YAxis
                  domain={[0, 100]}
                  ticks={[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]}
                  tick={{ fontSize: 10 }}
                />

                <Tooltip content={<CustomTooltip />} />

                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#a78bfa"
                  strokeWidth={3}
                  connectNulls={true}
                  dot={(props) => {
                    const { cx, cy, payload } = props;
                    if (payload.score === null) return null;
                    return (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={5}
                        fill={getColorFromScore(payload.score)}
                        stroke="#fff"
                        strokeWidth={2}
                      />
                    );
                  }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Entradas Críticas */}
          {criticalEntries.length > 0 && (
            <div className={styles.criticalEntriesSection}>
              <h3 className={styles.criticalTitle}>
                ⚠️ Entradas Críticas (Score ≤ 20%)
              </h3>
              <div className={styles.entriesList}>
                {criticalEntries.map((entry) => (
                  <div key={entry.id} className={styles.entryCard}>
                    <div className={styles.entryHeader}>
                      <h4 className={styles.entryTitle}>
                        {entry.title || "Sin título"}
                      </h4>
                      <span className={styles.entryDate}>
                        {new Date(entry.entry_date).toLocaleDateString(
                          "es-MX",
                          {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          }
                        )}
                      </span>
                    </div>
                    <p className={styles.entryContent}>{entry.content}</p>
                    <div className={styles.entryScore}>
                      <span className={styles.scoreLabel}>Score:</span>
                      <span
                        className={styles.scoreValue}
                        style={{
                          color: getColorFromScore(entry.sentiment_score),
                        }}
                      >
                        {entry.sentiment_score}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default PatientDetailContent;
