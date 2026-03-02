export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          user_id: string
          first_name: string | null
          last_name: string | null
          email_notifications: boolean | null
          push_notifications: boolean | null
          language: string | null
          theme: string | null
          avatar_url: string | null
          student_number: string | null
          university: string | null
          course: string | null
          academic_year: number | null
          current_semester: number | null
          date_of_birth: string | null
          onboarding_completed: boolean | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          first_name?: string | null
          last_name?: string | null
          email_notifications?: boolean | null
          push_notifications?: boolean | null
          language?: string | null
          theme?: string | null
          avatar_url?: string | null
          student_number?: string | null
          university?: string | null
          course?: string | null
          academic_year?: number | null
          current_semester?: number | null
          date_of_birth?: string | null
          onboarding_completed?: boolean | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          first_name?: string | null
          last_name?: string | null
          email_notifications?: boolean | null
          push_notifications?: boolean | null
          language?: string | null
          theme?: string | null
          avatar_url?: string | null
          student_number?: string | null
          university?: string | null
          course?: string | null
          academic_year?: number | null
          current_semester?: number | null
          date_of_birth?: string | null
          onboarding_completed?: boolean | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          user_id: string
          role: Database["public"]["Enums"]["app_role"]
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          role?: Database["public"]["Enums"]["app_role"]
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          role?: Database["public"]["Enums"]["app_role"]
          created_at?: string
        }
        Relationships: []
      }
      institutions: {
        Row: {
          id: string
          name: string
          slug: string
          country: string | null
          logo_url: string | null
          website_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          country?: string | null
          logo_url?: string | null
          website_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          country?: string | null
          logo_url?: string | null
          website_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      courses: {
        Row: {
          id: string
          institution_id: string | null
          name: string
          slug: string
          degree_level: string | null
          duration_years: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          institution_id?: string | null
          name: string
          slug: string
          degree_level?: string | null
          duration_years?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          institution_id?: string | null
          name?: string
          slug?: string
          degree_level?: string | null
          duration_years?: number | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "courses_institution_id_fkey"
            columns: ["institution_id"]
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          }
        ]
      }
      course_plans: {
        Row: {
          id: string
          course_id: string | null
          subject_code: string
          subject_name: string
          credits: number | null
          semester: number | null
          year: number | null
          is_mandatory: boolean | null
          prerequisites: string[] | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          course_id?: string | null
          subject_code: string
          subject_name: string
          credits?: number | null
          semester?: number | null
          year?: number | null
          is_mandatory?: boolean | null
          prerequisites?: string[] | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          course_id?: string | null
          subject_code?: string
          subject_name?: string
          credits?: number | null
          semester?: number | null
          year?: number | null
          is_mandatory?: boolean | null
          prerequisites?: string[] | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_plans_course_id_fkey"
            columns: ["course_id"]
            referencedRelation: "courses"
            referencedColumns: ["id"]
          }
        ]
      }
      subjects: {
        Row: {
          id: string
          user_id: string
          name: string
          slug: string
          abbreviation: string | null
          code: string | null
          credits: number | null
          color: string | null
          semester: number | null
          academic_year: string | null
          professor: string | null
          room: string | null
          schedule: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          slug: string
          abbreviation?: string | null
          code?: string | null
          credits?: number | null
          color?: string | null
          semester?: number | null
          academic_year?: string | null
          professor?: string | null
          room?: string | null
          schedule?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          slug?: string
          abbreviation?: string | null
          code?: string | null
          credits?: number | null
          color?: string | null
          semester?: number | null
          academic_year?: string | null
          professor?: string | null
          room?: string | null
          schedule?: Json | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      grades: {
        Row: {
          id: string
          user_id: string
          subject_id: string | null
          name: string
          grade: number
          max_grade: number | null
          weight: number | null
          date: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          subject_id?: string | null
          name: string
          grade: number
          max_grade?: number | null
          weight?: number | null
          date?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          subject_id?: string | null
          name?: string
          grade?: number
          max_grade?: number | null
          weight?: number | null
          date?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "grades_subject_id_fkey"
            columns: ["subject_id"]
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          }
        ]
      }
      exams: {
        Row: {
          id: string
          user_id: string
          subject_id: string | null
          title: string
          date: string
          duration: number | null
          room: string | null
          type: string | null
          notes: string | null
          is_completed: boolean | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          subject_id?: string | null
          title: string
          date: string
          duration?: number | null
          room?: string | null
          type?: string | null
          notes?: string | null
          is_completed?: boolean | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          subject_id?: string | null
          title?: string
          date?: string
          duration?: number | null
          room?: string | null
          type?: string | null
          notes?: string | null
          is_completed?: boolean | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "exams_subject_id_fkey"
            columns: ["subject_id"]
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          }
        ]
      }
      assignments: {
        Row: {
          id: string
          user_id: string
          subject_id: string | null
          title: string
          description: string | null
          due_date: string | null
          priority: string | null
          status: string | null
          grade: number | null
          max_grade: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          subject_id?: string | null
          title: string
          description?: string | null
          due_date?: string | null
          priority?: string | null
          status?: string | null
          grade?: number | null
          max_grade?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          subject_id?: string | null
          title?: string
          description?: string | null
          due_date?: string | null
          priority?: string | null
          status?: string | null
          grade?: number | null
          max_grade?: number | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignments_subject_id_fkey"
            columns: ["subject_id"]
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          }
        ]
      }
      attendance: {
        Row: {
          id: string
          user_id: string
          subject_id: string
          date: string
          status: string
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          subject_id: string
          date: string
          status?: string
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          subject_id?: string
          date?: string
          status?: string
          notes?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_subject_id_fkey"
            columns: ["subject_id"]
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          }
        ]
      }
      academic_events: {
        Row: {
          id: string
          user_id: string
          subject_id: string | null
          title: string
          abbreviation: string | null
          description: string | null
          event_type: Database["public"]["Enums"]["event_type"] | null
          start_time: string
          end_time: string
          location: string | null
          is_recurring: boolean | null
          recurrence_rule: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          subject_id?: string | null
          title: string
          abbreviation?: string | null
          description?: string | null
          event_type?: Database["public"]["Enums"]["event_type"] | null
          start_time: string
          end_time: string
          location?: string | null
          is_recurring?: boolean | null
          recurrence_rule?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          subject_id?: string | null
          title?: string
          abbreviation?: string | null
          description?: string | null
          event_type?: Database["public"]["Enums"]["event_type"] | null
          start_time?: string
          end_time?: string
          location?: string | null
          is_recurring?: boolean | null
          recurrence_rule?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "academic_events_subject_id_fkey"
            columns: ["subject_id"]
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          }
        ]
      }
      folders: {
        Row: {
          id: string
          user_id: string
          subject_id: string | null
          name: string
          parent_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          subject_id?: string | null
          name: string
          parent_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          subject_id?: string | null
          name?: string
          parent_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "folders_subject_id_fkey"
            columns: ["subject_id"]
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "folders_parent_id_fkey"
            columns: ["parent_id"]
            referencedRelation: "folders"
            referencedColumns: ["id"]
          }
        ]
      }
      files: {
        Row: {
          id: string
          user_id: string
          subject_id: string | null
          folder_id: string | null
          name: string
          file_path: string
          file_type: string | null
          file_size: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          subject_id?: string | null
          folder_id?: string | null
          name: string
          file_path: string
          file_type?: string | null
          file_size?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          subject_id?: string | null
          folder_id?: string | null
          name?: string
          file_path?: string
          file_type?: string | null
          file_size?: number | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "files_subject_id_fkey"
            columns: ["subject_id"]
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "files_folder_id_fkey"
            columns: ["folder_id"]
            referencedRelation: "folders"
            referencedColumns: ["id"]
          }
        ]
      }
      notes: {
        Row: {
          id: string
          user_id: string
          subject_id: string | null
          folder_id: string | null
          parent_id: string | null
          title: string
          content: Json | null
          content_type: string
          is_favorite: boolean | null
          created_at: string
          updated_at: string
          deleted_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          subject_id?: string | null
          folder_id?: string | null
          parent_id?: string | null
          title: string
          content?: Json | null
          content_type?: string
          is_favorite?: boolean | null
          created_at?: string
          updated_at?: string
          deleted_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          subject_id?: string | null
          folder_id?: string | null
          parent_id?: string | null
          title?: string
          content?: Json | null
          content_type?: string
          is_favorite?: boolean | null
          created_at?: string
          updated_at?: string
          deleted_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notes_subject_id_fkey"
            columns: ["subject_id"]
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notes_folder_id_fkey"
            columns: ["folder_id"]
            referencedRelation: "folders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notes_parent_id_fkey"
            columns: ["parent_id"]
            referencedRelation: "notes"
            referencedColumns: ["id"]
          }
        ]
      }
      resource_folders: {
        Row: {
          id: string
          user_id: string
          subject_id: string
          parent_id: string | null
          name: string
          icon: string
          color: string
          position: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          subject_id: string
          parent_id?: string | null
          name: string
          icon?: string
          color?: string
          position?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          subject_id?: string
          parent_id?: string | null
          name?: string
          icon?: string
          color?: string
          position?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "resource_folders_subject_id_fkey"
            columns: ["subject_id"]
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_folders_parent_id_fkey"
            columns: ["parent_id"]
            referencedRelation: "resource_folders"
            referencedColumns: ["id"]
          }
        ]
      }
      resource_files: {
        Row: {
          id: string
          user_id: string
          subject_id: string
          folder_id: string | null
          name: string
          url: string
          file_type: string
          position: number
          created_at: string
          deleted_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          subject_id: string
          folder_id?: string | null
          name: string
          url: string
          file_type?: string
          position?: number
          created_at?: string
          deleted_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          subject_id?: string
          folder_id?: string | null
          name?: string
          url?: string
          file_type?: string
          position?: number
          created_at?: string
          deleted_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "resource_files_subject_id_fkey"
            columns: ["subject_id"]
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_files_folder_id_fkey"
            columns: ["folder_id"]
            referencedRelation: "resource_folders"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_user_role: {
        Args: { user_uuid: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role: {
        Args: {
          user_uuid: string
          check_role: Database["public"]["Enums"]["app_role"]
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
      event_type: "exam" | "assignment" | "class" | "other"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type PublicSchema = Database["public"]

export type Tables<
  TableName extends keyof PublicSchema["Tables"]
> = PublicSchema["Tables"][TableName]["Row"]

export type TablesInsert<
  TableName extends keyof PublicSchema["Tables"]
> = PublicSchema["Tables"][TableName]["Insert"]

export type TablesUpdate<
  TableName extends keyof PublicSchema["Tables"]
> = PublicSchema["Tables"][TableName]["Update"]

export type Enums<
  EnumName extends keyof PublicSchema["Enums"]
> = PublicSchema["Enums"][EnumName]
