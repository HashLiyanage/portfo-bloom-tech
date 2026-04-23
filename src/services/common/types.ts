interface DashCounts {
  total_devices: number;
  online: number;
  offline: number;
  total_vehicles: number;
  total_driver: number;
  driver_available: number;
  driver_unavailable: number;
  operating: number;
  moving: number;
  parked: number;
  faulty: number;
}
type DashCountsResponse = ApiResponse<DashCounts>;

type RepeatedMaintenances = ApiResponse<IRepeatedMaintenances[], "result">;

type RepeatedAlarms = ApiResponse<IRepeatedAlarms[], "result">;

type RepeatedMileage = ApiResponse<IRepeatedMileage[], "result">;
