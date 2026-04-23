import { ApiResponse, ListResponse, MessageResponse } from "@api/types";

export interface IContainer {
  id: number;
  container_number: string;
  size_code: string;
  next_service_date: string;
  tare_weight: number;
  max_load: number;
  gross_mass: number;
  cubic_capacity: string;
  manufacture_name: string;
  manufacture_date: string;
  leasing_company: string;
  container_type: string;
  condition: string;
  picture: string | null;
  is_active: boolean;
  created_by: number;
  createdAt: string;
  updatedAt: string;
}

export interface IAddContainerRequest {
  container_number: string;
  size_code: string;
  next_service_date: string;
  tare_weight: number;
  max_load: number;
  gross_mass: number;
  cubic_capacity: string;
  manufacture_name: string;
  manufacture_date: string;
  leasing_company: string;
  container_type: string;
  condition: string;
  picture?: string;
}

export interface IUpdateContainerRequest extends IAddContainerRequest {
  id: number;
}

export type ContainersListResponse = ApiResponse<ListResponse<IContainer[]>>;
export type ContainerByIdResponse = ApiResponse<IContainer>;
export type AddContainerResponse = ApiResponse<IContainer>;
export type UpdateContainerResponse = ApiResponse<IContainer>;
export type DeleteContainerResponse = MessageResponse;

