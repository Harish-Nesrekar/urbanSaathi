
export type Attachment = {
  id: number;
  mime_type?: string;
  file_name?: string;
  original_name?: string;
  url?: string;
};

export type Complaint = {
  id: number;
  title?: string;
  description?: string;
  status: string;
  department?: string;
  department_name?: string;
  priority?: string;
  location?: string;
  address?: string;
  latitude?: number | string | null;
  longitude?: number | string | null;
  coordinates?:
    | { latitude?: number | string; longitude?: number | string }
    | string
    | null;
  created_at?: string;
  updated_at?: string;
  assigned_at?: string;
  resolved_at?: string;
  closed_at?: string;
  citizen_id?: number | string;
  citizen_name?: string;
  citizen_phone?: string;
  citizen_email?: string;
  citizen?: {
    id?: number | string;
    name?: string;
    full_name?: string;
    phone?: string;
    email?: string;
  };
  assigned_employee_name?: string;
  resolution_notes?: string;
  remarks?: string;
  attachments?: Attachment[] | string | null;
};

export type DepartmentResponse = {
  department?: string | { id?: number; name?: string };
  department_name?: string;
  employee?: {
    id?: number;
    full_name?: string;
  };
  complaints?: Complaint[];
  total?: number;
  message?: string;
};

export type EmployeeUser = {
  id?: number;
  user_id?: number;
  full_name?: string;
  name?: string;
  email?: string;
  role?: string;
  department_id?: number;
  department?: string | { id?: number; name?: string };
};

export type ActiveTab = "ALL" | "PENDING" | "IN_PROGRESS" | "RESOLVED";
