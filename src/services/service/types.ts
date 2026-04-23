interface ServiceCounts {
  Pending: number;
  Approved?: number;
  Rejected?: number;
  Completed?: number;
  "In Process"?: number;
}

type ServiceCountsResponse = ApiResponse<ServiceCounts>;

type ServicesResponse = ApiResponse<ListResponse<IService[]>>;

type ServiceTypesResponse = ApiResponse<IServiceType[]>;

type AddServiceRequest = {
  vehicle_id: number;
  type_id: number;
  description: string;
  pictures: string[];
  service_date: string;
};
type AddServiceResponse = ApiResponse<IService>;
type ServiceStatusResponse = ApiResponse<IServiceStatus[]>;

type UpdateServiceStatusRequest = {
  id: number;
  status_id: number;
  remark?: string;
};
type UpdateServiceStatusResponse = {
  success: boolean;
  message: string;
};

type ServiceByIdResponse = ApiResponse<IService>;

// Admin approve/reject types
type ApproveRejectServiceRequest = {
  id: number;
  action: "approve" | "reject";
  rejection_reason?: string;
};

type ApproveRejectServiceResponse = ApiResponse<{
  id: number;
  action: "approve" | "reject";
  status_id: number;
}>;

type PendingServicesResponse = ApiResponse<ListResponse<IService[]>>;
