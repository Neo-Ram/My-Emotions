import { useState, useEffect } from "react";
import styles from "./Recursos.module.css";
import DetailModal from "../../components/DetailModal";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../services/supabaseClient";

type CategoryType = "Libros" | "Videos" | "Artículos";
type FilterType = "todos" | "libros" | "videos" | "artículos";

interface Recurso {
  id: string;
  title: string;
  description: string;
  category: CategoryType;
  url?: string;
}

function Recursos() {
  const { user } = useAuth();
  const [activeFilter, setActiveFilter] = useState<FilterType>("todos");
  const [searchTerm, setSearchTerm] = useState("");
  const [recursos, setRecursos] = useState<Recurso[]>([]);
  const [loading, setLoading] = useState(true);

  // Estados para el modal
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [selectedResourceForEdit, setSelectedResourceForEdit] =
    useState<Recurso | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Libros" as CategoryType,
    url: "",
  });

  // Cargar recursos al montar el componente
  useEffect(() => {
    if (user?.id) {
      fetchRecursos();
    }
  }, [user?.id]);

  const fetchRecursos = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("resource_library")
        .select("*")
        .eq("psychologist_id", user?.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      setRecursos(data || []);
    } catch (error) {
      console.error("Error fetching resources:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateOrUpdateResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id || !formData.title.trim()) return;

    try {
      setIsCreating(true);

      if (selectedResourceForEdit) {
        // Modo edición: actualizar recurso existente
        const { error } = await supabase
          .from("resource_library")
          .update({
            title: formData.title,
            description: formData.description,
            category: formData.category,
            url: formData.url,
          })
          .eq("id", selectedResourceForEdit.id);

        if (error) throw error;
      } else {
        // Modo creación: insertar nuevo recurso
        const { error } = await supabase.from("resource_library").insert([
          {
            psychologist_id: user.id,
            title: formData.title,
            description: formData.description,
            category: formData.category,
            url: formData.url,
          },
        ]);

        if (error) throw error;
      }

      // Limpiar formulario y cerrar modal
      setFormData({ title: "", description: "", category: "Libros", url: "" });
      setSelectedResourceForEdit(null);
      setIsDetailModalOpen(false);

      // Recargar recursos
      await fetchRecursos();
    } catch (error) {
      console.error(
        selectedResourceForEdit
          ? "Error updating resource:"
          : "Error creating resource:",
        error
      );
      alert(
        selectedResourceForEdit
          ? "Error al actualizar el recurso"
          : "Error al crear el recurso"
      );
    } finally {
      setIsCreating(false);
    }
  };

  const handleEditClick = (recurso: Recurso) => {
    setSelectedResourceForEdit(recurso);
    setFormData({
      title: recurso.title,
      description: recurso.description,
      category: recurso.category,
      url: recurso.url || "",
    });
    setIsDetailModalOpen(true);
  };

  const handleDeleteResource = async (resourceId: string) => {
    if (!confirm("¿Estás seguro de que quieres eliminar este recurso?")) return;

    try {
      const { error } = await supabase
        .from("resource_library")
        .delete()
        .eq("id", resourceId);

      if (error) throw error;

      // Recargar recursos
      await fetchRecursos();
    } catch (error) {
      console.error("Error deleting resource:", error);
      alert("Error al eliminar el recurso");
    }
  };

  const getCategoryIcon = (category: CategoryType): string => {
    const icons: Record<CategoryType, string> = {
      Libros: "📚",
      Videos: "🎥",
      Artículos: "📄",
    };
    return icons[category];
  };

  const filteredRecursos = recursos.filter((recurso) => {
    const matchesSearch =
      recurso.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      recurso.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter =
      activeFilter === "todos" ||
      recurso.category.toLowerCase() === activeFilter;
    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return (
      <div className={styles.container}>
        <h1>Cargando recursos...</h1>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.top}>
        <h1>Recursos</h1>
        <p>Agrega, elimina o modifica recursos asignables a tus pacientes</p>
      </div>

      <div className={styles.submenu}>
        <input
          type="text"
          placeholder="Buscar recurso..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button
          className={styles.addButton}
          onClick={() => {
            setSelectedResourceForEdit(null);
            setFormData({
              title: "",
              description: "",
              category: "Libros",
              url: "",
            });
            setIsDetailModalOpen(true);
          }}
        >
          + Agregar Recurso
        </button>
      </div>

      <div className={styles.filterTabs}>
        <button
          className={activeFilter === "todos" ? styles.active : ""}
          onClick={() => setActiveFilter("todos")}
        >
          Todos
        </button>
        <button
          className={activeFilter === "libros" ? styles.active : ""}
          onClick={() => setActiveFilter("libros")}
        >
          📚 Libros
        </button>
        <button
          className={activeFilter === "videos" ? styles.active : ""}
          onClick={() => setActiveFilter("videos")}
        >
          🎥 Videos
        </button>
        <button
          className={activeFilter === "artículos" ? styles.active : ""}
          onClick={() => setActiveFilter("artículos")}
        >
          📄 Artículos
        </button>
      </div>

      {filteredRecursos.length > 0 ? (
        <div className={styles.resourcesList}>
          {filteredRecursos.map((recurso) => (
            <div key={recurso.id} className={styles.resourcesCard}>
              <h3>{recurso.title}</h3>
              <p>{recurso.description}</p>
              <div className={styles.category}>
                <span
                  className={`${styles.categoryBadge} ${
                    styles[recurso.category.toLowerCase()]
                  }`}
                >
                  {getCategoryIcon(recurso.category)} {recurso.category}
                </span>
              </div>
              {recurso.url && (
                <a
                  href={recurso.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.resourceLink}
                >
                  Ver recurso →
                </a>
              )}
              <div className={styles.options}>
                <button onClick={() => handleEditClick(recurso)}>Editar</button>
                <button onClick={() => handleDeleteResource(recurso.id)}>
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className={styles.emptyState}>
          <p>
            No se encontraron recursos que coincidan con tu búsqueda o filtro.
          </p>
        </div>
      )}

      {/* Modal para crear/editar recurso */}
      <DetailModal
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setFormData({
            title: "",
            description: "",
            category: "Libros",
            url: "",
          });
          setSelectedResourceForEdit(null);
        }}
      >
        <div className={styles.modalHeader}>
          <h2>
            {selectedResourceForEdit ? "Editar Recurso" : "Nuevo Recurso"}
          </h2>
          <p>
            {selectedResourceForEdit
              ? "Modifica los detalles del recurso"
              : "Crea un recurso para asignar a tus pacientes"}
          </p>
        </div>

        <form onSubmit={handleCreateOrUpdateResource} className={styles.form}>
          <div className={styles.formGroup}>
            <label htmlFor="title">Título del recurso *</label>
            <input
              id="title"
              type="text"
              placeholder="Ej: Técnicas de Respiración"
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
              placeholder="Describe el recurso en detalle..."
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              rows={4}
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="url">URL del recurso</label>
            <input
              id="url"
              type="url"
              placeholder="Ej: https://youtube.com/watch?v=..."
              value={formData.url}
              onChange={(e) =>
                setFormData({ ...formData, url: e.target.value })
              }
            />
          </div>

          <div className={styles.formGroup}>
            <label>Categoría *</label>
            <div className={styles.categoryOptions}>
              <label
                className={`${styles.categoryLabel} ${
                  formData.category === "Libros" ? styles.active : ""
                }`}
              >
                <input
                  type="radio"
                  name="category"
                  value="Libros"
                  checked={formData.category === "Libros"}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      category: e.target.value as CategoryType,
                    })
                  }
                />
                <span>📚 Libros</span>
              </label>
              <label
                className={`${styles.categoryLabel} ${
                  formData.category === "Videos" ? styles.active : ""
                }`}
              >
                <input
                  type="radio"
                  name="category"
                  value="Videos"
                  checked={formData.category === "Videos"}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      category: e.target.value as CategoryType,
                    })
                  }
                />
                <span>🎥 Videos</span>
              </label>
              <label
                className={`${styles.categoryLabel} ${
                  formData.category === "Artículos" ? styles.active : ""
                }`}
              >
                <input
                  type="radio"
                  name="category"
                  value="Artículos"
                  checked={formData.category === "Artículos"}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      category: e.target.value as CategoryType,
                    })
                  }
                />
                <span>📄 Artículos</span>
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
                ? selectedResourceForEdit
                  ? "Actualizando..."
                  : "Creando..."
                : selectedResourceForEdit
                ? "Actualizar recurso"
                : "Crear recurso"}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsDetailModalOpen(false);
                setFormData({
                  title: "",
                  description: "",
                  category: "Libros",
                  url: "",
                });
                setSelectedResourceForEdit(null);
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

export default Recursos;
