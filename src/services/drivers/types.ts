type DriversResponse = ApiResponse<ListResponse<IDriver[]>>;

type DriverResponse = ApiResponse<IDriver>;

type UpdateDriverRequest = {
  id: number;
  name: string;
  ic_number: string;
  touch_id: string;
  mobile_number: string;
  joining_date: string;
  experience_in_year: string;
  license_type: string;
  license_number: string;
  license_expiry: string;
  department: string;
  email: string;
  password: string;
  picture: string;
  dob: string;
};
type UpdateDriverResponse = ApiResponse<IDriver>;

type AddDriverRequest = {
  name: string;
  ic_number: string;
  touch_id: string;
  mobile_number: string;
  joining_date: string;
  experience_in_year: string;
  license_type: string;
  license_number: string;
  license_expiry: string;
  department: string;
  email: string;
  password: string;
  dob: string;
  rating: number;
  picture?: string;
};
type AddDriverResponse = ApiResponse<IDriver>;

type DeleteDriverResponse = MessageResponse;

type AssignVehicleRequest = {
  driver_id: number;
  vehicle_ids: number[];
};

interface AssignedVehicle {
  //response when you assign a vehicle to a driver
  id: number;
  driver_id: number;
  vehicle_id: number;
  user_id: number;
  createdAt: string;
  updatedAt: string;
}

type AssignVehicleResponse = ApiResponse<AssignedVehicle[]>;

type GetAssignedVehicleResponse = ApiResponse<IGetAssignedVehicle[]>;

type AddDriverBehaviorRequest = {
  driver_id: number;
  event_type_id: number;
  behavior_date: string;
  description: string;
};

type AddDriverBehaviorResponse = ApiResponse<{
  id: number;
  driver_id: number;
  event_type_id: number;
  behavior_date: string;
  description: string;
  user_id: number;
  updatedAt: string;
  createdAt: string;
}>;

type DriverBehaviorResponse = ApiResponse<ListResponse<IDriverActivity[]>>;

type DriverBehaviorEventType = ApiResponse<
  {
    id: number;
    name: string;
    rating: number;
    is_active: boolean;
    createdAt: string;
    updatedAt: null | string;
  }[]
>;

type QRScanDeviceDetailsResponse = ApiResponse<QRScanDeviceDetails, "result">;

type ChecklistListResponse = ApiResponse<IChecklist[]>;
type ChecklistRecordResponse = ApiResponse<IChecklist>;
type AddChecklistItemRequest = { name: string };
type UpdateChecklistItemRequest = { id: number; name: string };

type AddNewTaskRequest = {
  vehicle_id: number;
  checklist: string; //"Tyre Ok, Body Change, Body Ok, Brake Ok",
  start_time: string;
};

type AddNewTaskResponse = ApiResponse<
  Omit<
    ITask,
    | "end_time"
    | "user_id"
    | "is_active"
    | "vehicle_reg_no"
    | "vehicle_icon"
    | "IMEI"
    | "driver_name"
  >
>;

type EndTaskRequest = {
  task_id: number;
  end_time: string;
};

type EndTaskResponse = MessageResponse;

type GetTaskListResponse = ApiResponse<ListResponse<ITask[]>>;

type AddWorkingTimeRequest = {
  id: number;
  start_date_time: string;
  end_date_time: string;
};
type AddWorkingTimeResponse = ApiResponse<IDriver>;

// Driver Leave Types
interface IDriverLeave {
  id: number;
  driver_id: number;
  leave_type: string;
  start_date: string;
  end_date: string;
  reason: string;
  admin_remark: string | null;
  supporting_documents?: string[];
  status:
    | "Pending"
    | "Approved"
    | "Rejected"
    | "pending"
    | "accepted"
    | "rejected";
  reviewed_by: number | null;
  reviewed_at: string | null;
  rejection_reason: string | null;
  created_by: number;
  createdAt: string;
  updatedAt?: string;
  is_active?: boolean;
  driver?: {
    id: number;
    name: string;
    mobile_number: string;
    picture: string;
    User?: {
      email: string;
    };
  };
  user?: {
    id: number;
    name: string;
    email: string;
    phone?: string;
    profile_picture?: string | null;
  };
  creator?: {
    id: number;
    name: string;
    email: string;
  };
  reviewer?: {
    id: number;
    name: string;
    email: string;
  } | null;
}

type LeavesResponse = ApiResponse<{
  rows: IDriverLeave[];
  count: number;
  page: number;
  limit: number;
  totalPages: number;
}>;

type PendingLeavesResponse = ApiResponse<{
  rows: IDriverLeave[];
  count: number;
  page: number;
  limit: number;
  totalPages: number;
}>;

type ApproveRejectLeaveRequest = {
  id: number;
  action: "approve" | "reject";
  rejection_reason?: string;
};

type ApproveRejectLeaveResponse = ApiResponse<{
  id: number;
  action: "approve" | "reject";
  status: "accepted" | "rejected";
  leave: IDriverLeave;
}>;

type LeaveByIdResponse = ApiResponse<IDriverLeave>;

type PendingLeaveCountResponse = ApiResponse<{
  pendingCount: number;
}>;

type LeaveStatisticsResponse = ApiResponse<{
  total: number;
  pending: number;
  accepted: number;
  rejected: number;
  byType: Array<{
    leave_type: string;
    count: number;
  }>;
}>;

// Driver Statistics
interface DriverStatistics {
  total: number;
  available: number;
  unavailable: number;
  onLeave: number;
}

type DriverStatisticsResponse = ApiResponse<DriverStatistics>;

// Driver Status Update
type UpdateDriverStatusRequest = {
  driver_id: number;
  available_status: boolean;
};

type UpdateDriverStatusResponse = ApiResponse<{
  driver_id: number;
  available_status: boolean;
  driver?: {
    id: number;
    name: string;
    available_status: boolean;
    User?: {
      email: string;
      name: string;
    };
  };
}>;
