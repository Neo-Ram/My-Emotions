import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../services/supabaseClient";
import styles from "./Configuracion.module.css";

interface PsychologistProfile {
  full_name: string;
  specialty: string | null;
  invite_code: string;
}

function Configuracion() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<PsychologistProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;

      try {
        const { data, error: fetchError } = await supabase
          .from("psychologist_profiles")
          .select("full_name, specialty, invite_code")
          .eq("id", user.id)
          .single();

        if (fetchError) throw fetchError;
        setProfile(data);
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Error al cargar el perfil");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user]);

  const handleCopyCode = async () => {
    if (profile?.invite_code) {
      await navigator.clipboard.writeText(profile.invite_code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.top}>
          <h1>Configuración</h1>
          <p>Gestiona tu perfil y código de invitación</p>
        </div>
        <p>Cargando...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.top}>
          <h1>Configuración</h1>
          <p>Gestiona tu perfil y código de invitación</p>
        </div>
        <p>Error: {error}</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.top}>
        <h1>Configuración</h1>
        <p>Gestiona tu perfil y código de invitación</p>
      </div>

      <div className={styles.profileCard}>
        <div className={styles.avatarSection}>
          <img
            src="/avatarpsico.gif"
            alt="Avatar del psicólogo"
            className={styles.avatar}
          />
        </div>

        <div className={styles.infoSection}>
          <div className={styles.infoGroup}>
            <label>Nombre Completo</label>
            <p className={styles.infoValue}>{profile?.full_name}</p>
          </div>

          <div className={styles.infoGroup}>
            <label>Especialidad</label>
            <p className={styles.infoValue}>
              {profile?.specialty || "No especificada"}
            </p>
          </div>

          <div className={styles.infoGroup}>
            <label>Código de Invitación</label>
            <div className={styles.codeContainer}>
              <p className={styles.code}>{profile?.invite_code}</p>
              <button
                onClick={handleCopyCode}
                className={styles.copyButton}
                title="Copiar código"
              >
                {copiedCode ? "✓ Copiado" : "📋 Copiar"}
              </button>
            </div>
            <p className={styles.codeDescription}>
              Comparte este código con tus pacientes para que se registren
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Configuracion;
