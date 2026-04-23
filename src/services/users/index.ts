import { apiGet, apiPost, urls } from "@api";

export interface IUserTypeOption {
  id: number;
  name: string;
  is_active?: boolean;
}

export interface IManagedUser {
  id: number;
  name: string;
  email: string;
  user_type_id: number;
  user_type?: {
    name?: string;
  };
  UserType?: {
    name?: string;
  };
  is_active?: boolean | number;
  createdAt?: string;
  updatedAt?: string;
}

export type GetUserTypesResponse = {
  success: boolean;
  data: {
    rows: IUserTypeOption[];
    count: number;
  };
};

export type GetManagedUsersResponse = {
  success: boolean;
  data: {
    rows: IManagedUser[];
    count: number;
  };
};

export type CreateManagedUserRequest = {
  name: string;
  email: string;
  password: string;
  user_type_id: number;
};

export type CreateManagedUserResponse = {
  success: boolean;
  message: string;
  data?: IManagedUser;
};

export type DashboardTaskTableColumnsResponse = {
  success: boolean;
  message?: string;
  data?: {
    columns?: string[];
  };
};

export const getUserTypes = async (token: string) => {
  const response = await apiGet<GetUserTypesResponse>(
    urls.user.getUserTypes,
    token,
  );
  return response.data;
};

export const getManagedUsers = async (token: string) => {
  const response = await apiGet<GetManagedUsersResponse>(
    urls.user.getManagedUsers,
    token,
  );
  return response.data;
};

export const createManagedUser = async (
  token: string,
  body: CreateManagedUserRequest,
) => {
  const response = await apiPost<
    CreateManagedUserResponse,
    CreateManagedUserRequest
  >(urls.user.createManagedUser, token, body);
  return response.data;
};

export const getDashboardTaskTableColumns = async (token: string) => {
  const response = await apiGet<DashboardTaskTableColumnsResponse>(
    urls.user.getDashboardTableColumns,
    token,
  );
  return response.data;
};

export const updateDashboardTaskTableColumns = async (
  token: string,
  columns: string[],
) => {
  const response = await apiPost<
    DashboardTaskTableColumnsResponse,
    { columns: string[] }
  >(urls.user.updateDashboardTableColumns, token, { columns });
  return response.data;
};
