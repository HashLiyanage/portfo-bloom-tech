import { apiGet, apiPost, urls } from "@api";
import {
  TasksResponse,
  TaskDetailResponse,
  ICreateTaskRequest,
  IUpdateTaskStatusRequest,
  CreateTaskResponse,
  UpdateTaskStatusResponse,
  IAssignTaskRequest,
  AssignTaskResponse,
} from "./types";

export const getAllTasks = async (
  token: string,
  jobType?: string,
  columnFilters?: Record<string, string | undefined | null>,
): Promise<TasksResponse> => {
  const searchParams = new URLSearchParams();
  if (jobType) {
    searchParams.set("job_type", jobType);
  }
  if (columnFilters) {
    Object.entries(columnFilters).forEach(([key, value]) => {
      const normalized = String(value ?? "").trim();
      if (normalized) {
        searchParams.set(key, normalized);
      }
    });
  }
  const query = searchParams.toString();
  const url = `${urls.tasks.getAll}${query ? `?${query}` : ""}`;
  const response = await apiGet<TasksResponse>(url, token);
  return response.data;
};

export const getMyTasks = async (token: string): Promise<TasksResponse> => {
  const response = await apiGet<TasksResponse>(urls.tasks.getMyTasks, token);
  return response.data;
};

export const getTaskById = async (
  token: string,
  taskId: string | number,
): Promise<TaskDetailResponse> => {
  const response = await apiGet<TaskDetailResponse>(
    urls.tasks.getById(taskId),
    token,
  );
  return response.data;
};

// Public API - uses guest token for authentication
import { getOrInitializeGuestToken } from "@utility";

export const createTask = async (
  body: ICreateTaskRequest,
  token?: string,
): Promise<CreateTaskResponse> => {
  const authToken =
    token && token.trim() !== "" ? token : await getOrInitializeGuestToken();
  const response = await apiPost<CreateTaskResponse, ICreateTaskRequest>(
    urls.tasks.create,
    authToken,
    body,
  );
  return response.data;
};

// Public API - uses guest token for authentication
export const getTasksByCustomer = async (
  email: string,
): Promise<TasksResponse> => {
  const token = await getOrInitializeGuestToken();
  const response = await apiGet<TasksResponse>(
    urls.tasks.getByCustomer(email),
    token,
  );
  return response.data;
};

// Public API - uses guest token - Get all tasks (using existing endpoint)
export const getAllPublicTasks = async (): Promise<TasksResponse> => {
  const token = await getOrInitializeGuestToken();
  // Use existing getAll endpoint with guest token
  const response = await apiGet<TasksResponse>(urls.tasks.getAll, token);
  return response.data;
};

// Public API - uses guest token for authentication
export const updateTaskStatus = async (
  body: IUpdateTaskStatusRequest,
): Promise<UpdateTaskStatusResponse> => {
  const token = await getOrInitializeGuestToken();
  const response = await apiPost<
    UpdateTaskStatusResponse,
    IUpdateTaskStatusRequest
  >(urls.tasks.updateStatus, token, body);
  return response.data;
};

// Authenticated API - uses current user token for admin/internal flows
export const updateTaskStatusAuthenticated = async (
  token: string,
  body: IUpdateTaskStatusRequest,
): Promise<UpdateTaskStatusResponse> => {
  const response = await apiPost<
    UpdateTaskStatusResponse,
    IUpdateTaskStatusRequest
  >(urls.tasks.updateStatus, token, body);
  return response.data;
};

// Assign driver/vehicle to task (authenticated)
export const assignTask = async (
  token: string,
  body: IAssignTaskRequest,
): Promise<AssignTaskResponse> => {
  const response = await apiPost<AssignTaskResponse, IAssignTaskRequest>(
    urls.tasks.assign,
    token,
    body,
  );
  return response.data;
};
