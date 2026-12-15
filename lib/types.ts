export type UserRole = 'seeker' | 'employer' | 'admin';

export type WorkMode = 'remote' | 'hybrid' | 'onsite';

export type EmploymentType =
  | 'full-time'
  | 'part-time'
  | 'internship'
  | 'freelance'
  | 'contract';

export type ExperienceLevel = 'entry' | 'mid' | 'senior' | 'lead';

export type JobStatus = 'draft' | 'open' | 'paused' | 'closed';

export type ApplicationStatus =
  | 'applied'
  | 'under_review'
  | 'shortlisted'
  | 'interview'
  | 'selected'
  | 'rejected';

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          role: UserRole;
          avatar_url: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          full_name?: string;
          role?: UserRole;
          avatar_url?: string | null;
        };
        Update: {
          email?: string;
          full_name?: string;
          role?: UserRole;
          avatar_url?: string | null;
        };
      };
      companies: {
        Row: {
          id: string;
          owner_id: string | null;
          name: string;
          logo_url: string | null;
          industry: string | null;
          location: string | null;
          size: string | null;
          website: string | null;
          description: string | null;
          culture: string | null;
          benefits: string | null;
          is_verified: boolean;
          is_demo: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          owner_id?: string | null;
          name: string;
          logo_url?: string | null;
          industry?: string | null;
          location?: string | null;
          size?: string | null;
          website?: string | null;
          description?: string | null;
          culture?: string | null;
          benefits?: string | null;
          is_verified?: boolean;
          is_demo?: boolean;
        };
        Update: Partial<Database['public']['Tables']['companies']['Insert']>;
      };
      recruiter_profiles: {
        Row: {
          id: string;
          user_id: string;
          company_id: string;
          job_title: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          company_id: string;
          job_title?: string | null;
        };
        Update: Partial<Database['public']['Tables']['recruiter_profiles']['Insert']>;
      };
      job_seeker_profiles: {
        Row: {
          id: string;
          user_id: string;
          headline: string | null;
          summary: string | null;
          resume_url: string | null;
          experience_level: string | null;
          education: string | null;
          portfolio_url: string | null;
          linkedin_url: string | null;
          preferred_role: string | null;
          preferred_industry: string | null;
          preferred_employment_type: string | null;
          preferred_location_type: string | null;
          availability: string | null;
          years_experience: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          headline?: string | null;
          summary?: string | null;
          resume_url?: string | null;
          experience_level?: string | null;
          education?: string | null;
          portfolio_url?: string | null;
          linkedin_url?: string | null;
          preferred_role?: string | null;
          preferred_industry?: string | null;
          preferred_employment_type?: string | null;
          preferred_location_type?: string | null;
          availability?: string | null;
          years_experience?: number | null;
        };
        Update: Partial<Database['public']['Tables']['job_seeker_profiles']['Insert']>;
      };
      candidate_skills: {
        Row: {
          id: string;
          seeker_id: string;
          skill: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          seeker_id?: string;
          skill: string;
        };
        Update: Partial<Database['public']['Tables']['candidate_skills']['Insert']>;
      };
      jobs: {
        Row: {
          id: string;
          company_id: string;
          title: string;
          description: string;
          responsibilities: string | null;
          skills: string | null;
          qualifications: string | null;
          category: string | null;
          location: string | null;
          work_mode: WorkMode | null;
          employment_type: EmploymentType | null;
          experience_level: ExperienceLevel | null;
          salary_min: number | null;
          salary_max: number | null;
          application_deadline: string | null;
          status: JobStatus;
          views: number;
          is_demo: boolean;
          demo_key: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          company_id: string;
          title: string;
          description?: string;
          responsibilities?: string | null;
          skills?: string | null;
          qualifications?: string | null;
          category?: string | null;
          location?: string | null;
          work_mode?: WorkMode | null;
          employment_type?: EmploymentType | null;
          experience_level?: ExperienceLevel | null;
          salary_min?: number | null;
          salary_max?: number | null;
          application_deadline?: string | null;
          status?: JobStatus;
          is_demo?: boolean;
        };
        Update: Partial<Database['public']['Tables']['jobs']['Insert']>;
      };
      applications: {
        Row: {
          id: string;
          job_id: string;
          seeker_id: string;
          cover_letter: string | null;
          resume_url: string | null;
          status: ApplicationStatus;
          employer_notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          job_id: string;
          seeker_id?: string;
          cover_letter?: string | null;
          resume_url?: string | null;
          status?: ApplicationStatus;
        };
        Update: {
          status?: ApplicationStatus;
          employer_notes?: string | null;
          cover_letter?: string | null;
          resume_url?: string | null;
          updated_at?: string;
        };
      };
      saved_jobs: {
        Row: {
          id: string;
          job_id: string;
          seeker_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          job_id: string;
          seeker_id?: string;
        };
        Update: Partial<Database['public']['Tables']['saved_jobs']['Insert']>;
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          body: string | null;
          type: string | null;
          link: string | null;
          is_read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          title: string;
          body?: string | null;
          type?: string | null;
          link?: string | null;
          is_read?: boolean;
        };
        Update: {
          is_read?: boolean;
        };
      };
      interviews: {
        Row: {
          id: string;
          application_id: string;
          scheduled_at: string;
          stage: string | null;
          meeting_link: string | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          application_id: string;
          scheduled_at: string;
          stage?: string | null;
          meeting_link?: string | null;
          notes?: string | null;
        };
        Update: {
          scheduled_at?: string;
          stage?: string | null;
          meeting_link?: string | null;
          notes?: string | null;
        };
      };
      reports: {
        Row: {
          id: string;
          reporter_id: string;
          target_type: 'job' | 'company' | 'user';
          target_id: string;
          reason: string;
          status: 'pending' | 'resolved' | 'dismissed';
          created_at: string;
        };
        Insert: {
          id?: string;
          reporter_id?: string;
          target_type: 'job' | 'company' | 'user';
          target_id: string;
          reason: string;
          status?: 'pending' | 'resolved' | 'dismissed';
        };
        Update: {
          status?: 'pending' | 'resolved' | 'dismissed';
        };
      };
    };
  };
}

export type JobWithCompany = Database['public']['Tables']['jobs']['Row'] & {
  companies: Database['public']['Tables']['companies']['Row'] | null;
};

export type SeekerProfile = Database['public']['Tables']['job_seeker_profiles']['Row'];
export type Company = Database['public']['Tables']['companies']['Row'];
export type Job = Database['public']['Tables']['jobs']['Row'];
export type Application = Database['public']['Tables']['applications']['Row'];
export type NotificationRow = Database['public']['Tables']['notifications']['Row'];
export type PlatformUser = Database['public']['Tables']['users']['Row'];
