import { apiDelete, apiGet, apiPost, apiPostFormData, urls } from "@api";

export type BannerManagementBanner = {
  id: number;
  image: string;
  url?: string | null;
  is_active?: boolean;
  banner_type?: string;
  createdAt?: string;
  updatedAt?: string;
};

type BannerListResult = {
  count: number;
  rows: BannerManagementBanner[];
};

type BannerListResponse = {
  success?: boolean;
  message?: string;
  data?: BannerListResult;
};

type BannerCreateResponse = {
  success?: boolean;
  message?: string;
  data?: BannerManagementBanner;
};

type BannerDeleteResponse = {
  success?: boolean;
  message?: string;
};

type UploadFileResponse = {
  success?: boolean;
  message?: string;
  data?: {
    fileUrl?: string;
  };
  fileUrl?: string;
};

const extractUploadedFileUrl = (response: UploadFileResponse) => {
  return response.data?.fileUrl ?? response.fileUrl ?? "";
};

export const getBannerManagementList = async (token: string) => {
  const response = await apiGet<BannerListResponse>(
    urls.banner.adminList,
    token,
  );
  return response.data;
};

export const createBanner = async (
  token: string,
  body: {
    image: string;
    url?: string | null;
    banner_type?: string;
    is_active?: boolean;
  },
) => {
  const response = await apiPost<BannerCreateResponse, typeof body>(
    urls.banner.create,
    token,
    body,
  );

  return response.data;
};

export const deleteBanner = async (token: string, bannerId: number) => {
  const response = await apiDelete<BannerDeleteResponse>(
    urls.banner.delete(bannerId),
    token,
  );

  return response.data;
};

export const uploadBannerImage = async (token: string, file: File) => {
  const formData = new FormData();
  formData.append("folder", "banners");
  formData.append("file", file);

  const response = await apiPostFormData<UploadFileResponse>(
    urls.upload.file,
    token,
    formData,
  );

  const fileUrl = extractUploadedFileUrl(response.data);

  if (!fileUrl) {
    throw new Error(
      response.data?.message ||
        "Upload succeeded but no file URL was returned.",
    );
  }

  return fileUrl;
};
