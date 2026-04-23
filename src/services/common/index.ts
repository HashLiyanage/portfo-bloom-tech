import { apiGet, urls } from "@api";

export const getDashCounts = async (token: string) => {
  const response = await apiGet<DashCountsResponse>(urls.dashboard.counts, token);
  return response.data;
};

export const getRepeatedMaintenance = async (token: string, startDate: string, endDate: string) => {
  const response = await apiGet<RepeatedMaintenances>(
    urls.dashboard.repeatedMaintenance(startDate, endDate),
    token
  );
  return response.data;
};

export const getRepeatedAlarms = async (token: string, startDate: string, endDate: string) => {
  const response = await apiGet<RepeatedAlarms>(
    urls.dashboard.repeatedAlarms(startDate, endDate),
    token
  );
  return response.data;
};

export const getMostMileage = async (token: string, startDate: string, endDate: string) => {
  const response = await apiGet<RepeatedMileage>(urls.dashboard.repeatedMileage(startDate, endDate), token);
  return response.data;
};
