import { useState, useEffect } from "react";
import styles from "./AssignmentModal.module.css";
import DetailModal from "../DetailModal";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../services/supabaseClient";

type TabType = "tareas" | "recursos";

interface Tarea {
  id: string;
  title: string;
  description: string;
  priority: "Recomendada" | "Obligatoria" | "Crítica";
}

interface Recurso {
  id: string;
  title: string;
  description: string;
  category: "Libros" | "Videos" | "Artículos";
}

interface AssignmentModalProps {
  isOpen: boolean;
  patientId: string;
  patientName: string;
  onClose: () => void;
  onSave?: () => void;
}

function AssignmentModal({
  isOpen,
  patientId,
  patientName,
  onClose,
  onSave,
}: AssignmentModalProps) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>("tareas");
  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [recursos, setRecursos] = useState<Recurso[]>([]);
  const [selectedTareas, setSelectedTareas] = useState<Set<string>>(new Set());
  const [selectedRecursos, setSelectedRecursos] = useState<Set<string>>(
    new Set()
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Cargar tareas, recursos y asignaciones actuales
  useEffect(() => {
    if (isOpen && user?.id) {
      loadData();
    }
  }, [isOpen, user?.id]);

  const loadData = async () => {
    try {
      setLoading(true);

      // Cargar tareas de la biblioteca
      const { data: tareasData, error: tareasError } = await supabase
        .from("task_library")
        .select("*")
        .eq("psychologist_id", user?.id);

      if (tareasError) throw tareasError;
      setTareas(tareasData || []);

      // Cargar recursos de la biblioteca
      const { data: recursosData, error: recursosError } = await supabase
        .from("resource_library")
        .select("*")
        .eq("psychologist_id", user?.id);

      if (recursosError) throw recursosError;
      setRecursos(recursosData || []);

      // Cargar asignaciones actuales del paciente
      const { data: assignedTareas, error: assignedTareasError } =
        await supabase
          .from("patient_assigned_tasks")
          .select("task_library_id")
          .eq("patient_id", patientId);

      if (assignedTareasError) throw assignedTareasError;
      setSelectedTareas(
        new Set(assignedTareas?.map((t) => t.task_library_id) || [])
      );

      const { data: assignedRecursos, error: assignedRecursosError } =
        await supabase
          .from("patient_assigned_resources")
          .select("resource_library_id")
          .eq("patient_id", patientId);

      if (assignedRecursosError) throw assignedRecursosError;
      setSelectedRecursos(
        new Set(assignedRecursos?.map((r) => r.resource_library_id) || [])
      );
    } catch (error) {
      console.error("Error loading data:", error);
      alert("Error al cargar datos");
    } finally {
      setLoading(false);
    }
  };

  const toggleTarea = (tareaId: string) => {
    const newSelected = new Set(selectedTareas);
    if (newSelected.has(tareaId)) {
      newSelected.delete(tareaId);
    } else {
      newSelected.add(tareaId);
    }
    setSelectedTareas(newSelected);
  };

  const toggleRecurso = (recursoId: string) => {
    const newSelected = new Set(selectedRecursos);
    if (newSelected.has(recursoId)) {
      newSelected.delete(recursoId);
    } else {
      newSelected.add(recursoId);
    }
    setSelectedRecursos(newSelected);
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      // Obtener asignaciones actuales
      const { data: currentTareas } = await supabase
        .from("patient_assigned_tasks")
        .select("id, task_library_id")
        .eq("patient_id", patientId);

      const { data: currentRecursos } = await supabase
        .from("patient_assigned_resources")
        .select("id, resource_library_id")
        .eq("patient_id", patientId);

      // Determinar qué eliminar
      const tasksToDelete = (currentTareas || [])
        .filter((t) => !selectedTareas.has(t.task_library_id))
        .map((t) => t.id);

      const recursosToDelete = (currentRecursos || [])
        .filter((r) => !selectedRecursos.has(r.resource_library_id))
        .map((r) => r.id);

      // Determinar qué agregar
      const currentTareaIds = new Set(
        (currentTareas || []).map((t) => t.task_library_id)
      );
      const tasksToAdd = Array.from(selectedTareas).filter(
        (t) => !currentTareaIds.has(t)
      );

      const currentRecursoIds = new Set(
        (currentRecursos || []).map((r) => r.resource_library_id)
      );
      const recursosToAdd = Array.from(selectedRecursos).filter(
        (r) => !currentRecursoIds.has(r)
      );

      // Ejecutar eliminaciones
      if (tasksToDelete.length > 0) {
        const { error } = await supabase
          .from("patient_assigned_tasks")
          .delete()
          .in("id", tasksToDelete);
        if (error) throw error;
      }

      if (recursosToDelete.length > 0) {
        const { error } = await supabase
          .from("patient_assigned_resources")
          .delete()
          .in("id", recursosToDelete);
        if (error) throw error;
      }

      // Ejecutar inserciones
      if (tasksToAdd.length > 0) {
        const { error } = await supabase.from("patient_assigned_tasks").insert(
          tasksToAdd.map((taskId) => ({
            patient_id: patientId,
            task_library_id: taskId,
          }))
        );
        if (error) throw error;
      }

      if (recursosToAdd.length > 0) {
        const { error } = await supabase
          .from("patient_assigned_resources")
          .insert(
            recursosToAdd.map((recursoId) => ({
              patient_id: patientId,
              resource_library_id: recursoId,
            }))
          );
        if (error) throw error;
      }

      // Cerrar modal y llamar callback
      onClose();
      if (onSave) {
        onSave();
      }
    } catch (error) {
      console.error("Error saving assignments:", error);
      alert("Error al guardar asignaciones");
    } finally {
      setSaving(false);
    }
  };

  const getPriorityIcon = (priority: string): string => {
    const icons: Record<string, string> = {
      Recomendada: "💡",
      Obligatoria: "📋",
      Crítica: "🔴",
    };
    return icons[priority] || "•";
  };

  const getCategoryIcon = (category: string): string => {
    const icons: Record<string, string> = {
      Libros: "📚",
      Videos: "🎥",
      Artículos: "📄",
    };
    return icons[category] || "•";
  };

  return (
    <DetailModal isOpen={isOpen} onClose={onClose}>
      <div className={styles.modalHeader}>
        <h2>Asignar a {patientName}</h2>
        <p>Selecciona tareas y recursos para este paciente</p>
      </div>

      <div className={styles.tabsContainer}>
        <button
          className={`${styles.tab} ${
            activeTab === "tareas" ? styles.active : ""
          }`}
          onClick={() => setActiveTab("tareas")}
        >
          TAREAS
        </button>
        <button
          className={`${styles.tab} ${
            activeTab === "recursos" ? styles.active : ""
          }`}
          onClick={() => setActiveTab("recursos")}
        >
          RECURSOS
        </button>
      </div>

      <div className={styles.contentArea}>
        {loading ? (
          <p>Cargando...</p>
        ) : activeTab === "tareas" ? (
          <div className={styles.itemsList}>
            {tareas.length > 0 ? (
              tareas.map((tarea) => (
                <label key={tarea.id} className={styles.itemCheckbox}>
                  <input
                    type="checkbox"
                    checked={selectedTareas.has(tarea.id)}
                    onChange={() => toggleTarea(tarea.id)}
                  />
                  <span className={styles.itemContent}>
                    <span className={styles.itemTitle}>
                      {getPriorityIcon(tarea.priority)} {tarea.title}
                    </span>
                    <span className={styles.itemMeta}>({tarea.priority})</span>
                    {tarea.description && (
                      <span className={styles.itemDescription}>
                        {tarea.description}
                      </span>
                    )}
                  </span>
                </label>
              ))
            ) : (
              <p className={styles.emptyMessage}>No hay tareas disponibles</p>
            )}
          </div>
        ) : (
          <div className={styles.itemsList}>
            {recursos.length > 0 ? (
              recursos.map((recurso) => (
                <label key={recurso.id} className={styles.itemCheckbox}>
                  <input
                    type="checkbox"
                    checked={selectedRecursos.has(recurso.id)}
                    onChange={() => toggleRecurso(recurso.id)}
                  />
                  <span className={styles.itemContent}>
                    <span className={styles.itemTitle}>
                      {getCategoryIcon(recurso.category)} {recurso.title}
                    </span>
                    <span className={styles.itemMeta}>
                      ({recurso.category})
                    </span>
                    {recurso.description && (
                      <span className={styles.itemDescription}>
                        {recurso.description}
                      </span>
                    )}
                  </span>
                </label>
              ))
            ) : (
              <p className={styles.emptyMessage}>No hay recursos disponibles</p>
            )}
          </div>
        )}
      </div>

      <div className={styles.formActions}>
        <button
          className={styles.cancelBtn}
          onClick={onClose}
          disabled={saving}
        >
          Cancelar
        </button>
        <button
          className={styles.saveBtn}
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? "Guardando..." : "Guardar Cambios"}
        </button>
      </div>
    </DetailModal>
  );
}

export default AssignmentModal;
