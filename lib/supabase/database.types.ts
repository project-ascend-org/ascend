export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      chat_messages: {
        Row: {
          content: string;
          created_at: string;
          input_method: string | null;
          language_id: string;
          message_id: string;
          objective_id: string;
          profile_id: string;
          role: string;
        };
        ComputedFields: never;
        Insert: {
          content: string;
          created_at?: string;
          input_method?: string | null;
          language_id: string;
          message_id?: string;
          objective_id: string;
          profile_id: string;
          role: string;
        };
        Update: {
          content?: string;
          created_at?: string;
          input_method?: string | null;
          language_id?: string;
          message_id?: string;
          objective_id?: string;
          profile_id?: string;
          role?: string;
        };
        Relationships: [
          {
            foreignKeyName: "chat_messages_language_id_fkey";
            columns: ["language_id"];
            isOneToOne: false;
            referencedRelation: "languages";
            referencedColumns: ["language_id"];
          },
          {
            foreignKeyName: "chat_messages_objective_id_fkey";
            columns: ["objective_id"];
            isOneToOne: false;
            referencedRelation: "objectives";
            referencedColumns: ["objective_id"];
          },
          {
            foreignKeyName: "chat_messages_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["profile_id"];
          },
        ];
      };
      classes: {
        Row: {
          class_id: string;
          created_at: string;
          grade: number;
          name: string;
          school_id: string;
        };
        ComputedFields: never;
        Insert: {
          class_id?: string;
          created_at?: string;
          grade: number;
          name: string;
          school_id: string;
        };
        Update: {
          class_id?: string;
          created_at?: string;
          grade?: number;
          name?: string;
          school_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "classes_school_id_fkey";
            columns: ["school_id"];
            isOneToOne: false;
            referencedRelation: "schools";
            referencedColumns: ["school_id"];
          },
        ];
      };
      form_classes: {
        Row: {
          class_id: string;
          created_at: string;
          form_id: string;
          is_active: boolean;
        };
        ComputedFields: never;
        Insert: {
          class_id: string;
          created_at?: string;
          form_id: string;
          is_active?: boolean;
        };
        Update: {
          class_id?: string;
          created_at?: string;
          form_id?: string;
          is_active?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "form_classes_class_id_fkey";
            columns: ["class_id"];
            isOneToOne: false;
            referencedRelation: "classes";
            referencedColumns: ["class_id"];
          },
          {
            foreignKeyName: "form_classes_form_id_fkey";
            columns: ["form_id"];
            isOneToOne: false;
            referencedRelation: "forms";
            referencedColumns: ["form_id"];
          },
        ];
      };
      form_questions: {
        Row: {
          form_id: string;
          position: number;
          question_id: string;
        };
        ComputedFields: never;
        Insert: {
          form_id: string;
          position: number;
          question_id: string;
        };
        Update: {
          form_id?: string;
          position?: number;
          question_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "form_questions_form_id_fkey";
            columns: ["form_id"];
            isOneToOne: false;
            referencedRelation: "forms";
            referencedColumns: ["form_id"];
          },
          {
            foreignKeyName: "form_questions_question_id_fkey";
            columns: ["question_id"];
            isOneToOne: false;
            referencedRelation: "questions";
            referencedColumns: ["question_id"];
          },
        ];
      };
      forms: {
        Row: {
          created_at: string;
          deleted_at: string | null;
          form_id: string;
          form_type: string;
          name: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          deleted_at?: string | null;
          form_id?: string;
          form_type: string;
          name: string;
        };
        Update: {
          created_at?: string;
          deleted_at?: string | null;
          form_id?: string;
          form_type?: string;
          name?: string;
        };
        Relationships: [];
      };
      languages: {
        Row: {
          created_at: string;
          language_id: string;
          name: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          language_id: string;
          name: string;
        };
        Update: {
          created_at?: string;
          language_id?: string;
          name?: string;
        };
        Relationships: [];
      };
      lesson_classes: {
        Row: {
          class_id: string;
          created_at: string;
          ended_at: string | null;
          is_active: boolean;
          lesson_id: string;
          quiz_active: boolean;
          skipped_at: string | null;
          started_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          class_id: string;
          created_at?: string;
          ended_at?: string | null;
          is_active?: boolean;
          lesson_id: string;
          quiz_active?: boolean;
          skipped_at?: string | null;
          started_at?: string | null;
        };
        Update: {
          class_id?: string;
          created_at?: string;
          ended_at?: string | null;
          is_active?: boolean;
          lesson_id?: string;
          quiz_active?: boolean;
          skipped_at?: string | null;
          started_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "lesson_classes_class_id_fkey";
            columns: ["class_id"];
            isOneToOne: false;
            referencedRelation: "classes";
            referencedColumns: ["class_id"];
          },
          {
            foreignKeyName: "lesson_classes_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["lesson_id"];
          },
        ];
      };
      lesson_translations: {
        Row: {
          description: string | null;
          language_id: string;
          lesson_id: string;
          name: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          description?: string | null;
          language_id: string;
          lesson_id: string;
          name: string;
          updated_at?: string;
        };
        Update: {
          description?: string | null;
          language_id?: string;
          lesson_id?: string;
          name?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lesson_translations_language_id_fkey";
            columns: ["language_id"];
            isOneToOne: false;
            referencedRelation: "languages";
            referencedColumns: ["language_id"];
          },
          {
            foreignKeyName: "lesson_translations_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["lesson_id"];
          },
        ];
      };
      lessons: {
        Row: {
          created_at: string;
          deleted_at: string | null;
          lesson_id: string;
          module_id: string;
          position: number;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          deleted_at?: string | null;
          lesson_id?: string;
          module_id: string;
          position: number;
        };
        Update: {
          created_at?: string;
          deleted_at?: string | null;
          lesson_id?: string;
          module_id?: string;
          position?: number;
        };
        Relationships: [
          {
            foreignKeyName: "lessons_module_id_fkey";
            columns: ["module_id"];
            isOneToOne: false;
            referencedRelation: "modules";
            referencedColumns: ["module_id"];
          },
        ];
      };
      module_translations: {
        Row: {
          description: string | null;
          language_id: string;
          module_id: string;
          name: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          description?: string | null;
          language_id: string;
          module_id: string;
          name: string;
          updated_at?: string;
        };
        Update: {
          description?: string | null;
          language_id?: string;
          module_id?: string;
          name?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "module_translations_language_id_fkey";
            columns: ["language_id"];
            isOneToOne: false;
            referencedRelation: "languages";
            referencedColumns: ["language_id"];
          },
          {
            foreignKeyName: "module_translations_module_id_fkey";
            columns: ["module_id"];
            isOneToOne: false;
            referencedRelation: "modules";
            referencedColumns: ["module_id"];
          },
        ];
      };
      modules: {
        Row: {
          created_at: string;
          deleted_at: string | null;
          grade: number;
          module_id: string;
          position: number;
          subject_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          deleted_at?: string | null;
          grade: number;
          module_id?: string;
          position: number;
          subject_id: string;
        };
        Update: {
          created_at?: string;
          deleted_at?: string | null;
          grade?: number;
          module_id?: string;
          position?: number;
          subject_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "modules_subject_id_fkey";
            columns: ["subject_id"];
            isOneToOne: false;
            referencedRelation: "subjects";
            referencedColumns: ["subject_id"];
          },
        ];
      };
      objective_progress: {
        Row: {
          completed_at: string | null;
          completion: number;
          created_at: string;
          objective_id: string;
          proficiency: number | null;
          profile_id: string;
          quiz_answer: string | null;
          quiz_score: number | null;
          summary: string | null;
        };
        ComputedFields: never;
        Insert: {
          completed_at?: string | null;
          completion?: number;
          created_at?: string;
          objective_id: string;
          proficiency?: number | null;
          profile_id: string;
          quiz_answer?: string | null;
          quiz_score?: number | null;
          summary?: string | null;
        };
        Update: {
          completed_at?: string | null;
          completion?: number;
          created_at?: string;
          objective_id?: string;
          proficiency?: number | null;
          profile_id?: string;
          quiz_answer?: string | null;
          quiz_score?: number | null;
          summary?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "objective_progress_objective_id_fkey";
            columns: ["objective_id"];
            isOneToOne: false;
            referencedRelation: "objectives";
            referencedColumns: ["objective_id"];
          },
          {
            foreignKeyName: "objective_progress_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["profile_id"];
          },
        ];
      };
      objective_translations: {
        Row: {
          common_mistakes: Json | null;
          language_id: string;
          marking_guide: string | null;
          name: string;
          objective_id: string;
          question: string | null;
          statement: string;
          success_criteria: NonNullable<Json>;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          common_mistakes?: Json | null;
          language_id: string;
          marking_guide?: string | null;
          name: string;
          objective_id: string;
          question?: string | null;
          statement: string;
          success_criteria: NonNullable<Json>;
          updated_at?: string;
        };
        Update: {
          common_mistakes?: Json | null;
          language_id?: string;
          marking_guide?: string | null;
          name?: string;
          objective_id?: string;
          question?: string | null;
          statement?: string;
          success_criteria?: NonNullable<Json>;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "objective_translations_language_id_fkey";
            columns: ["language_id"];
            isOneToOne: false;
            referencedRelation: "languages";
            referencedColumns: ["language_id"];
          },
          {
            foreignKeyName: "objective_translations_objective_id_fkey";
            columns: ["objective_id"];
            isOneToOne: false;
            referencedRelation: "objectives";
            referencedColumns: ["objective_id"];
          },
        ];
      };
      objectives: {
        Row: {
          created_at: string;
          deleted_at: string | null;
          is_wrap_up: boolean;
          lesson_id: string;
          objective_id: string;
          position: number;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          deleted_at?: string | null;
          is_wrap_up?: boolean;
          lesson_id: string;
          objective_id?: string;
          position: number;
        };
        Update: {
          created_at?: string;
          deleted_at?: string | null;
          is_wrap_up?: boolean;
          lesson_id?: string;
          objective_id?: string;
          position?: number;
        };
        Relationships: [
          {
            foreignKeyName: "objectives_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["lesson_id"];
          },
        ];
      };
      profile_classes: {
        Row: {
          class_id: string;
          created_at: string;
          profile_id: string;
        };
        ComputedFields: never;
        Insert: {
          class_id: string;
          created_at?: string;
          profile_id: string;
        };
        Update: {
          class_id?: string;
          created_at?: string;
          profile_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "profile_classes_class_id_fkey";
            columns: ["class_id"];
            isOneToOne: false;
            referencedRelation: "classes";
            referencedColumns: ["class_id"];
          },
          {
            foreignKeyName: "profile_classes_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["profile_id"];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          delivery_preferences: string | null;
          example_preferences: string | null;
          full_name: string;
          language_id: string;
          profile_id: string;
          role: string;
          theme: string | null;
          username: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          delivery_preferences?: string | null;
          example_preferences?: string | null;
          full_name: string;
          language_id?: string;
          profile_id: string;
          role: string;
          theme?: string | null;
          username: string;
        };
        Update: {
          created_at?: string;
          delivery_preferences?: string | null;
          example_preferences?: string | null;
          full_name?: string;
          language_id?: string;
          profile_id?: string;
          role?: string;
          theme?: string | null;
          username?: string;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_language_id_fkey";
            columns: ["language_id"];
            isOneToOne: false;
            referencedRelation: "languages";
            referencedColumns: ["language_id"];
          },
        ];
      };
      question_translations: {
        Row: {
          language_id: string;
          options: Json | null;
          question: string;
          question_id: string;
        };
        ComputedFields: never;
        Insert: {
          language_id: string;
          options?: Json | null;
          question: string;
          question_id: string;
        };
        Update: {
          language_id?: string;
          options?: Json | null;
          question?: string;
          question_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "question_translations_language_id_fkey";
            columns: ["language_id"];
            isOneToOne: false;
            referencedRelation: "languages";
            referencedColumns: ["language_id"];
          },
          {
            foreignKeyName: "question_translations_question_id_fkey";
            columns: ["question_id"];
            isOneToOne: false;
            referencedRelation: "questions";
            referencedColumns: ["question_id"];
          },
        ];
      };
      questions: {
        Row: {
          correct_option: number | null;
          created_at: string;
          form_type: string;
          question_id: string;
          question_type: string;
        };
        ComputedFields: never;
        Insert: {
          correct_option?: number | null;
          created_at?: string;
          form_type: string;
          question_id?: string;
          question_type: string;
        };
        Update: {
          correct_option?: number | null;
          created_at?: string;
          form_type?: string;
          question_id?: string;
          question_type?: string;
        };
        Relationships: [];
      };
      schools: {
        Row: {
          created_at: string;
          name: string;
          school_id: string;
          time_zone: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          name: string;
          school_id?: string;
          time_zone?: string;
        };
        Update: {
          created_at?: string;
          name?: string;
          school_id?: string;
          time_zone?: string;
        };
        Relationships: [];
      };
      subject_translations: {
        Row: {
          language_id: string;
          name: string;
          subject_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          language_id: string;
          name: string;
          subject_id: string;
          updated_at?: string;
        };
        Update: {
          language_id?: string;
          name?: string;
          subject_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "subject_translations_language_id_fkey";
            columns: ["language_id"];
            isOneToOne: false;
            referencedRelation: "languages";
            referencedColumns: ["language_id"];
          },
          {
            foreignKeyName: "subject_translations_subject_id_fkey";
            columns: ["subject_id"];
            isOneToOne: false;
            referencedRelation: "subjects";
            referencedColumns: ["subject_id"];
          },
        ];
      };
      subjects: {
        Row: {
          created_at: string;
          deleted_at: string | null;
          position: number;
          subject_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          deleted_at?: string | null;
          position?: number;
          subject_id?: string;
        };
        Update: {
          created_at?: string;
          deleted_at?: string | null;
          position?: number;
          subject_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      apply_curriculum_import: { Args: { changes: Json }; Returns: undefined };
      end_lesson: {
        Args: { class: string; lesson: string };
        Returns: undefined;
      };
      reorder_curriculum: {
        Args: { ids: string[]; kind: string };
        Returns: undefined;
      };
      skip_lesson: {
        Args: { class: string; lesson: string; skipped: boolean };
        Returns: undefined;
      };
      stale_curriculum_translations: {
        Args: Record<PropertyKey, never>;
        Returns: {
          item_id: string;
          kind: string;
          language_id: string;
          lesson_id: string;
        }[];
      };
      start_lesson: {
        Args: { class: string; lesson: string };
        Returns: undefined;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
