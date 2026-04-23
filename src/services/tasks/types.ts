export interface ITaskCustomer {
  id: number;
  company: string;
  email: string;
  phone: string;
}

export interface ITaskCompanyPort {
  id: number;
  name: string;
  type: string;
  address: string;
  latitude: string;
  longitude: string;
  contact_person: string;
  contact_phone: string;
  contact_email: string;
  port_code: string;
  is_active: boolean;
  created_by: number;
  createdAt: string;
  updatedAt: string;
}

export interface ITask {
  id: number;
  job_type: "pickup" | "dropoff" | "both";
  service_request_type?: "Export" | "Import" | null;
  rot_number: string;
  job_number: string;
  customer_id: number;
  pickup_company_port_id: number | null;
  pickup_location_address: string | null;
  pickup_latitude: string | null;
  pickup_longitude: string | null;
  pickup_suggested_datetime: string | null;
  ready_for_pickup: boolean;
  pickup_documents: string | string[] | null;
  pickup_container_image_url?: string | null;
  pickup_trailer_image_url?: string | null;
  pickup_seal_image_url?: string | null;
  pickup_seal_code?: string | null;
  pre_gate_documents: string | string[] | null;
  proof_of_pickup_pictures: string | null;
  pickup_status: string;
  dropoff_company_port_id: number | null;
  dropoff_location_address: string | null;
  dropoff_latitude: string | null;
  dropoff_longitude: string | null;
  dropoff_suggested_datetime: string | null;
  ready_for_dropoff: boolean;
  dropoff_documents: string | string[] | null;
  dropoff_container_image_url?: string | null;
  dropoff_trailer_image_url?: string | null;
  dropoff_seal_image_url?: string | null;
  dropoff_seal_code?: string | null;
  dropoff_consignment_note_image_url?: string | null;
  proof_of_dropoff_pictures: string | null;
  dropoff_status: string;
  container_number: string;
  container_type: string;
  container_size: string;
  container_year: number;
  ro_document: string | null;
  assigned_truck_id: number | null;
  assigned_trailer_id: number | null;
  assigned_driver_id: number | null;
  task_status: string;
  accepted_at: string | null;
  rejected_at: string | null;
  rejection_reason: string | null;
  created_by: number;
  createdAt: string;
  updatedAt: string;
  customer: ITaskCustomer;
  pickupCompanyPort: ITaskCompanyPort | null;
  dropoffCompanyPort: ITaskCompanyPort | null;
  assignedTruck: any | null;
  assignedTrailer: any | null;
  assignedDriver: any | null;
}

export interface ITasksListData {
  rows: ITask[];
  count: number;
  page: number;
  limit: number;
  totalPages: number;
}

export type TasksResponse = {
  success: boolean;
  data: ITasksListData;
};

export type TaskDetailResponse = {
  success: boolean;
  data: ITask;
};

export interface ICreateTaskRequest {
  // Customer ID (required by backend)
  customer_id: number;
  service_request_type?: "Export" | "Import";
  // Task type
  job_type: "pickup" | "dropoff" | "both";
  // Pickup details (optional based on job_type)
  pickup_company_port_id?: number | null;
  pickup_company_port_name?: string | null;
  pickup_phone?: string | null;
  pickup_contact_person?: string | null;
  pickup_location_address?: string | null;
  pickup_latitude?: number | null;
  pickup_longitude?: number | null;
  pickup_suggested_datetime?: string | null;
  // Dropoff details (optional based on job_type)
  dropoff_company_port_id?: number | null;
  dropoff_company_port_name?: string | null;
  dropoff_phone?: string | null;
  dropoff_contact_person?: string | null;
  dropoff_location_address?: string | null;
  dropoff_latitude?: number | null;
  dropoff_longitude?: number | null;
  dropoff_suggested_datetime?: string | null;
  // Container details
  container_number?: string | null;
  container_type?: string | null;
  container_size?: string | null;
  container_year?: number | null;
  rot_number?: string | null;
  job_number?: string | null;
  ro_document?: string | null;
}

export interface IUpdateTaskStatusRequest {
  task_id: number;
  task_status_id?: number;
  task_status?:
    | "pending"
    | "accepted"
    | "rejected"
    | "in_progress"
    | "completed"
    | "cancelled";
  ready_for_pickup?: boolean;
  pickup_status_id?: number;
  pickup_container_image_url?: string | null;
  pickup_trailer_image_url?: string | null;
  pickup_seal_image_url?: string | null;
  pickup_seal_code?: string | null;
  pre_gate_documents?: string | string[] | null;
  rot_number?: string | null;
  job_number?: string | null;
  dropoff_container_image_url?: string | null;
  dropoff_trailer_image_url?: string | null;
  dropoff_seal_image_url?: string | null;
  dropoff_seal_code?: string | null;
  dropoff_consignment_note_image_url?: string | null;
  pickup_status?:
    | "pending"
    | "accepted"
    | "rejected"
    | "picked_up_and_onway"
    | "dropped_off";
  dropoff_status?:
    | "pending"
    | "accepted"
    | "rejected"
    | "picked_up_and_onway"
    | "dropped_off";
  rejection_reason?: string; // Required if task_status is "rejected"
}

export interface IAssignTaskRequest {
  task_id: number;
  assigned_driver_id: number; // Required - must always be provided
  assigned_truck_id?: number | null; // Optional - only send when assigning/updating vehicle
  assigned_trailer_id?: number | null; // Optional - only send when assigning/updating trailer
}

export type AssignTaskResponse = {
  success: boolean;
  message: string;
  data?: ITask;
};

export type CreateTaskResponse = {
  success: boolean;
  message: string;
  data?: ITask;
};

export type UpdateTaskStatusResponse = {
  success: boolean;
  message: string;
  data?: ITask;
};
