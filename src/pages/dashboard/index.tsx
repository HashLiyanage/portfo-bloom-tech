import React, { useEffect, useMemo, useState } from "react";
import Filters from "./components/Filters";
import { Badge, Divider, Group, Modal, Stack, Text } from "@mantine/core";
import TableRecords, {
  DEFAULT_TASK_TABLE_COLUMNS,
  TaskTableColumnKey,
} from "./components/TableRecords";
import { IconChevronDown, IconMap2, IconListDetails } from "@tabler/icons-react";
import TruckMap from "../vehicles/truckmap";
import {
  getPoiList,
  getDashboardTaskTableColumns,
  getOperationsNotificationsList,
  markOperationsNotificationAsRead,
  updateDashboardTaskTableColumns,
} from "@services";
import { useAuthContext } from "@contexts";
import { ALLOW_OPTIONAL_SOCKET_URL, BASE_URL, SOCKET_URL } from "@api";
import { useSocket } from "@hooks";
import { notify } from "@utility";
import type { ITask } from "../../services/tasks/types";

interface OwnProps {}
const Dashboard: React.FC<OwnProps> = () => {
  // const navigate = useNavigate();

  const [showhide, setShowhide] = useState<string | null>(null);
  const [showhidelabel, setShowhidelabel] = useState(false);
  const [expanded, setExpanded] = useState<"map" | "table" | null>(null);
  const collapsedHeight = "40px";
  const [zoomto, setZoomTo] = useState<{
    lat: number | string;
    lng: number | string;
  } | null>(null);
  const [pois, setPois] = React.useState<IPOI[]>([]);

  useEffect(() => {
    console.log("zoom to ", zoomto);
  }, [zoomto]);

  const ExpandIcon = ({ isExpanded }: { isExpanded: boolean }) => (
    <IconChevronDown
      size={16}
      style={{
        transition: "transform 0.3s ease",
        transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
      }}
    />
  );

  const [emptyselect, setEmptySelect] = useState("allcontainer");
  const [pickupselect, setPickupSelect] = useState("allpicks");
  const [trucks, setTrucks] = useState("alltrucks");
  const [tasks, setTasks] = useState<ITask[]>([]);
  const [taskColumnFilters, setTaskColumnFilters] = useState<
    Partial<
      Record<
        TaskTableColumnKey | "rot_number" | "job_number" | "job_type",
        string
      >
    >
  >({});
  const [operationsNotifications, setOperationsNotifications] = useState<
    IOperationsNotification[]
  >([]);
  const [selectedNotification, setSelectedNotification] =
    useState<IOperationsNotification | null>(null);
  const [notificationModalOpened, setNotificationModalOpened] = useState(false);
  const [visibleTaskColumns, setVisibleTaskColumns] = useState<
    TaskTableColumnKey[]
  >(DEFAULT_TASK_TABLE_COLUMNS);
  const [isLoadingTaskColumns, setIsLoadingTaskColumns] = useState(true);
  const [isSavingTaskColumns, setIsSavingTaskColumns] = useState(false);

  const isCompletedOrder = (task: ITask) => {
    const normalize = (value: unknown) =>
      String(value || "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "_");

    const taskStatus = normalize(task.task_status);
    const legacyTaskType = normalize((task as any).task_type);

    return taskStatus === "completed" || legacyTaskType === "completed";
  };

  // Debug: Log tasks when they change
  useEffect(() => {
    console.log("📋 Tasks state updated:", {
      tasksCount: tasks.length,
      tasks: tasks.map((t) => ({
        id: t.id,
        job_number: t.job_number,
        container_number: t.container_number,
      })),
    });
  }, [tasks]);
  const [isLoadingTasks, setIsLoadingTasks] = useState(false);
  const socketTarget = SOCKET_URL || BASE_URL;
  const taskSocket = useSocket(socketTarget);

  // Determine job type filter from pickupselect value
  const getJobTypeFilter = (value: string): string | undefined => {
    if (value === "allpickups") return "pickup";
    if (value === "alldropoffs") return "dropoff";
    return undefined;
  };
  const {
    state: { token, user },
  } = useAuthContext();
  const isMaintenanceUser =
    Number(user?.user_type_id) === 7 ||
    String(user?.user_type || "")
      .trim()
      .toLowerCase() === "maintenance";
  const isOperationsUser =
    Number(user?.user_type_id) === 3 ||
    ["operations", "warehouse"].includes(
      String(user?.user_type || "")
        .trim()
        .toLowerCase(),
    );

  const vehicleData = [
    {
      id: 1,
      reg_no: "VEH-1001",
      type: "pois",
      status: "online",
      empty: false,
      device: {
        latitude: 3.2, // moved ~3 miles north
        longitude: 101.7506, // moved slightly east
      },
      rot: 2345,
      job: 2222,
      container: 1111,
      truck: 2342,
      driver: "Yahya",
      driver_status: "cancel",
      customer: "Customer name",
      port_status: "johar",
      port_timing: "20 Nov 24 - 28 Nov 24 (9am - 3pm)",
      customer_timing: "21 Nov 2024 - 11am - 5pm",
    },
    {
      id: 2,
      reg_no: "VEH-1002",
      type: "pois",
      status: "ready",
      empty: false,
      device: {
        latitude: 3.275, // moved ~3 miles north-east
        longitude: 101.727, // slightly east as well
      },
      rot: 2345,
      job: 2222,
      container: 1111,
      truck: 2342,
      driver: "Yahya",
      driver_status: "completed",
      customer: "Customer name",
      port_status: "johar",
      port_timing: "20 Nov 24 - 28 Nov 24 (9am - 3pm)",
      customer_timing: "21 Nov 2024 - 11am - 5pm",
    },

    {
      id: 167,
      reg_no: "VEH-1001",
      type: "truck",
      status: "not_ready",
      empty: false,
      device: {
        latitude: 3.157,
        longitude: 101.7116, // KL center
      },
      rot: 2345,
      job: 2222,
      container: 1111,
      truck: 2342,
      driver: "Yahya",
      driver_status: "cancel",
      customer: "Customer name",
      port_status: "johar",
      port_timing: "20 Nov 24 - 28 Nov 24 (9am - 3pm)",
      customer_timing: "21 Nov 2024 - 11am - 5pm",
    },
    {
      id: 288,
      reg_no: "VEH-1002",
      type: "container",
      status: "pickup",
      empty: false,
      device: { latitude: 3.2379, longitude: 101.684 }, // within KL
      rot: 2345,
      job: 2222,
      container: 1111,
      truck: 2342,
      driver: "Yahya",
      driver_status: "completed",
      customer: "Customer name",
      port_status: "johar",
      port_timing: "20 Nov 24 - 28 Nov 24 (9am - 3pm)",
      customer_timing: "21 Nov 2024 - 11am - 5pm",
    },
    {
      id: 34324,
      reg_no: "VEH-1003",
      type: "container",
      status: "dropoff",
      empty: false,
      device: { latitude: 3.1456, longitude: 101.7123 },
      rot: 1111,
      job: 3333,
      container: 2222,
      truck: 1112,
      driver: "Ahmed",
      driver_status: "pending",
      customer: "Mega Oil Ltd",
      port_status: "klang",
      port_timing: "15 Nov 24 - 22 Nov 24 (8am - 6pm)",
      customer_timing: "16 Nov 2024 - 10am - 4pm",
    },
    {
      id: 4345,
      reg_no: "VEH-1004",
      type: "container",
      status: "pickup",
      empty: false,
      device: { latitude: 3.2234, longitude: 101.7321 },
      rot: 5678,
      job: 4444,
      container: 3333,
      truck: 5432,
      driver: "Farhan",
      driver_status: "completed",
      customer: "ABC Logistics",
      port_status: "penang",
      port_timing: "18 Nov 24 - 25 Nov 24 (7am - 2pm)",
      customer_timing: "19 Nov 2024 - 9am - 12pm",
    },
    {
      id: 5456,
      reg_no: "VEH-1005",
      type: "container",
      status: "dropoff",
      empty: false,
      device: { latitude: 3.1987, longitude: 101.645 },
      rot: 8765,
      job: 5555,
      container: 4444,
      truck: 6789,
      driver: "Bilal",
      driver_status: "pending",
      customer: "Portside Traders",
      port_status: "johar",
      port_timing: "10 Nov 24 - 18 Nov 24 (6am - 5pm)",
      customer_timing: "11 Nov 2024 - 2pm - 8pm",
    },
    {
      id: 666,
      reg_no: "VEH-1006",
      type: "container",
      status: "empty",
      empty: true,
      device: { latitude: 3.2765, longitude: 101.699 },
      rot: 9999,
      job: 6666,
      container: 5555,
      truck: 1357,
      driver: "Hassan",
      driver_status: "pending",
      customer: "Global Freight",
      port_status: "klang",
      port_timing: "22 Nov 24 - 29 Nov 24 (8am - 3pm)",
      customer_timing: "23 Nov 2024 - 1pm - 6pm",
    },
    {
      id: 7567,
      reg_no: "VEH-1007",
      type: "container",
      status: "pickup",
      empty: false,
      device: { latitude: 3.2555, longitude: 101.755 },
      rot: 2222,
      job: 7777,
      container: 6666,
      truck: 9753,
      driver: "Irfan",
      driver_status: "cancel",
      customer: "OilHub Co.",
      port_status: "penang",
      port_timing: "25 Nov 24 - 30 Nov 24 (10am - 4pm)",
      customer_timing: "26 Nov 2024 - 12pm - 5pm",
    },

    // 🚛 Extra Trucks (within 30 miles radius)
    {
      id: 8234,
      reg_no: "VEH-2001",
      type: "truck",
      status: "ready",
      empty: false,
      device: { latitude: 3.25, longitude: 101.68 }, // near Subang
      rot: 5555,
      job: 8888,
      container: 7777,
      truck: 2468,
      driver: "Asim",
      driver_status: "cancel",
      customer: "Speed Logistics",
      port_status: "klang",
      port_timing: "19 Nov 24 - 25 Nov 24 (8am - 2pm)",
      customer_timing: "20 Nov 2024 - 9am - 1pm",
    },
    {
      id: 9345,
      reg_no: "VEH-2002",
      type: "truck",
      status: "not_ready",
      empty: true,
      device: { latitude: 3.3, longitude: 101.73 }, // near Ampang
      rot: 7777,
      job: 9999,
      container: 8888,
      truck: 3579,
      driver: "Rizwan",
      driver_status: "completed",
      customer: "Fast Movers",
      port_status: "johar",
      port_timing: "22 Nov 24 - 29 Nov 24 (7am - 3pm)",
      customer_timing: "23 Nov 2024 - 12pm - 4pm",
    },
    {
      id: 10354,
      reg_no: "VEH-2003",
      type: "truck",
      status: "ready",
      empty: false,
      device: { latitude: 3.28, longitude: 101.76 }, // near Cheras
      rot: 3333,
      job: 1212,
      container: 4321,
      truck: 6543,
      driver: "Salman",
      driver_status: "pending",
      customer: "OilHub Co.",
      port_status: "penang",
      port_timing: "24 Nov 24 - 30 Nov 24 (9am - 5pm)",
      customer_timing: "25 Nov 2024 - 1pm - 6pm",
    },

    {
      id: 10666,
      reg_no: "VEH-2003",
      type: "truck",
      status: "ready",
      empty: false,
      device: { latitude: 3.28, longitude: 101.76 }, // near Cheras
      rot: 3333,
      job: 1212,
      container: 4321,
      truck: 6543,
      driver: "Salman",
      driver_status: "pending",
      customer: "OilHub Co.",
      port_status: "penang",
      port_timing: "24 Nov 24 - 30 Nov 24 (9am - 5pm)",
      customer_timing: "25 Nov 2024 - 1pm - 6pm",
    },
  ];

  const [vehicles, setVehicles] = useState(vehicleData);
  const [containers, setContainers] = useState<any[]>([]);

  // console.log('simple vehicles 1 1 1 1', vehicles);

  // Transform tasks into container markers for the map
  useEffect(() => {
    console.log("🔄 Creating container markers from tasks:", {
      tasksCount: tasks?.length || 0,
      emptyselect,
      pickupselect,
    });

    if (!tasks || tasks.length === 0) {
      console.log("⚠️ No tasks available, clearing containers");
      setContainers([]);
      return;
    }

    const containerMarkers = tasks
      .filter((task) => {
        // Filter based on emptyselect
        if (emptyselect === "empty") {
          return (
            task.task_status === "pending" || task.task_status === "available"
          );
        } else if (emptyselect === "loaded") {
          return (
            task.pickup_status === "completed" &&
            task.dropoff_status === "pending"
          );
        } else if (emptyselect === "dropoff") {
          return (
            task.dropoff_status === "pending" ||
            task.dropoff_status === "in_progress"
          );
        }
        // Filter based on pickupselect
        if (pickupselect === "allpickups") {
          return (
            task.pickup_status === "pending" ||
            task.pickup_status === "in_progress"
          );
        } else if (pickupselect === "alldropoffs") {
          return (
            task.dropoff_status === "pending" ||
            task.dropoff_status === "in_progress"
          );
        }
        return true; // allcontainers or allpicks
      })
      .map((task) => {
        // Use pickup location if available, otherwise use dropoff location
        const lat = task.pickup_latitude || task.dropoff_latitude;
        const lng = task.pickup_longitude || task.dropoff_longitude;

        if (!lat || !lng) {
          console.log("⚠️ Task missing coordinates:", {
            taskId: task.id,
            jobNumber: task.job_number,
            hasPickupLat: !!task.pickup_latitude,
            hasDropoffLat: !!task.dropoff_latitude,
          });
          return null;
        }

        // Determine marker color by job type: pickup -> green, dropoff -> red.
        const normalizedJobType = task.job_type?.toLowerCase();
        let status: "pickup" | "dropoff" = "pickup";
        if (normalizedJobType === "dropoff") {
          status = "dropoff";
        } else if (normalizedJobType === "pickup") {
          status = "pickup";
        } else {
          // Fallback for legacy data when job_type is missing or "both".
          status =
            (
              task.pickup_status === "completed" &&
              task.dropoff_status === "pending"
            ) ?
              "dropoff"
            : "pickup";
        }

        const container = {
          id: task.id,
          type: "container",
          status: status,
          task_status: task.task_status,
          job_number: task.job_number,
          rot_number: task.rot_number,
          container_number: task.container_number,
          taskId: task.id, // Store taskId for fetching details
          reg_no: task.container_number, // Add reg_no for compatibility
          device: {
            latitude: lat,
            longitude: lng,
          },
        };

        console.log("✅ Created container marker:", container);
        return container;
      })
      .filter((marker) => marker !== null);

    console.log("📊 Total container markers created:", containerMarkers.length);
    console.log("📦 Container markers:", containerMarkers);
    setContainers(containerMarkers);

    // Log when containers are set
    console.log("🗺️ Containers state updated:", {
      containersCount: containerMarkers.length,
      containers: containerMarkers,
      tasksCount: tasks.length,
    });
  }, [tasks, emptyselect, pickupselect]);

  useEffect(() => {
    if (!vehicleData || vehicleData.length === 0) return;

    const filterMap: Record<string, (v: (typeof vehicleData)[0]) => boolean> = {
      alltrucks: (v) => v.type === "truck" || v.type === "containers",
      onlinetrucks: (v) => v.type === "truck" && v.status === "ready",
      offlinetrucks: (v) => v.type === "truck" && v.status === "not_ready",
    };

    const filterFn = filterMap[trucks] || filterMap["alltrucks"];

    const filteredVehicles = vehicleData.filter(filterFn);
    setVehicles(filteredVehicles);
  }, [trucks]);

  // console.log('=> => => =>  right now vehicles', vehicleData);

  useEffect(() => {
    // console.log(showhide);
    getPoises();
    fetchOperationsNotifications();
  }, []);

  // Refresh tasks when window gains focus (user returns to tab)
  useEffect(() => {
    if (!token) return;

    const handleFocus = () => {
      console.log("🔄 Window focused, refreshing tasks...");
      fetchOperationsNotifications();
    };
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [token]);

  // Refetch when job type filter changes
  useEffect(() => {
    requestTasksViaSocket();
  }, [pickupselect]);

  useEffect(() => {
    if (!token) return;

    setIsLoadingTaskColumns(true);
    getDashboardTaskTableColumns(token)
      .then((res) => {
        if (!res?.success) {
          setVisibleTaskColumns(DEFAULT_TASK_TABLE_COLUMNS);
          return;
        }

        const incomingColumns =
          Array.isArray(res?.data?.columns) ? res.data.columns : [];
        const allowedColumnsSet = new Set(DEFAULT_TASK_TABLE_COLUMNS);
        const normalizedColumns = incomingColumns.filter(
          (column): column is TaskTableColumnKey =>
            allowedColumnsSet.has(column as TaskTableColumnKey),
        );

        setVisibleTaskColumns(
          normalizedColumns.length > 0 ?
            normalizedColumns
          : DEFAULT_TASK_TABLE_COLUMNS,
        );
      })
      .catch((_err) => {
        setVisibleTaskColumns(DEFAULT_TASK_TABLE_COLUMNS);
      })
      .finally(() => {
        setIsLoadingTaskColumns(false);
      });
  }, [token]);

  const handleApplyVisibleColumns = async (columns: TaskTableColumnKey[]) => {
    if (!token) return;

    setIsSavingTaskColumns(true);
    try {
      const response = await updateDashboardTaskTableColumns(token, columns);
      if (response?.success) {
        const updatedColumns =
          Array.isArray(response?.data?.columns) ?
            response.data.columns
          : columns;
        const allowedColumnsSet = new Set(DEFAULT_TASK_TABLE_COLUMNS);
        const normalizedColumns = updatedColumns.filter(
          (column): column is TaskTableColumnKey =>
            allowedColumnsSet.has(column as TaskTableColumnKey),
        );

        setVisibleTaskColumns(
          normalizedColumns.length > 0 ?
            normalizedColumns
          : DEFAULT_TASK_TABLE_COLUMNS,
        );
        notify("Table", "Table columns updated", "success");
      } else {
        notify(
          "Table",
          response?.message || "Failed to save table columns",
          "error",
        );
      }
    } catch (_err) {
      notify("Table", "Failed to save table columns", "error");
    } finally {
      setIsSavingTaskColumns(false);
    }
  };

  const operationsNotificationsByTaskId = useMemo(() => {
    return operationsNotifications.reduce<
      Record<number, IOperationsNotification[]>
    >((accumulator, notification) => {
      if (notification.task_id == null) {
        return accumulator;
      }

      const taskId = Number(notification.task_id);
      if (!accumulator[taskId]) {
        accumulator[taskId] = [];
      }

      accumulator[taskId].push(notification);
      return accumulator;
    }, {});
  }, [operationsNotifications]);

  const fetchOperationsNotifications = async () => {
    if (!token || !isOperationsUser) {
      setOperationsNotifications([]);
      return;
    }

    try {
      const response = await getOperationsNotificationsList(token, 1, 100);
      if (response.success && response.data) {
        setOperationsNotifications(response.data.rows || []);
      } else {
        setOperationsNotifications([]);
      }
    } catch (_err) {
      setOperationsNotifications([]);
    }
  };

  const handleNotificationClick = async (
    notification: IOperationsNotification,
  ) => {
    setSelectedNotification(notification);
    setNotificationModalOpened(true);

    if (!notification.is_read && token) {
      try {
        await markOperationsNotificationAsRead(token, notification.id);
        setSelectedNotification((current) =>
          current && current.id === notification.id ?
            { ...current, is_read: true, read_at: new Date().toISOString() }
          : current,
        );
        await fetchOperationsNotifications();
      } catch (_err) {
        // Keep the modal open even if the read update fails.
      }
    }
  };

  const requestTasksViaSocket = React.useCallback(() => {
    if (!taskSocket) return;
    const jobType = getJobTypeFilter(pickupselect);
    setIsLoadingTasks(true);
    taskSocket.emit("tasks:request", { job_type: jobType || "all" });
  }, [taskSocket, pickupselect]);

  useEffect(() => {
    if (!taskSocket) return;

    const onTasksList = (payload: { rows?: ITask[] }) => {
      const rows = payload?.rows || [];
      const tasksList = rows.filter((task: ITask) => !isCompletedOrder(task));
      setTasks(tasksList);
      setIsLoadingTasks(false);
    };

    const onTasksError = (payload: { message?: string }) => {
      setIsLoadingTasks(false);
      notify("Tasks", payload?.message || "Failed to load tasks", "error");
    };

    const onTasksChanged = () => {
      requestTasksViaSocket();
    };

    taskSocket.on("tasks:list", onTasksList);
    taskSocket.on("tasks:error", onTasksError);
    taskSocket.on("tasks:changed", onTasksChanged);

    // initial load
    requestTasksViaSocket();

    return () => {
      taskSocket.off("tasks:list", onTasksList);
      taskSocket.off("tasks:error", onTasksError);
      taskSocket.off("tasks:changed", onTasksChanged);
    };
  }, [taskSocket, requestTasksViaSocket]);

  const getPoises = async () => {
    // setIsFetching(true);
    getPoiList(token)
      .then((res) => {
        if (res.success) {
          console.log("pois list is: ", res);
          setPois((_prev) => res.data.rows);
        }
      })
      .catch((_err) => {
        // notify("Poi", "An Error occurred", "error");
      })
      .finally(() => {
        // setIsFetching(false);
      });
  };

  // useEffect(()=>{
  //   alert(showhidelabel);
  // },[showhidelabel]);

  // const vehicles = [
  //   {
  //     id: 1,
  //     reg_no: "VEH-1001",
  //     type: 'truck',
  //     status: 'online',
  //     device: {
  //       latitude: 3.157,
  //       longitude: 101.7116,
  //     }
  //   },
  //   {
  //     id: 2,
  //     reg_no: "VEH-1002",
  //     type: 'container',
  //     status: 'ready',
  //     device: {
  //       latitude: 3.2379,
  //       longitude: 101.684
  //     },
  //     rot: 2345,
  //     job: 2222,
  //     container: 1111,
  //     truck: 2342,
  //     driver: 'Yahya',
  //     driver_status: 'on_the_way',
  //     customer: "Customer name",
  //     port_status: 'johar',
  //     port_timing: '20 Nov 24 - 28 Nov 24 (9am - 3pm)',
  //     customer_timing: '21 Nov 2024 - 11am - 5pm',
  //   },
  //   {
  //     id: 3,
  //     reg_no: "VEH-1003",
  //     type: 'container',
  //     status: 'not_ready',
  //     device: {
  //       latitude: 3.1443,
  //       longitude: 101.6976
  //     }
  //   },
  //   {
  //     id: 4,
  //     reg_no: "VEH-1004",
  //     type: 'container',
  //     status: 'not_ready',
  //     device: {
  //       latitude: 3.1431,
  //       longitude: 101.6885
  //     }
  //   }
  // ];

  useEffect(() => {
    // navigate(routes.vehicles.bird_eye_view_nav("0"));
  }, []);

  return (
    <>
      <Filters
        emptyselect={emptyselect}
        setEmptySelect={setEmptySelect}
        pickupselect={pickupselect}
        setPickupSelect={setPickupSelect}
        trucks={trucks}
        setTrucks={setTrucks}

        // showhide={showhide}
        // setShowhide={setShowhide}
      />

      {/* <BirdEyeView vehicles={vehicles} />

      <TableRecords vehicles={vehicles} /> */}

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          height: "100vh",
          background: "#f4f6f8",
          padding: "12px",
          gap: "12px",
        }}
      >
        {/* Map Section */}
        <div
          style={{
            flex:
              expanded === "map" ? 1
              : expanded === "table" ? `0 0 ${collapsedHeight}`
              : 0.5,
            transition: "all 0.4s ease",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            background: "#ffffff",
            borderRadius: 12,
            border: "1px solid #e6e8eb",
            boxShadow: "0 1px 2px rgba(16,24,40,0.04), 0 1px 3px rgba(16,24,40,0.06)",
          }}
        >
          <button
            style={{
              border: "none",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              padding: "10px 16px",
              background: "linear-gradient(180deg,#ffffff 0%,#fafbfc 100%)",
              borderBottom: "1px solid #eceef1",
              color: "#0f1d2a",
              fontWeight: 600,
              fontSize: 13,
              letterSpacing: 0.2,
              textTransform: "uppercase",
              justifyContent: "space-between",
              height: collapsedHeight,
              flexShrink: 0,
            }}
            onClick={() => setExpanded(expanded === "map" ? null : "map")}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <IconMap2 size={16} color="#00a046" />
              Live Fleet Map
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  marginLeft: 8,
                  padding: "2px 8px",
                  background: "rgba(0,200,83,0.10)",
                  color: "#00853a",
                  borderRadius: 999,
                  fontSize: 10,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: 0.6,
                }}
              >
                <span
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: "#00c853",
                    boxShadow: "0 0 0 3px rgba(0,200,83,0.25)",
                  }}
                />
                Live
              </span>
            </span>
            <ExpandIcon isExpanded={expanded === "map"} />
          </button>

          <div style={{ display: expanded === "table" ? "none" : "block" }}>
            {vehicles.length > 0 && (
              <TruckMap
                vehicles={vehicles}
                containers={containers}
                showhide={showhide}
                setShowhide={setShowhide}
                zoomto={zoomto}
                pois={pois}
                showhidelabel={showhidelabel}
                setShowhidelabel={setShowhidelabel}
              />
            )}
          </div>
        </div>

        {/* Table Section */}
        {!isMaintenanceUser && (
          <div
            style={{
              flex:
                expanded === "table" ? 1
                : expanded === "map" ? `0 0 ${collapsedHeight}`
                : 0.5,
              transition: "all 0.4s ease",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              background: "#ffffff",
              borderRadius: 12,
              border: "1px solid #e6e8eb",
              boxShadow: "0 1px 2px rgba(16,24,40,0.04), 0 1px 3px rgba(16,24,40,0.06)",
            }}
          >
            <button
              style={{
                border: "none",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                padding: "10px 16px",
                background: "linear-gradient(180deg,#ffffff 0%,#fafbfc 100%)",
                borderBottom: "1px solid #eceef1",
                color: "#0f1d2a",
                fontWeight: 600,
                fontSize: 13,
                letterSpacing: 0.2,
                textTransform: "uppercase",
                justifyContent: "space-between",
                height: collapsedHeight,
                flexShrink: 0,
              }}
              onClick={() => setExpanded(expanded === "table" ? null : "table")}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <IconListDetails size={16} color="#00a046" />
                Operations Tasks
              </span>
              <ExpandIcon isExpanded={expanded === "table"} />
            </button>

            <div
              style={{
                flex: 1,
                overflow: "auto",
                display: expanded === "map" ? "none" : "block",
                padding: "12px 14px 14px",
              }}
            >
              <TableRecords
                tasks={tasks}
                isLoading={isLoadingTasks}
                enableNotifications={isOperationsUser}
                notificationMap={operationsNotificationsByTaskId}
                onNotificationClick={handleNotificationClick}
                setZoomTo={setZoomTo}
                onRefresh={requestTasksViaSocket}
                visibleColumns={visibleTaskColumns}
                isLoadingVisibleColumns={isLoadingTaskColumns}
                isSavingVisibleColumns={isSavingTaskColumns}
                onApplyVisibleColumns={handleApplyVisibleColumns}
                columnFilters={taskColumnFilters}
                onColumnFiltersChange={setTaskColumnFilters}
              />
            </div>
          </div>
        )}
      </div>

      <Modal
        opened={notificationModalOpened}
        onClose={() => setNotificationModalOpened(false)}
        title="Notification"
        centered
        size="lg"
      >
        {selectedNotification ?
          <Stack spacing="md">
            <Stack spacing={4}>
              <Text fw={700} size="lg">
                {selectedNotification.title}
              </Text>
              <Group spacing="xs">
                <Badge color={selectedNotification.is_read ? "gray" : "red"}>
                  {selectedNotification.is_read ? "Read" : "Unread"}
                </Badge>
                <Badge variant="light">
                  Task #{selectedNotification.task_id}
                </Badge>
                {selectedNotification.assigned_trailer_id && (
                  <Badge variant="light" color="blue">
                    Trailer {selectedNotification.assigned_trailer_id}
                  </Badge>
                )}
              </Group>
            </Stack>
            <Divider />
            <Text>{selectedNotification.message}</Text>
            <Text size="sm" c="dimmed">
              {selectedNotification.createdAt ?
                new Date(selectedNotification.createdAt).toLocaleString()
              : ""}
            </Text>
          </Stack>
        : null}
      </Modal>
    </>
  );
};

export { Dashboard };
