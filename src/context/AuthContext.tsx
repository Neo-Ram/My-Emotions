import { createContext, useContext, useEffect, useState } from "react";
import { Session, User } from "@supabase/supabase-js";
import { supabase } from "../services/supabaseClient";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signUp: (
    email: string,
    password: string,
    fullName: string,
    specialty?: string
  ) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Función para generar código aleatorio de 6 caracteres
const generateInviteCode = (): string => {
  const characters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return code;
};

// Función para generar un código único (valida que no exista en la BD)
const generateUniqueInviteCode = async (): Promise<string> => {
  let inviteCode = generateInviteCode();
  let codeExists = true;

  while (codeExists) {
    // Verificar si el código ya existe en la base de datos
    const { data, error } = await supabase
      .from("psychologist_profiles")
      .select("invite_code")
      .eq("invite_code", inviteCode)
      .single();

    if (error && error.code === "PGRST116") {
      // PGRST116 significa que no se encontró el código (lo que queremos)
      codeExists = false;
    } else if (data) {
      // El código ya existe, generar uno nuevo
      inviteCode = generateInviteCode();
    } else if (error && error.code !== "PGRST116") {
      // Si hay otro error, lanzarlo
      throw error;
    }
  }

  return inviteCode;
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Obtener sesión actual
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Escuchar cambios de autenticación
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription?.unsubscribe();
  }, []);

  const signUp = async (
    email: string,
    password: string,
    fullName: string,
    specialty?: string
  ) => {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) throw authError;

    if (authData.user) {
      // Generar código de invitación único
      const inviteCode = await generateUniqueInviteCode();

      // Crear perfil en psychologist_profiles
      const { error: profileError } = await supabase
        .from("psychologist_profiles")
        .insert([
          {
            id: authData.user.id,
            full_name: fullName,
            specialty: specialty || null,
            invite_code: inviteCode,
          },
        ]);

      if (profileError) throw profileError;
    }
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  return (
    <AuthContext.Provider
      value={{ user, session, loading, signUp, signIn, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth debe ser usado dentro de AuthProvider");
  }
  return context;
}
