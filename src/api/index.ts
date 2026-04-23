import { Libraries } from "@react-google-maps/api";
import type { AxiosResponse } from "axios";
import axios from "axios";

// Use environment variable for BASE_URL, fallback to localhost for development
export const BASE_URL =
  import.meta.env.VITE_BASE_URL || "http://localhost:3000";
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "";
export const ALLOW_OPTIONAL_SOCKET_URL = ["true", "1", "yes"].includes(
  String(import.meta.env.VITE_AllowOptioalSocketURL || "true").toLowerCase(),
);
export const BASE_USER_URL = `${BASE_URL}/user`;
export const BASE_DEVICE_URL = `${BASE_URL}/device`;
export const BASE_VEHICLE_URL = `${BASE_URL}/vehicle`;
export const BASE_CONTAINER_URL = `${BASE_URL}/container`;
export const BASE_GEO_FENCE_URL = `${BASE_URL}/geofence`;
export const BASE_SERVICE_URL = `${BASE_URL}/service`;
export const BASE_DRIVER_URL = `${BASE_URL}/driver`;
export const BASE_POI_URL = `${BASE_URL}/poi`;
export const BASE_REPORT_URL = `${BASE_URL}/app_reports`;
export const GOOGLE_MAPS_API = "https://maps.googleapis.com/maps/api";
export const GOOGLE_PLACES_API = `${GOOGLE_MAPS_API}/place`;
export const GOOGLE_DIRECTIONS_API = `${GOOGLE_MAPS_API}/directions/json`;
export const GOOGLE_GEOCODING_API = `${GOOGLE_MAPS_API}/geocode/json`;
// Use environment variable for Google API Key, fallback to default
export const GOOGLE_API_KEY =
  import.meta.env.VITE_GOOGLE_API_KEY ||
  "AIzaSyD_dtn5MeV14PNGng1LPF81UKOEJkwKsl8";

// export const GOOGLE_MAP_LIBRARIES: Libraries = ["places", "drawing", "marker"];
export const GOOGLE_MAP_LIBRARIES: (
  | "places"
  | "marker"
  | "geometry"
  | "drawing"
  | "visualization"
)[] = ["places", "marker"];

export const MALAYSIA_ZONE = "Asia/Kuala_Lumpur";

export const urls = {
  auth: {
    login: `${BASE_URL}/login`,
    register: `${BASE_URL}/register`,
  },
  user: {
    changePassword: `${BASE_USER_URL}/resetPassword`,
    deleteAccount: `${BASE_USER_URL}/deleteAccount`,
    getUserTypes: `${BASE_USER_URL}/getUserTypes`,
    getManagedUsers: `${BASE_USER_URL}/getManagedUsers`,
    createManagedUser: `${BASE_USER_URL}/createManagedUser`,
    getDashboardTableColumns: `${BASE_USER_URL}/dashboard-table-columns`,
    updateDashboardTableColumns: `${BASE_USER_URL}/dashboard-table-columns`,
  },
  dashboard: {
    counts: `${BASE_URL}/app_dashboard`,
    repeatedMaintenance: (startDate: string, endDate: string) =>
      `${BASE_URL}/repeated_maintenance?startDate=${startDate}&endDate=${endDate}`,
    repeatedAlarms: (startDate: string, endDate: string) =>
      `${BASE_URL}/app_alarm_report?startDate=${startDate}&endDate=${endDate}`,
    repeatedMileage: (startDate: string, endDate: string) =>
      `${BASE_REPORT_URL}/get_mileage_count?startDate=${startDate}&endDate=${endDate}`,
  },
  devices: {
    list: `${BASE_DEVICE_URL}/getAll`,
    getDeviceDetails: (imei: string) =>
      `${BASE_DEVICE_URL}/getDeviceDetail?IMEI=${imei}`,
    getById: (deviceId: number) =>
      `${BASE_DEVICE_URL}/getDeviceById?id=${deviceId}`,
    create: `${BASE_DEVICE_URL}/create`,
    createMany: `${BASE_DEVICE_URL}/createMultiple`,
    update: `${BASE_DEVICE_URL}/update`,
  },
  vehicles: {
    list: `${BASE_VEHICLE_URL}/getAll`,
    dashboardStats: `${BASE_VEHICLE_URL}/dashboardStats`,
    getById: (vehicleId: string) =>
      `${BASE_VEHICLE_URL}/getVehicleById?id=${vehicleId}`,
    create: `${BASE_VEHICLE_URL}/create`,
    update: `${BASE_VEHICLE_URL}/update`,
    delete: (vehicleId: string) => `${BASE_VEHICLE_URL}/delete?id=${vehicleId}`,
    getFuelTypes: `${BASE_VEHICLE_URL}/getFuelTypes`,
  },
  containers: {
    list: `${BASE_CONTAINER_URL}/getAll`,
    getById: (containerId: string) =>
      `${BASE_CONTAINER_URL}/getById?id=${containerId}`,
    create: `${BASE_CONTAINER_URL}/create`,
    update: `${BASE_CONTAINER_URL}/update`,
    delete: (containerId: string) =>
      `${BASE_CONTAINER_URL}/delete?id=${containerId}`,
  },
  trailers: {
    create: `${BASE_URL}/trailer/create`,
    update: `${BASE_URL}/trailer/update`,
    getById: (id: string) => `${BASE_URL}/trailer/getTrailerById?id=${id}`,
    delete: (id: string) => `${BASE_URL}/trailer/delete?id=${id}`,
    list: (start = 0, length = 100, search?: string) => {
      const params = new URLSearchParams();
      params.append("start", start.toString());
      params.append("length", Math.min(length, 100).toString());
      if (search && search.trim() !== "") {
        params.append("search", search.trim());
      }
      return `${BASE_URL}/trailer/getAll?${params.toString()}`;
    },
  },
  appReports: {
    historyReport: (
      IMEI: string,
      startDate: string,
      endDate: string,
      page = 1,
    ) =>
      `${BASE_REPORT_URL}/vehicle_history/?IMEI=${IMEI}&startDate=${startDate}&endDate=${endDate}&page=${page}`,
    ignitionReport: (IMEI: string, startDate: string, endDate: string) =>
      `${BASE_REPORT_URL}/ignition/?IMEI=${IMEI}&startDate=${startDate}&endDate=${endDate}`,
    utilizationReport: (
      startDate: string,
      endDate: string,
      vehicleId: string,
    ) =>
      `${BASE_REPORT_URL}/utilization_report?startDate=${startDate}&endDate=${endDate}&vehicle_id=${vehicleId}`,
    idlingReport: (IMEI: string, startDate: string, endDate: string) =>
      `${BASE_REPORT_URL}/idling?IMEI=${IMEI}&startDate=${startDate}&endDate=${endDate}`,
    maintenanceReport: (
      vehicleId: string,
      startDate: string,
      endDate: string,
    ) =>
      `${BASE_REPORT_URL}/maintenance_report?startDate=${startDate}&vehicle_id=${vehicleId}&endDate=${endDate}`,
    vehicleChecklistReport: (
      vehicleId: string,
      startDate: string,
      endDate: string,
    ) =>
      `${BASE_REPORT_URL}/vehicle_checklist_report?startDate=${startDate}&vehicle_id=${vehicleId}&endDate=${endDate}`,
    alarmReport: (IMEI: string, startDate: string, endDate: string) =>
      `${BASE_URL}/reports/alarm?IMEI=${IMEI}&endDate=${endDate}&startDate=${startDate}`,
  },
  trips: {
    getTripDates: (deviceId: number) =>
      `${BASE_URL}/get_trip_dates/${deviceId}`,
    getDayTrip: (deviceId: number, date: string) =>
      `${BASE_URL}/get_day_trip?device_id=${deviceId}&date=${date}`,
    getTripDetails: (deviceId: number, date: string, journey_id: number) =>
      `${BASE_URL}/get_trip_details?device_id=${deviceId}&date=${date}&journey_id=${journey_id}`,
  },
  geoFence: {
    create: `${BASE_GEO_FENCE_URL}/create`,
    update: `${BASE_GEO_FENCE_URL}/update`,
    list: `${BASE_GEO_FENCE_URL}/getall`,
    getById: (geoFenceId: string) =>
      `${BASE_GEO_FENCE_URL}/getById?id=${geoFenceId}`,
    getByDeviceId: (deviceId: string) =>
      `${BASE_GEO_FENCE_URL}/getAllByDeviceId?device_id=${deviceId}`,
    delete: (geoFenceId: string) =>
      `${BASE_GEO_FENCE_URL}/delete?id=${geoFenceId}`,
  },
  services: {
    counts: `${BASE_SERVICE_URL}/statusCount`,
    list: `${BASE_SERVICE_URL}/getAll`,
    getById: (serviceId: string) =>
      `${BASE_SERVICE_URL}/getServiceById?id=${serviceId}`,
    typeList: `${BASE_SERVICE_URL}/getServiceTypes`,
    statusList: `${BASE_SERVICE_URL}/getAllStatus`,
    updateStatus: `${BASE_SERVICE_URL}/updateStatus`,
    create: `${BASE_SERVICE_URL}/create`,
    delete: (serviceId: string) => `${BASE_SERVICE_URL}/delete?id=${serviceId}`,
    // Admin endpoints
    getPending: (start?: number, length?: number) => {
      const params = new URLSearchParams();
      if (start !== undefined) params.append("start", start.toString());
      if (length !== undefined) params.append("length", length.toString());
      const query = params.toString();
      return `${BASE_URL}/admin/service/getPending${query ? `?${query}` : ""}`;
    },
    approveReject: `${BASE_URL}/admin/service/approveReject`,
  },
  driver: {
    list: `${BASE_DRIVER_URL}/getAll`,
    listUnfiltered: `${BASE_DRIVER_URL}/getAllUnfiltered`,
    create: `${BASE_DRIVER_URL}/create`,
    update: `${BASE_DRIVER_URL}/update`,
    assignVehicles: `${BASE_DRIVER_URL}/assignDriver`, //this assigns multiple vehicles to a driver
    getById: (driverId: string) =>
      `${BASE_DRIVER_URL}/getDriverById?id=${driverId}`,
    delete: (driverId: string) => `${BASE_DRIVER_URL}/delete?id=${driverId}`,
    getAssignedVehicles: (driverId: string) =>
      `${BASE_DRIVER_URL}/getAssignedVehiclesByDriverId?driver_id=${driverId}`,
    getBehaviorEventType: `${BASE_DRIVER_URL}/getEventType`,
    addBehavior: `${BASE_DRIVER_URL}/addDriverBehavior`,
    getBehaviorByDriverId: (driverId: string) =>
      `${BASE_DRIVER_URL}/getDriverBehavior?driver_id=${driverId}`,
    addDriverWorkingTime: `${BASE_DRIVER_URL}/addDriverWorkingTime`,
    qrScan: (imei: string) => `${BASE_URL}/user_device_details/${imei}`,
    getCheckList: `${BASE_URL}/get_checklist`,
    addChecklistItem: `${BASE_URL}/add_checklist`,
    updateChecklistItem: `${BASE_URL}/update_checklist`,
    deleteChecklistItem: (checklistItemId: number) =>
      `${BASE_URL}/delete_checklist?id=${checklistItemId}`,
    getTaskList: `${BASE_URL}/get_task_list/1`,
    addNewTask: `${BASE_URL}/add_new_task`,
    endTask: `${BASE_URL}/end_task`,
    getStatistics: `${BASE_DRIVER_URL}/getStatistics`,
    // Admin driver status update
    updateStatus: `${BASE_URL}/admin/driver/updateStatus`,
    // Admin leave endpoints
    leave: {
      getAll: (filters?: {
        driver_id?: number;
        status?: string;
        leave_type?: string;
        start_date?: string;
        end_date?: string;
        page?: number;
        limit?: number;
      }) => {
        const params = new URLSearchParams();
        if (filters?.driver_id)
          params.append("driver_id", filters.driver_id.toString());
        if (filters?.status) params.append("status", filters.status);
        if (filters?.leave_type)
          params.append("leave_type", filters.leave_type);
        if (filters?.start_date)
          params.append("start_date", filters.start_date);
        if (filters?.end_date) params.append("end_date", filters.end_date);
        if (filters?.page) params.append("page", filters.page.toString());
        if (filters?.limit) params.append("limit", filters.limit.toString());
        const query = params.toString();
        return `${BASE_URL}/leave/getAll${query ? `?${query}` : ""}`;
      },
      getPending: (page?: number, limit?: number) => {
        const params = new URLSearchParams();
        if (page !== undefined) params.append("page", page.toString());
        if (limit !== undefined) params.append("limit", limit.toString());
        const query = params.toString();
        return `${BASE_URL}/leave/getAll${query ? `?${query}&` : "?"}status=Pending`;
      },
      approveReject: `${BASE_URL}/leave/approveReject`,
      getById: (leaveId: string) => `${BASE_URL}/leave/getById?id=${leaveId}`,
      getByDriver: (
        driverId: string,
        filters?: { status?: string; page?: number; limit?: number },
      ) => {
        const params = new URLSearchParams();
        params.append("driver_id", driverId);
        if (filters?.status) params.append("status", filters.status);
        if (filters?.page) params.append("page", filters.page.toString());
        if (filters?.limit) params.append("limit", filters.limit.toString());
        const query = params.toString();
        return `${BASE_URL}/leave/getByDriver?${query}`;
      },
      pendingCount: `${BASE_URL}/leave/pendingCount`,
      statistics: `${BASE_URL}/leave/statistics`,
      calendar: (startDate: string, endDate: string) =>
        `${BASE_URL}/leave/calendar?start_date=${startDate}&end_date=${endDate}`,
    },
  },
  poi: {
    counts: `${BASE_POI_URL}/getPOICount`,
    list: `${BASE_POI_URL}/getAll`,
    create: `${BASE_POI_URL}/create`,
    update: `${BASE_POI_URL}/update`,
    delete: (poiId: string) => `${BASE_POI_URL}/delete/${poiId}`,
  },
  notifications: {
    list: `${BASE_URL}/notifications`,
    operationsList: (page = 1, limit = 20) =>
      `${BASE_URL}/notifications/operations?page=${page}&limit=${limit}`,
    operationsMarkRead: `${BASE_URL}/notifications/operations/read`,
  },
  banner: {
    list: `${BASE_URL}/banner/all`,
    adminList: `${BASE_URL}/admin/banner/all`,
    create: `${BASE_URL}/banner/add`,
    delete: (bannerId: string | number) =>
      `${BASE_URL}/banner/delete/${bannerId}`,
  },
  tasks: {
    getAll: `${BASE_URL}/task/getAll`,
    getMyTasks: `${BASE_URL}/task/getMyTasks`,
    getById: (taskId: string | number) =>
      `${BASE_URL}/task/getById?id=${taskId}`,
    create: `${BASE_URL}/task/create`,
    updateStatus: `${BASE_URL}/task/updateStatus`,
    getByCustomer: (email: string) =>
      `${BASE_URL}/task/getByCustomer?email=${email}`,
    assign: `${BASE_URL}/task/assign`,
  },
  customers: {
    create: `${BASE_URL}/customer/create`,
    getByEmail: (email: string) =>
      `${BASE_URL}/customer/getByEmail?email=${email}`,
  },
  upload: {
    file: `${BASE_URL}/upload`,
  },
};
export const events = {
  authenticated: "authenticated",
  location: "location",
  crash: "crash",
  battery: {
    low: "battery_low",
    info: "battery_info",
  },
  ignition: {
    on: "ignition_on",
    off: "ignition_off",
  },
  mainPower: {
    on: "main_power_on",
    off: "main_power_off",
  },
  idling: {
    on: "idling_on",
    off: "idling_off",
  },
  virtualIgnition: {
    on: "virtual_ignition_on",
    off: "virtual_ignition_off",
  },
};

export const apiGet = async <R>(
  url: string,
  token: string,
): Promise<AxiosResponse<R>> => {
  // console.log('bearer token', token);
  const headers: Record<string, string> = {};
  if (token && token.trim() !== "") {
    headers.Authorization = `Bearer ${token}`;
  }
  const response = await axios.get<R>(url, {
    headers,
  });
  return response;
};

export const apiDelete = async <R>(
  url: string,
  token: string,
): Promise<AxiosResponse<R>> => {
  const response = await axios.delete<R>(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response;
};

export const apiPost = async <R, P>(
  url: string,
  token: string,
  body: P,
): Promise<AxiosResponse<R>> => {
  console.log("API POST Request:", url, body);
  const headers: Record<string, string> = {};
  if (token && token.trim() !== "") {
    headers.Authorization = `Bearer ${token}`;
  }
  const response = await axios.post<R>(url, body, {
    headers,
  });
  return response;
};

export const apiPostFormData = async <R>(
  url: string,
  token: string,
  body: FormData,
): Promise<AxiosResponse<R>> => {
  const headers: Record<string, string> = {};
  if (token && token.trim() !== "") {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await axios.post<R>(url, body, {
    headers,
  });
  return response;
};
