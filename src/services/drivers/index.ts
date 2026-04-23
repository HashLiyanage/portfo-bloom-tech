import { apiDelete, apiGet, apiPost, urls } from "@api";

export const getDrivers = async (token: string): Promise<DriversResponse> => {
  // console.log('fetching drivers', urls.driver.list);
  const response = await apiGet<DriversResponse>(urls.driver.list, token);
  return response.data;
};

export const getDriversUnfiltered = async (
  token: string,
): Promise<DriversResponse> => {
  const response = await apiGet<DriversResponse>(
    urls.driver.listUnfiltered,
    token,
  );
  return response.data;
};

export const getDriverById = async (
  token: string,
  driverId: string,
): Promise<DriverResponse> => {
  const response = await apiGet<DriverResponse>(
    urls.driver.getById(driverId),
    token,
  );
  return response.data;
};

export const deleteDriver = async (
  token: string,
  driverId: string,
): Promise<DeleteDriverResponse> => {
  const response = await apiDelete<DeleteDriverResponse>(
    urls.driver.delete(driverId),
    token,
  );
  return response.data;
};

export const updateDriver = async (
  token: string,
  body: UpdateDriverRequest,
): Promise<UpdateDriverResponse> => {
  const response = await apiPost<UpdateDriverResponse, UpdateDriverRequest>(
    urls.driver.update,
    token,
    body,
  );
  return response.data;
};

export const addDriver = async (
  token: string,
  body: AddDriverRequest,
): Promise<AddDriverResponse> => {
  const response = await apiPost<AddDriverResponse, AddDriverRequest>(
    urls.driver.create,
    token,
    body,
  );
  return response.data;
};

export const assignVehicles = async (
  token: string,
  body: AssignVehicleRequest,
): Promise<AssignVehicleResponse> => {
  const response = await apiPost<AssignVehicleResponse, AssignVehicleRequest>(
    urls.driver.assignVehicles,
    token,
    body,
  );
  return response.data;
};

export const getAssignedVehicles = async (token: string, driverId: string) => {
  const response = await apiGet<GetAssignedVehicleResponse>(
    urls.driver.getAssignedVehicles(driverId),
    token,
  );
  return response.data;
};

export const addDriverBehavior = async (
  token: string,
  body: AddDriverBehaviorRequest,
): Promise<AddDriverBehaviorResponse> => {
  const response = await apiPost<
    AddDriverBehaviorResponse,
    AddDriverBehaviorRequest
  >(urls.driver.addBehavior, token, body);
  return response.data;
};

export const getDriverBehaviorByDriverId = async (
  token: string,
  driverId: string,
): Promise<DriverBehaviorResponse> => {
  const response = await apiGet<DriverBehaviorResponse>(
    urls.driver.getBehaviorByDriverId(driverId),
    token,
  );
  return response.data;
};

export const getBehaviorEventTypes = async (
  token: string,
): Promise<DriverBehaviorEventType> => {
  const response = await apiGet<DriverBehaviorEventType>(
    urls.driver.getBehaviorEventType,
    token,
  );
  return response.data;
};

export const qrScanDeviceDetails = async (
  token: string,
  imei: string,
): Promise<QRScanDeviceDetailsResponse> => {
  console.log("api called");
  const response = await apiGet<QRScanDeviceDetailsResponse>(
    urls.driver.qrScan(imei),
    token,
  );
  return response.data;
};

export const getCheckList = async (
  token: string,
): Promise<ChecklistListResponse> => {
  const response = await apiGet<ChecklistListResponse>(
    urls.driver.getCheckList,
    token,
  );
  return response.data;
};

export const addChecklistItem = async (
  token: string,
  body: AddChecklistItemRequest,
): Promise<ChecklistRecordResponse> => {
  const response = await apiPost<
    ChecklistRecordResponse,
    AddChecklistItemRequest
  >(urls.driver.addChecklistItem, token, body);
  return response.data;
};

export const updateChecklistItem = async (
  token: string,
  body: UpdateChecklistItemRequest,
): Promise<ChecklistRecordResponse> => {
  const response = await apiPost<
    ChecklistRecordResponse,
    UpdateChecklistItemRequest
  >(urls.driver.updateChecklistItem, token, body);
  return response.data;
};

export const deleteChecklistItem = async (
  token: string,
  checklistItemId: number,
): Promise<ChecklistRecordResponse> => {
  const response = await apiDelete<ChecklistRecordResponse>(
    urls.driver.deleteChecklistItem(checklistItemId),
    token,
  );
  return response.data;
};

export const addTask = async (
  token: string,
  body: AddNewTaskRequest,
): Promise<AddNewTaskResponse> => {
  const response = await apiPost<AddNewTaskResponse, AddNewTaskRequest>(
    urls.driver.addNewTask,
    token,
    body,
  );
  return response.data;
};

export const endTask = async (
  token: string,
  body: EndTaskRequest,
): Promise<EndTaskResponse> => {
  const response = await apiPost<EndTaskResponse, EndTaskRequest>(
    urls.driver.endTask,
    token,
    body,
  );
  return response.data;
};

export const getTaskList = async (
  token: string,
): Promise<GetTaskListResponse> => {
  const response = await apiGet<GetTaskListResponse>(
    urls.driver.getTaskList,
    token,
  );
  return response.data;
};

export const addDriverWorkingTime = async (
  token: string,
  body: AddWorkingTimeRequest,
) => {
  const response = await apiPost<AddWorkingTimeResponse, AddWorkingTimeRequest>(
    urls.driver.addDriverWorkingTime,
    token,
    body,
  );
  return response.data;
};

// Driver Leave Management (Admin)
export const getPendingLeaves = async (
  token: string,
  page?: number,
  limit?: number,
): Promise<PendingLeavesResponse> => {
  const response = await apiGet<PendingLeavesResponse>(
    urls.driver.leave.getAll({ status: "Pending", page, limit }),
    token,
  );
  return response.data;
};

export const getAllLeaves = async (
  token: string,
  filters?: {
    driver_id?: number;
    status?: string;
    leave_type?: string;
    start_date?: string;
    end_date?: string;
    page?: number;
    limit?: number;
  },
): Promise<LeavesResponse> => {
  const response = await apiGet<LeavesResponse>(
    urls.driver.leave.getAll(filters),
    token,
  );
  return response.data;
};

export const approveRejectLeave = async (
  token: string,
  body: ApproveRejectLeaveRequest,
): Promise<ApproveRejectLeaveResponse> => {
  const response = await apiPost<
    ApproveRejectLeaveResponse,
    ApproveRejectLeaveRequest
  >(urls.driver.leave.approveReject, token, body);
  return response.data;
};

export const getLeaveById = async (
  token: string,
  leaveId: string,
): Promise<LeaveByIdResponse> => {
  const response = await apiGet<LeaveByIdResponse>(
    urls.driver.leave.getById(leaveId),
    token,
  );
  return response.data;
};

export const getLeavesByDriver = async (
  token: string,
  driverId: string,
  filters?: { status?: string; page?: number; limit?: number },
): Promise<LeavesResponse> => {
  const response = await apiGet<LeavesResponse>(
    urls.driver.leave.getByDriver(driverId, filters),
    token,
  );
  return response.data;
};

export const getPendingLeaveCount = async (
  token: string,
): Promise<PendingLeaveCountResponse> => {
  const response = await apiGet<PendingLeaveCountResponse>(
    urls.driver.leave.pendingCount,
    token,
  );
  return response.data;
};

export const getLeaveStatistics = async (
  token: string,
): Promise<LeaveStatisticsResponse> => {
  const response = await apiGet<LeaveStatisticsResponse>(
    urls.driver.leave.statistics,
    token,
  );
  return response.data;
};

export const getDriverStatistics = async (
  token: string,
): Promise<DriverStatisticsResponse> => {
  console.log("Fetching driver statistics from:", urls.driver.getStatistics);
  const response = await apiGet<DriverStatisticsResponse>(
    urls.driver.getStatistics,
    token,
  );
  console.log("Driver statistics raw response:", response);
  return response.data;
};

export const updateDriverStatus = async (
  token: string,
  body: UpdateDriverStatusRequest,
): Promise<UpdateDriverStatusResponse> => {
  const response = await apiPost<
    UpdateDriverStatusResponse,
    UpdateDriverStatusRequest
  >(urls.driver.updateStatus, token, body);
  return response.data;
};
