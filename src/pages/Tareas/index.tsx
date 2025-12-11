import { useState, useEffect } from "react";
import styles from "./Tareas.module.css";
import DetailModal from "../../components/DetailModal";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../services/supabaseClient";

type TipoType = "todas" | "Recomendada" | "Obligatoria" | "Crítica";
type PriorityType = "Recomendada" | "Obligatoria" | "Crítica";

interface Tarea {
  id: string;
  title: string;
  description: string;
  priority: PriorityType;
}

function Tareas() {
  const { user } = useAuth();
  const [activeFilter, setActiveFilter] = useState<TipoType>("todas");
  const [searchTerm, setSearchTerm] = useState("");
  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [loading, setLoading] = useState(true);

  // Estados para el modal de nueva tarea
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [selectedTaskForEdit, setSelectedTaskForEdit] = useState<Tarea | null>(
    null
  );
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "Recomendada" as PriorityType,
  });

  // Cargar tareas al montar el componente
  useEffect(() => {
    if (user?.id) {
      fetchTareas();
    }
  }, [user?.id]);

  const fetchTareas = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("task_library")
        .select("*")
        .eq("psychologist_id", user?.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      setTareas(data || []);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id || !formData.title.trim()) return;

    try {
      setIsCreating(true);

      if (selectedTaskForEdit) {
        // Modo edición: actualizar tarea existente
        const { error } = await supabase
          .from("task_library")
          .update({
            title: formData.title,
            description: formData.description,
            priority: formData.priority,
          })
          .eq("id", selectedTaskForEdit.id);

        if (error) throw error;
      } else {
        // Modo creación: insertar nueva tarea
        const { error } = await supabase.from("task_library").insert([
          {
            psychologist_id: user.id,
            title: formData.title,
            description: formData.description,
            priority: formData.priority,
          },
        ]);

        if (error) throw error;
      }

      // Limpiar formulario y cerrar modal
      setFormData({ title: "", description: "", priority: "Recomendada" });
      setSelectedTaskForEdit(null);
      setIsModalOpen(false);

      // Recargar tareas
      await fetchTareas();
    } catch (error) {
      console.error(
        selectedTaskForEdit ? "Error updating task:" : "Error creating task:",
        error
      );
      alert(
        selectedTaskForEdit
          ? "Error al actualizar la tarea"
          : "Error al crear la tarea"
      );
    } finally {
      setIsCreating(false);
    }
  };

  const handleEditClick = (tarea: Tarea) => {
    setSelectedTaskForEdit(tarea);
    setFormData({
      title: tarea.title,
      description: tarea.description,
      priority: tarea.priority,
    });
    setIsModalOpen(true);
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!confirm("¿Estás seguro de que quieres eliminar esta tarea?")) return;

    try {
      const { error } = await supabase
        .from("task_library")
        .delete()
        .eq("id", taskId);

      if (error) throw error;

      // Recargar tareas
      await fetchTareas();
    } catch (error) {
      console.error("Error deleting task:", error);
      alert("Error al eliminar la tarea");
    }
  };

  const getPriorityLabel = (priority: PriorityType): string => {
    const labels: Record<PriorityType, string> = {
      Recomendada: "💡 Recomendada",
      Obligatoria: "📋 Obligatoria",
      Crítica: "🔴 Crítica",
    };
    return labels[priority];
  };

  const getPriorityStyle = (priority: PriorityType): string => {
    const styleMap: Record<PriorityType, string> = {
      Recomendada: "recomendada",
      Obligatoria: "obligatoria",
      Crítica: "critica",
    };
    return styleMap[priority];
  };

  // Filtrar tareas
  const filteredTareas = tareas.filter((tarea) => {
    const matchesFilter =
      activeFilter === "todas" || tarea.priority === activeFilter;
    const matchesSearch =
      tarea.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tarea.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  if (loading) {
    return (
      <div className={styles.container}>
        <h1>Cargando tareas...</h1>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.top}>
        <h1>Tareas</h1>
        <p>Crea y gestiona tareas para asignar a tus pacientes</p>
      </div>

      <div className={styles.submenu}>
        <input
          type="text"
          placeholder="Buscar tareas..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button
          className={styles.addButton}
          onClick={() => setIsModalOpen(true)}
        >
          + Agregar Tarea
        </button>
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
            activeFilter === "Recomendada" ? styles.active : ""
          }`}
          onClick={() => setActiveFilter("Recomendada")}
        >
          🔵 Recomendada
        </button>
        <button
          className={`${styles.yellow} ${
            activeFilter === "Obligatoria" ? styles.active : ""
          }`}
          onClick={() => setActiveFilter("Obligatoria")}
        >
          🟡 Obligatoria
        </button>
        <button
          className={`${styles.red} ${
            activeFilter === "Crítica" ? styles.active : ""
          }`}
          onClick={() => setActiveFilter("Crítica")}
        >
          🔴 Crítica
        </button>
      </div>

      {/* Lista de tareas */}
      {filteredTareas.length > 0 ? (
        <div className={styles.tasksList}>
          {filteredTareas.map((tarea) => (
            <div
              key={tarea.id}
              className={`${styles.taskCard} ${
                styles[getPriorityStyle(tarea.priority)]
              }`}
            >
              <div className={styles.taskHeader}>
                <h3 className={styles.taskTitle}>{tarea.title}</h3>
                <p className={styles.taskDescription}>{tarea.description}</p>
              </div>

              <div className={styles.taskFooter}>
                <span
                  className={`${styles.taskStatus} ${
                    styles[getPriorityStyle(tarea.priority)]
                  }`}
                >
                  {getPriorityLabel(tarea.priority)}
                </span>
              </div>

              <div className={styles.taskActions}>
                <button
                  className={styles.editBtn}
                  onClick={() => handleEditClick(tarea)}
                >
                  Editar
                </button>
                <button
                  className={styles.deleteBtn}
                  onClick={() => handleDeleteTask(tarea.id)}
                >
                  Eliminar
                </button>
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

      {/* Modal para crear nueva tarea */}
      <DetailModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setFormData({ title: "", description: "", priority: "Recomendada" });
          setSelectedTaskForEdit(null);
        }}
      >
        <div className={styles.modalHeader}>
          <h2>{selectedTaskForEdit ? "Editar Tarea" : "Nueva Tarea"}</h2>
          <p>
            {selectedTaskForEdit
              ? "Modifica los detalles de la tarea"
              : "Crea una tarea para asignar a tus pacientes"}
          </p>
        </div>

        <form onSubmit={handleCreateTask} className={styles.form}>
          <div className={styles.formGroup}>
            <label htmlFor="title">Título de la tarea *</label>
            <input
              id="title"
              type="text"
              placeholder="Ej: Ejercicio de respiración"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="description">Descripción</label>
            <textarea
              id="description"
              placeholder="Describe en detalle qué debe hacer el paciente..."
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              rows={4}
            />
          </div>

          <div className={styles.formGroup}>
            <label>Tipo de tarea *</label>
            <div className={styles.priorityOptions}>
              <label
                className={`${styles.priorityLabel} ${
                  formData.priority === "Recomendada" ? styles.active : ""
                }`}
              >
                <input
                  type="radio"
                  name="priority"
                  value="Recomendada"
                  checked={formData.priority === "Recomendada"}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      priority: e.target.value as PriorityType,
                    })
                  }
                />
                <span>💡 Recomendada</span>
              </label>
              <label
                className={`${styles.priorityLabel} ${
                  formData.priority === "Obligatoria" ? styles.active : ""
                }`}
              >
                <input
                  type="radio"
                  name="priority"
                  value="Obligatoria"
                  checked={formData.priority === "Obligatoria"}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      priority: e.target.value as PriorityType,
                    })
                  }
                />
                <span>📋 Obligatoria</span>
              </label>
              <label
                className={`${styles.priorityLabel} ${
                  formData.priority === "Crítica" ? styles.active : ""
                }`}
              >
                <input
                  type="radio"
                  name="priority"
                  value="Crítica"
                  checked={formData.priority === "Crítica"}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      priority: e.target.value as PriorityType,
                    })
                  }
                />
                <span>🔴 Crítica</span>
              </label>
            </div>
          </div>

          <div className={styles.formActions}>
            <button
              type="submit"
              disabled={isCreating}
              className={styles.submitBtn}
            >
              {isCreating
                ? selectedTaskForEdit
                  ? "Actualizando..."
                  : "Creando..."
                : selectedTaskForEdit
                ? "Actualizar tarea"
                : "Crear tarea"}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsModalOpen(false);
                setFormData({
                  title: "",
                  description: "",
                  priority: "Recomendada",
                });
                setSelectedTaskForEdit(null);
              }}
              className={styles.cancelBtn}
            >
              Cancelar
            </button>
          </div>
        </form>
      </DetailModal>
    </div>
  );
}

export default Tareas;
