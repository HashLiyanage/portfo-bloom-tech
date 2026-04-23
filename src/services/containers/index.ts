import { apiGet, apiPost, apiDelete, urls } from "@api";
import {
  ContainersListResponse,
  ContainerByIdResponse,
  AddContainerResponse,
  UpdateContainerResponse,
  DeleteContainerResponse,
  IAddContainerRequest,
  IUpdateContainerRequest,
} from "./types";

export const getAllContainers = async (token: string): Promise<ContainersListResponse> => {
  const response = await apiGet<ContainersListResponse>(urls.containers.list, token);
  return response.data;
};

export const getContainerById = async (
  token: string,
  containerId: string
): Promise<ContainerByIdResponse> => {
  const response = await apiGet<ContainerByIdResponse>(urls.containers.getById(containerId), token);
  return response.data;
};

export const addContainer = async (
  token: string,
  body: IAddContainerRequest
): Promise<AddContainerResponse> => {
  const response = await apiPost<AddContainerResponse, IAddContainerRequest>(
    urls.containers.create,
    token,
    body
  );
  return response.data;
};

export const updateContainer = async (
  token: string,
  body: IUpdateContainerRequest
): Promise<UpdateContainerResponse> => {
  const response = await apiPost<UpdateContainerResponse, IUpdateContainerRequest>(
    urls.containers.update,
    token,
    body
  );
  return response.data;
};

export const deleteContainer = async (
  token: string,
  containerId: string
): Promise<DeleteContainerResponse> => {
  const response = await apiDelete<DeleteContainerResponse>(urls.containers.delete(containerId), token);
  return response.data;
};

