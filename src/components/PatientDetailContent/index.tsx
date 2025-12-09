import { useState, useEffect } from "react";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
  ResponsiveContainer,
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
      } catch (error) {
        console.error("Error fetching patient stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPatientStats();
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
        <label>Diagnóstico:</label>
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
        <label>Notas Generales:</label>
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
    </div>
  );
}

export default PatientDetailContent;
