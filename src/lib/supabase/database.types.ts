export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ProfileGoal = "emagrecer" | "ganhar massa" | "condicionamento";
export type ProfileLevel = "iniciante" | "intermediario" | "avancado";

export interface Database {
  public: {
    CompositeTypes: Record<string, never>;
    Enums: Record<string, never>;
    Functions: Record<string, never>;
    Tables: {
      checkins: {
        Row: {
          completed_at: string;
          created_at: string;
          day_number: number;
          id: number;
          plan_id: number;
          treino_realizado: string;
          user_id: string;
        };
        Insert: {
          completed_at?: string;
          created_at?: string;
          day_number: number;
          id?: number;
          plan_id: number;
          treino_realizado: string;
          user_id: string;
        };
        Relationships: [
          {
            columns: ["plan_id"];
            foreignKeyName: "checkins_plan_user_fk";
            isOneToOne: false;
            referencedColumns: ["id"];
            referencedRelation: "plans";
          },
          {
            columns: ["user_id"];
            foreignKeyName: "checkins_user_id_fkey";
            isOneToOne: false;
            referencedColumns: ["id"];
            referencedRelation: "profiles";
          },
        ];
        Update: {
          completed_at?: string;
          created_at?: string;
          day_number?: number;
          id?: number;
          plan_id?: number;
          treino_realizado?: string;
          user_id?: string;
        };
      };
      plans: {
        Row: {
          created_at: string;
          data_inicio: string | null;
          descricao: string;
          duracao_dias: number;
          id: number;
          is_active: boolean;
          titulo: string;
          treinos: Json;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          data_inicio?: string | null;
          descricao: string;
          duracao_dias: number;
          id?: number;
          is_active?: boolean;
          titulo: string;
          treinos?: Json;
          user_id: string;
        };
        Relationships: [
          {
            columns: ["user_id"];
            foreignKeyName: "plans_user_id_fkey";
            isOneToOne: false;
            referencedColumns: ["id"];
            referencedRelation: "profiles";
          },
        ];
        Update: {
          created_at?: string;
          data_inicio?: string | null;
          descricao?: string;
          duracao_dias?: number;
          id?: number;
          is_active?: boolean;
          titulo?: string;
          treinos?: Json;
          user_id?: string;
        };
      };
      profiles: {
        Row: {
          altura_cm: number;
          created_at: string;
          dias_treino_semana: number;
          id: string;
          idade: number;
          nivel: ProfileLevel;
          nome: string;
          objetivo: ProfileGoal;
          peso_kg: number;
        };
        Insert: {
          altura_cm: number;
          created_at?: string;
          dias_treino_semana: number;
          id: string;
          idade: number;
          nivel: ProfileLevel;
          nome: string;
          objetivo: ProfileGoal;
          peso_kg: number;
        };
        Relationships: [];
        Update: {
          altura_cm?: number;
          created_at?: string;
          dias_treino_semana?: number;
          id?: string;
          idade?: number;
          nivel?: ProfileLevel;
          nome?: string;
          objetivo?: ProfileGoal;
          peso_kg?: number;
        };
      };
    };
    Views: Record<string, never>;
  };
}
