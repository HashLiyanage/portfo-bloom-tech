import { apiDelete, apiGet, apiPost, apiPostFormData, urls } from "@api";

export interface ITrailer {
  id: string;
  trailer_size: number;
  trailer_type: string;
  model: string;
  registration_number: string;
  status: string;
  road_tax_exp_M: string;
  road_tax_exp_S: string;
  insuarance_expiry: string;
  location: string;
  ownership: string;
  inspection_date: string;
  permit_no: string;
  permit_date: string;
  registration_date: string;
  chassie_no: string;
  bmd: string;
  bonded_no: string;
  bond_expiry: string;
  image_url: string;
  remark: string;
  created_by: number;
  is_active: boolean;
  createdAt: string;
  updatedAt: string;
}

interface ITrailersListResult {
  count: number;
  rows: ITrailer[];
}

interface ITrailersListResponse {
  success: boolean;
  data?: ITrailersListResult;
  message?: string;
}

interface ITrailerByIdResponse {
  success: boolean;
  data?: ITrailer;
  message?: string;
}

export interface IAddTrailerRequest {
  id?: string;
  trailer_size: number;
  trailer_type: string;
  model: string;
  registration_number: string;
  status: string;
  road_tax_exp_M: string;
  road_tax_exp_S: string;
  insuarance_expiry: string;
  location: string;
  ownership: string;
  inspection_date: string;
  permit_no: string;
  permit_date: string;
  registration_date: string;
  chassie_no: string;
  bmd: string;
  bonded_no: string;
  bond_expiry: string;
  image_url: string;
  remark: string;
}

interface IAddTrailerResponse {
  success: boolean;
  data?: ITrailer;
  message?: string;
}

type IUpdateTrailerRequest = IAddTrailerRequest & { id: string };

interface IDeleteTrailerResponse {
  success: boolean;
  message?: string;
}

interface IUploadFileResponse {
  success?: boolean;
  message?: string;
  fileUrl?: string;
  url?: string;
  location?: string;
  s3Url?: string;
  data?: {
    fileUrl?: string;
    url?: string;
    location?: string;
    s3Url?: string;
  };
}

export const getAllTrailers = async (
  token: string,
  start = 0,
  length = 100,
  search?: string,
): Promise<ITrailersListResponse> => {
  const response = await apiGet<ITrailersListResponse>(
    urls.trailers.list(start, length, search),
    token,
  );
  return response.data;
};

export const addTrailer = async (
  token: string,
  body: IAddTrailerRequest,
): Promise<IAddTrailerResponse> => {
  const response = await apiPost<IAddTrailerResponse, IAddTrailerRequest>(
    urls.trailers.create,
    token,
    body,
  );
  return response.data;
};

export const getTrailerById = async (
  token: string,
  trailerId: string,
): Promise<ITrailerByIdResponse> => {
  const response = await apiGet<ITrailerByIdResponse>(
    urls.trailers.getById(trailerId),
    token,
  );
  return response.data;
};

export const updateTrailer = async (
  token: string,
  body: IUpdateTrailerRequest,
): Promise<IAddTrailerResponse> => {
  const response = await apiPost<IAddTrailerResponse, IUpdateTrailerRequest>(
    urls.trailers.update,
    token,
    body,
  );
  return response.data;
};

export const deleteTrailer = async (
  token: string,
  trailerId: string,
): Promise<IDeleteTrailerResponse> => {
  const response = await apiDelete<IDeleteTrailerResponse>(
    urls.trailers.delete(trailerId),
    token,
  );
  return response.data;
};

export const uploadTrailerImage = async (
  token: string,
  file: File,
  options?: {
    folder?: string;
    userId?: string | number;
  },
): Promise<string> => {
  const formData = new FormData();
  formData.append("file", file);

  if (options?.folder) {
    formData.append("folder", options.folder);
  }
  if (options?.userId !== undefined && options?.userId !== null) {
    formData.append("userId", String(options.userId));
  }

  const response = await apiPostFormData<IUploadFileResponse>(
    urls.upload.file,
    token,
    formData,
  );

  const uploadedUrl =
    response.data?.data?.fileUrl ||
    response.data?.data?.url ||
    response.data?.data?.location ||
    response.data?.data?.s3Url ||
    response.data?.fileUrl ||
    response.data?.url ||
    response.data?.location ||
    response.data?.s3Url;

  if (!uploadedUrl) {
    throw new Error(
      response.data?.message || "Upload succeeded but no file URL was returned",
    );
  }

  return uploadedUrl;
};

export const uploadVehicleImage = async (
    token: string,
    file: File,
    options?: {
      folder?: string;
      userId?: string | number;
    },
): Promise<string> => {
  const formData = new FormData();
  formData.append("file", file);

  if (options?.folder) {
    formData.append("folder", options.folder);
  }
  if (options?.userId !== undefined && options?.userId !== null) {
    formData.append("userId", String(options.userId));
  }

  const response = await apiPostFormData<IUploadFileResponse>(
      urls.upload.file,
      token,
      formData,
  );

  const uploadedUrl =
      response.data?.data?.fileUrl ||
      response.data?.data?.url ||
      response.data?.data?.location ||
      response.data?.data?.s3Url ||
      response.data?.fileUrl ||
      response.data?.url ||
      response.data?.location ||
      response.data?.s3Url;

  if (!uploadedUrl) {
    throw new Error(
        response.data?.message || "Upload succeeded but no file URL was returned",
    );
  }

  return uploadedUrl;
};