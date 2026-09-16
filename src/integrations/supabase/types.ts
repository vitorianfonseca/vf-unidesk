export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      academic_events: {
        Row: {
          abbreviation: string | null
          created_at: string | null
          description: string | null
          end_time: string
          event_type: Database["public"]["Enums"]["event_type"] | null
          id: string
          is_recurring: boolean | null
          location: string | null
          recurrence_rule: string | null
          start_time: string
          subject_id: string | null
          title: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          abbreviation?: string | null
          created_at?: string | null
          description?: string | null
          end_time: string
          event_type?: Database["public"]["Enums"]["event_type"] | null
          id?: string
          is_recurring?: boolean | null
          location?: string | null
          recurrence_rule?: string | null
          start_time: string
          subject_id?: string | null
          title: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          abbreviation?: string | null
          created_at?: string | null
          description?: string | null
          end_time?: string
          event_type?: Database["public"]["Enums"]["event_type"] | null
          id?: string
          is_recurring?: boolean | null
          location?: string | null
          recurrence_rule?: string | null
          start_time?: string
          subject_id?: string | null
          title?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "academic_events_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      assignments: {
        Row: {
          created_at: string | null
          description: string | null
          due_date: string | null
          grade: number | null
          id: string
          max_grade: number | null
          priority: string | null
          status: string | null
          subject_id: string | null
          title: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          grade?: number | null
          id?: string
          max_grade?: number | null
          priority?: string | null
          status?: string | null
          subject_id?: string | null
          title: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          grade?: number | null
          id?: string
          max_grade?: number | null
          priority?: string | null
          status?: string | null
          subject_id?: string | null
          title?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignments_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance: {
        Row: {
          created_at: string | null
          date: string
          id: string
          notes: string | null
          status: string
          subject_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          date: string
          id?: string
          notes?: string | null
          status?: string
          subject_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          date?: string
          id?: string
          notes?: string | null
          status?: string
          subject_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      bug_reports: {
        Row: {
          created_at: string | null
          description: string
          id: string
          image_url: string | null
          image_urls: string[] | null
          page: string | null
          status: string
          type: string
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          description: string
          id?: string
          image_url?: string | null
          image_urls?: string[] | null
          page?: string | null
          status?: string
          type: string
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string
          id?: string
          image_url?: string | null
          image_urls?: string[] | null
          page?: string | null
          status?: string
          type?: string
          user_id?: string | null
        }
        Relationships: []
      }
      course_subjects: {
        Row: {
          bibliografia: string | null
          code: string | null
          contact_hours: number | null
          conteudo_programatico: string | null
          course_id: string
          created_at: string | null
          curriculum_year: number
          departamento: string | null
          docente_responsavel: string | null
          ects: number
          id: string
          is_active: boolean | null
          lingua_ensino: string | null
          link_ficha: string | null
          metodos_avaliacao: string | null
          name: string
          objetivos: string | null
          prerequisitos: string | null
          scientific_area: string | null
          semester: number
          tipo: string | null
          total_hours: number | null
          updated_at: string | null
        }
        Insert: {
          bibliografia?: string | null
          code?: string | null
          contact_hours?: number | null
          conteudo_programatico?: string | null
          course_id: string
          created_at?: string | null
          curriculum_year: number
          departamento?: string | null
          docente_responsavel?: string | null
          ects: number
          id?: string
          is_active?: boolean | null
          lingua_ensino?: string | null
          link_ficha?: string | null
          metodos_avaliacao?: string | null
          name: string
          objetivos?: string | null
          prerequisitos?: string | null
          scientific_area?: string | null
          semester: number
          tipo?: string | null
          total_hours?: number | null
          updated_at?: string | null
        }
        Update: {
          bibliografia?: string | null
          code?: string | null
          contact_hours?: number | null
          conteudo_programatico?: string | null
          course_id?: string
          created_at?: string | null
          curriculum_year?: number
          departamento?: string | null
          docente_responsavel?: string | null
          ects?: number
          id?: string
          is_active?: boolean | null
          lingua_ensino?: string | null
          link_ficha?: string | null
          metodos_avaliacao?: string | null
          name?: string
          objetivos?: string | null
          prerequisitos?: string | null
          scientific_area?: string | null
          semester?: number
          tipo?: string | null
          total_hours?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cadeiras_curso_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          acreditado: boolean | null
          code: string | null
          coordenador: string | null
          created_at: string | null
          degree_level: string
          departamento: string | null
          descricao: string | null
          duration_semesters: number
          id: string
          institution_id: string
          is_active: boolean | null
          lingua_ensino: string | null
          link_oficial: string | null
          name: string
          nota_ultimo_colocado: number | null
          objetivos: string | null
          propinas_anuais: number | null
          regime: string | null
          saidas_profissionais: string | null
          scientific_area: string | null
          slug: string | null
          total_credits: number | null
          updated_at: string | null
          vagas_anuais: number | null
        }
        Insert: {
          acreditado?: boolean | null
          code?: string | null
          coordenador?: string | null
          created_at?: string | null
          degree_level: string
          departamento?: string | null
          descricao?: string | null
          duration_semesters: number
          id?: string
          institution_id: string
          is_active?: boolean | null
          lingua_ensino?: string | null
          link_oficial?: string | null
          name: string
          nota_ultimo_colocado?: number | null
          objetivos?: string | null
          propinas_anuais?: number | null
          regime?: string | null
          saidas_profissionais?: string | null
          scientific_area?: string | null
          slug?: string | null
          total_credits?: number | null
          updated_at?: string | null
          vagas_anuais?: number | null
        }
        Update: {
          acreditado?: boolean | null
          code?: string | null
          coordenador?: string | null
          created_at?: string | null
          degree_level?: string
          departamento?: string | null
          descricao?: string | null
          duration_semesters?: number
          id?: string
          institution_id?: string
          is_active?: boolean | null
          lingua_ensino?: string | null
          link_oficial?: string | null
          name?: string
          nota_ultimo_colocado?: number | null
          objetivos?: string | null
          propinas_anuais?: number | null
          regime?: string | null
          saidas_profissionais?: string | null
          scientific_area?: string | null
          slug?: string | null
          total_credits?: number | null
          updated_at?: string | null
          vagas_anuais?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "courses_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
        ]
      }
      exams: {
        Row: {
          created_at: string | null
          date: string
          duration: number | null
          grade: number | null
          id: string
          is_completed: boolean | null
          max_grade: number | null
          notes: string | null
          room: string | null
          subject_id: string | null
          title: string
          type: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          date: string
          duration?: number | null
          grade?: number | null
          id?: string
          is_completed?: boolean | null
          max_grade?: number | null
          notes?: string | null
          room?: string | null
          subject_id?: string | null
          title: string
          type?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          date?: string
          duration?: number | null
          grade?: number | null
          id?: string
          is_completed?: boolean | null
          max_grade?: number | null
          notes?: string | null
          room?: string | null
          subject_id?: string | null
          title?: string
          type?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "exams_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      files: {
        Row: {
          created_at: string | null
          file_path: string
          file_size: number | null
          file_type: string | null
          folder_id: string | null
          id: string
          name: string
          subject_id: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          file_path: string
          file_size?: number | null
          file_type?: string | null
          folder_id?: string | null
          id?: string
          name: string
          subject_id?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          file_path?: string
          file_size?: number | null
          file_type?: string | null
          folder_id?: string | null
          id?: string
          name?: string
          subject_id?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "files_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "folders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "files_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      folders: {
        Row: {
          created_at: string | null
          id: string
          name: string
          parent_id: string | null
          subject_id: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          name: string
          parent_id?: string | null
          subject_id?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          name?: string
          parent_id?: string | null
          subject_id?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "folders_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "folders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "folders_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      grades: {
        Row: {
          created_at: string | null
          date: string | null
          grade: number
          id: string
          max_grade: number | null
          name: string
          notes: string | null
          subject_id: string | null
          updated_at: string | null
          user_id: string
          weight: number | null
        }
        Insert: {
          created_at?: string | null
          date?: string | null
          grade: number
          id?: string
          max_grade?: number | null
          name: string
          notes?: string | null
          subject_id?: string | null
          updated_at?: string | null
          user_id: string
          weight?: number | null
        }
        Update: {
          created_at?: string | null
          date?: string | null
          grade?: number
          id?: string
          max_grade?: number | null
          name?: string
          notes?: string | null
          subject_id?: string | null
          updated_at?: string | null
          user_id?: string
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "grades_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      institutions: {
        Row: {
          abbreviation: string | null
          address: string | null
          city: string
          codigo_dges: string | null
          country: string | null
          created_at: string | null
          district: string | null
          email: string | null
          id: string
          is_active: boolean | null
          logo_url: string | null
          name: string
          phone: string | null
          slug: string | null
          type: string
          updated_at: string | null
          website: string | null
        }
        Insert: {
          abbreviation?: string | null
          address?: string | null
          city: string
          codigo_dges?: string | null
          country?: string | null
          created_at?: string | null
          district?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name: string
          phone?: string | null
          slug?: string | null
          type: string
          updated_at?: string | null
          website?: string | null
        }
        Update: {
          abbreviation?: string | null
          address?: string | null
          city?: string
          codigo_dges?: string | null
          country?: string | null
          created_at?: string | null
          district?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name?: string
          phone?: string | null
          slug?: string | null
          type?: string
          updated_at?: string | null
          website?: string | null
        }
        Relationships: []
      }
      notes: {
        Row: {
          content: Json | null
          content_type: string
          created_at: string | null
          deleted_at: string | null
          folder_id: string | null
          id: string
          is_favorite: boolean | null
          parent_id: string | null
          subject_id: string | null
          title: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          content?: Json | null
          content_type?: string
          created_at?: string | null
          deleted_at?: string | null
          folder_id?: string | null
          id?: string
          is_favorite?: boolean | null
          parent_id?: string | null
          subject_id?: string | null
          title: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          content?: Json | null
          content_type?: string
          created_at?: string | null
          deleted_at?: string | null
          folder_id?: string | null
          id?: string
          is_favorite?: boolean | null
          parent_id?: string | null
          subject_id?: string | null
          title?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notes_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "folders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notes_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "notes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notes_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          data: Json | null
          id: string
          message: string | null
          read: boolean
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          data?: Json | null
          id?: string
          message?: string | null
          read?: boolean
          title: string
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          data?: Json | null
          id?: string
          message?: string | null
          read?: boolean
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          academic_year: number | null
          avatar_url: string | null
          course: string | null
          created_at: string | null
          current_semester: number | null
          date_of_birth: string | null
          email_notifications: boolean | null
          first_name: string | null
          id: string
          language: string | null
          last_name: string | null
          onboarding_completed: boolean | null
          push_notifications: boolean | null
          student_number: string | null
          theme: string | null
          university: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          academic_year?: number | null
          avatar_url?: string | null
          course?: string | null
          created_at?: string | null
          current_semester?: number | null
          date_of_birth?: string | null
          email_notifications?: boolean | null
          first_name?: string | null
          id?: string
          language?: string | null
          last_name?: string | null
          onboarding_completed?: boolean | null
          push_notifications?: boolean | null
          student_number?: string | null
          theme?: string | null
          university?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          academic_year?: number | null
          avatar_url?: string | null
          course?: string | null
          created_at?: string | null
          current_semester?: number | null
          date_of_birth?: string | null
          email_notifications?: boolean | null
          first_name?: string | null
          id?: string
          language?: string | null
          last_name?: string | null
          onboarding_completed?: boolean | null
          push_notifications?: boolean | null
          student_number?: string | null
          theme?: string | null
          university?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      resource_files: {
        Row: {
          created_at: string | null
          deleted_at: string | null
          file_type: string
          folder_id: string | null
          id: string
          name: string
          position: number
          subject_id: string
          url: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          deleted_at?: string | null
          file_type?: string
          folder_id?: string | null
          id?: string
          name: string
          position?: number
          subject_id: string
          url: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          deleted_at?: string | null
          file_type?: string
          folder_id?: string | null
          id?: string
          name?: string
          position?: number
          subject_id?: string
          url?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "resource_files_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "resource_folders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_files_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      resource_folders: {
        Row: {
          color: string
          created_at: string | null
          icon: string
          id: string
          name: string
          parent_id: string | null
          position: number
          subject_id: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          color?: string
          created_at?: string | null
          icon?: string
          id?: string
          name: string
          parent_id?: string | null
          position?: number
          subject_id: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          color?: string
          created_at?: string | null
          icon?: string
          id?: string
          name?: string
          parent_id?: string | null
          position?: number
          subject_id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "resource_folders_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "resource_folders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_folders_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      subjects: {
        Row: {
          abbreviation: string | null
          academic_year: string | null
          code: string | null
          color: string | null
          created_at: string | null
          credits: number | null
          id: string
          min_attendance_pct: number
          name: string
          professor: string | null
          room: string | null
          schedule: Json | null
          semester: number | null
          slug: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          abbreviation?: string | null
          academic_year?: string | null
          code?: string | null
          color?: string | null
          created_at?: string | null
          credits?: number | null
          id?: string
          min_attendance_pct?: number
          name: string
          professor?: string | null
          room?: string | null
          schedule?: Json | null
          semester?: number | null
          slug: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          abbreviation?: string | null
          academic_year?: string | null
          code?: string | null
          color?: string | null
          created_at?: string | null
          credits?: number | null
          id?: string
          min_attendance_pct?: number
          name?: string
          professor?: string | null
          room?: string | null
          schedule?: Json | null
          semester?: number | null
          slug?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"] | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"] | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"] | null
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_file: {
        Args: {
          p_file_path: string
          p_file_size?: number
          p_file_type?: string
          p_folder_id?: string
          p_name: string
          p_subject_id: string
        }
        Returns: string
      }
      create_folder: {
        Args: { p_name: string; p_parent_id?: string; p_subject_id: string }
        Returns: string
      }
      create_note: {
        Args: {
          p_content?: Json
          p_folder_id?: string
          p_is_favorite?: boolean
          p_subject_id: string
          p_title: string
        }
        Returns: string
      }
      create_subject: {
        Args: {
          p_abbreviation: string
          p_academic_year?: string
          p_code?: string
          p_color?: string
          p_credits?: number
          p_name: string
          p_professor?: string
          p_room?: string
          p_semester?: number
        }
        Returns: string
      }
      get_user_role: {
        Args: { user_uuid: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role:
        | {
            Args: {
              _role: Database["public"]["Enums"]["app_role"]
              _user_id: string
            }
            Returns: boolean
          }
        | {
            Args: {
              check_role: Database["public"]["Enums"]["app_role"]
              user_uuid: string
            }
            Returns: boolean
          }
      unaccent: { Args: { "": string }; Returns: string }
      update_note: {
        Args: {
          p_content?: Json
          p_folder_id?: string
          p_id: string
          p_is_favorite?: boolean
          p_title?: string
        }
        Returns: boolean
      }
      update_subject: {
        Args: {
          p_abbreviation?: string
          p_academic_year?: string
          p_code?: string
          p_color?: string
          p_credits?: number
          p_id: string
          p_name?: string
          p_professor?: string
          p_room?: string
          p_semester?: number
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
      event_type:
        | "exam"
        | "assignment"
        | "class"
        | "other"
        | "delivery"
        | "meeting"
        | "personal"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
      event_type: [
        "exam",
        "assignment",
        "class",
        "other",
        "delivery",
        "meeting",
        "personal",
      ],
    },
  },
} as const
