import React, { useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Badge,
  Card,
  Divider,
  Group,
  FileInput,
  SimpleGrid,
  Stack,
  Stepper,
  Button,
  Text,
  Image,
  Modal,
  Box,
  Loader,
  Center,
  ScrollArea,
  TextInput,
  Textarea,
  Select,
  Checkbox,
} from "@mantine/core";
import { useNavigate, useParams } from "react-router-dom";
import { DateTime } from "luxon";

import { BsTruck } from "react-icons/bs";
import { BiPackage } from "react-icons/bi";
import {
  IconMapPin,
  IconPhone,
  IconCamera,
  IconTruck,
  IconClipboardCheck,
  IconBuilding,
  IconUser,
  IconClock,
} from "@tabler/icons-react";
import { TbPdf } from "react-icons/tb";
import {
  getTaskById,
  assignTask,
  updateTaskStatusAuthenticated,
  getDrivers,
  getVehicleList,
  getDriverById,
  getVehicleById,
  getTrailerById,
  uploadTrailerImage,
} from "@services";
import { useAuthContext } from "@contexts";
import { routes } from "@routes";
import { notify } from "@utility";
import { BASE_URL } from "@api";
import type { ITask } from "../../../services/tasks/types";
import type { IDriver } from "../../../types";
import type { IVehicle } from "../../../types";
import type { ITrailer } from "../../../services/trailers";

interface JobInfoProps {
  taskId?: string; // Make taskId optional prop
  task?: ITask | null; // Accept task as prop to avoid duplicate fetching
  isLoading?: boolean; // Accept loading state as prop
}

type CategorizedProofItem = {
  label: string;
  imageUrl: string | null;
  sealCode?: string | null;
};

const resolveDriverPictureUrl = (picture?: string | null) => {
  if (!picture) {
    return undefined;
  }

  return /^https?:\/\//i.test(picture) ? picture : (
      `${BASE_URL}${picture.startsWith("/") ? picture : `/${picture}`}`
    );
};

const JobInfo: React.FC<JobInfoProps> = ({
  taskId: propTaskId,
  task: propTask,
  isLoading: propIsLoading,
}) => {
  const navigate = useNavigate();
  const { taskId: paramTaskId } = useParams<{ taskId: string }>();
  const taskId = propTaskId || paramTaskId; // Use prop if provided, otherwise use URL param
  const {
    state: { token, user },
  } = useAuthContext();
  const [task, setTask] = useState<ITask | null>(propTask || null);
  const [isLoading, setIsLoading] = useState(
    propIsLoading !== undefined ? propIsLoading : true,
  );

  const labelStyle = { width: 160, fontWeight: 500, color: "#555" }; // consistent label width
  const valueStyle = { flex: 1, textAlign: "left" };

  const [active, setActive] = useState(0);
  const [timeLeft, setTimeLeft] = useState({ d: 0, h: 0, m: 0, s: 0 });

  const [opened, setOpened] = useState(false);
  const [activeImage, setActiveImage] = useState<string | null>(null);

  // Assignment modals
  const [assignDriverOpened, setAssignDriverOpened] = useState(false);
  const [assignVehicleOpened, setAssignVehicleOpened] = useState(false);
  const [drivers, setDrivers] = useState<IDriver[]>([]);
  const [vehicles, setVehicles] = useState<IVehicle[]>([]);
  const [selectedDriverId, setSelectedDriverId] = useState<string | null>(null);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(
    null,
  );
  const [isUpdatingTaskStatus, setIsUpdatingTaskStatus] = useState(false);
  const [driverSearchQuery, setDriverSearchQuery] = useState("");
  const [vehicleSearchQuery, setVehicleSearchQuery] = useState("");
  const [rejectModalOpened, setRejectModalOpened] = useState(false);
  const [rejectionRemark, setRejectionRemark] = useState("");
  const [statusEditModalOpened, setStatusEditModalOpened] = useState(false);
  const [selectedImportStatus, setSelectedImportStatus] = useState<
    "on_hold" | "ready_to_pickup"
  >("on_hold");
  const [confirmImportDocuments, setConfirmImportDocuments] = useState(false);
  const [preGateDocumentFile, setPreGateDocumentFile] = useState<File | null>(
    null,
  );
  const [isUploadingPreGateDocument, setIsUploadingPreGateDocument] =
    useState(false);
  const [draftRotNumber, setDraftRotNumber] = useState("");
  const [draftJobNumber, setDraftJobNumber] = useState("");
  const [draftAssignedDriverId, setDraftAssignedDriverId] = useState<
    number | null
  >(null);
  const [draftAssignedVehicleId, setDraftAssignedVehicleId] = useState<
    number | null
  >(null);
  const [isSubmittingSectionTwo, setIsSubmittingSectionTwo] = useState(false);

  const getSelectedDriverDetails = (driverId: number | null | undefined) => {
    if (!driverId) return null;

    const directDriverMatch =
      drivers.find((driver) => driver.id === driverId) || null;
    if (directDriverMatch) {
      return directDriverMatch;
    }

    return (
      drivers.find((driver) => Number((driver as any).user_id) === driverId) ||
      null
    );
  };

  const getSelectedVehicleDetails = (vehicleId: number | null | undefined) => {
    if (!vehicleId) return null;
    return vehicles.find((vehicle) => vehicle.id === vehicleId) || null;
  };

  const setStepByTaskStatus = (status: string | null | undefined) => {
    const normalizedStatus = status?.toLowerCase();
    if (
      normalizedStatus === "completed" ||
      normalizedStatus === "dropoff_completed"
    ) {
      setActive(3);
    } else if (
      normalizedStatus === "pickup_completed" ||
      normalizedStatus === "in_transit"
    ) {
      setActive(2);
    } else if (normalizedStatus === "accepted") {
      setActive(1);
    } else {
      setActive(0);
    }
  };

  const displayAssignedDriver =
    getSelectedDriverDetails(draftAssignedDriverId) ||
    task?.assignedDriver ||
    null;
  const displayAssignedVehicle =
    getSelectedVehicleDetails(draftAssignedVehicleId) ||
    task?.assignedTruck ||
    null;
  const displayAssignedTrailer = (task?.assignedTrailer ||
    null) as ITrailer | null;

  const selectedDriverTaskCount = Number(
    (displayAssignedDriver as any)?.assigned_container_count || 0,
  );
  const driverAssignmentHint =
    selectedDriverTaskCount >= 2 ?
      "Need to complete all the tasks before assigning anymore tasks."
    : selectedDriverTaskCount === 1 ?
      "1 more task can be assigned to this driver."
    : "";

  const isServicesUser = Number(user?.user_type_id) === 4;
  const isSuperAdminUser =
    String(user?.user_type || "")
      .trim()
      .toLowerCase() === "superadmin" ||
    String(user?.user_type || "")
      .trim()
      .toLowerCase() === "super admin" ||
    Number(user?.user_type_id) === 6;
  const isOperationsUser = Number(user?.user_type_id) === 3;
  const canAssignResources = isSuperAdminUser || isOperationsUser;
  const isImportOrder =
    String(task?.service_request_type || "")
      .trim()
      .toLowerCase() === "import";
  const isPreGateEligibleOrder = ["import", "export"].includes(
    String(task?.service_request_type || "")
      .trim()
      .toLowerCase(),
  );
  const normalizedTaskStatus = task?.task_status?.toLowerCase() || "";
  const isStartedTask =
    normalizedTaskStatus === "started" || Number(task?.task_status_id) === 6;
  const isEditableImportStatus =
    isServicesUser &&
    isImportOrder &&
    ["accepted", "on hold", "on_hold"].includes(normalizedTaskStatus);
  const showPreGateSection =
    (isOperationsUser || isSuperAdminUser) &&
    isPreGateEligibleOrder &&
    Boolean(task?.assigned_trailer_id) &&
    isStartedTask;
  const normalizedPickupStatus = String(task?.pickup_status || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");
  const hasPickupStarted = [
    "picked_up",
    "pickup_completed",
    "in_transit",
    "dropoff_completed",
    "completed",
  ].includes(normalizedPickupStatus);
  const timelineColor = hasPickupStarted ? "#40c057" : "#adb5bd";
  const taskTypeLabel =
    task?.job_type === "pickup" ? "Collection"
    : task?.job_type === "dropoff" ? "Delivery"
    : "Collection & Delivery";

  useEffect(() => {
    if (!task || !token) return;

    if (
      task.assigned_driver_id &&
      (!task.assignedDriver ||
        Number((task.assignedDriver as any)?.id) !==
          Number(task.assigned_driver_id))
    ) {
      getDriverById(token, task.assigned_driver_id.toString())
        .then((res) => {
          if (res.success && res.data) {
            setTask((prev) =>
              prev ? { ...prev, assignedDriver: res.data } : prev,
            );
            return;
          }

          // Fallback: task.assigned_driver_id may contain user_id in some records.
          // Try resolving from drivers list by either driver.id or driver.user_id.
          return getDrivers(token)
            .then((driversRes) => {
              if (!driversRes.success || !driversRes.data?.rows) return;
              const matchedDriver = driversRes.data.rows.find(
                (driver: IDriver) =>
                  driver.id === task.assigned_driver_id ||
                  Number((driver as any).user_id) === task.assigned_driver_id,
              );
              if (matchedDriver) {
                setTask((prev) =>
                  prev ? { ...prev, assignedDriver: matchedDriver } : prev,
                );
              }
            })
            .catch((_driversErr) => {
              console.error(
                "❌ Error resolving assigned driver fallback:",
                _driversErr,
              );
            });
        })
        .catch((_err) => {
          console.error("❌ Error hydrating assigned driver:", _err);

          // Fallback: if getDriverById fails, resolve from drivers list.
          getDrivers(token)
            .then((driversRes) => {
              if (!driversRes.success || !driversRes.data?.rows) return;
              const matchedDriver = driversRes.data.rows.find(
                (driver: IDriver) =>
                  driver.id === task.assigned_driver_id ||
                  Number((driver as any).user_id) === task.assigned_driver_id,
              );
              if (matchedDriver) {
                setTask((prev) =>
                  prev ? { ...prev, assignedDriver: matchedDriver } : prev,
                );
              }
            })
            .catch((_driversErr) => {
              console.error(
                "❌ Error resolving assigned driver fallback:",
                _driversErr,
              );
            });
        });
    }

    if (!task.assignedTruck && task.assigned_truck_id) {
      getVehicleById(token, task.assigned_truck_id.toString())
        .then((res) => {
          if (res.success && res.data) {
            setTask((prev) =>
              prev ? { ...prev, assignedTruck: res.data } : prev,
            );
          }
        })
        .catch((_err) => {
          console.error("❌ Error hydrating assigned vehicle:", _err);
        });
    }

    if (!task.assignedTrailer && task.assigned_trailer_id) {
      getTrailerById(token, String(task.assigned_trailer_id))
        .then((res) => {
          if (res.success && res.data) {
            setTask((prev) =>
              prev ? { ...prev, assignedTrailer: res.data } : prev,
            );
          }
        })
        .catch((_err) => {
          console.error("❌ Error hydrating assigned trailer:", _err);
        });
    }
  }, [task, token]);

  // Update task when prop changes
  useEffect(() => {
    if (propTask) {
      setTask(propTask);
      setIsLoading(false);
    }
  }, [propTask]);

  useEffect(() => {
    setDraftRotNumber(task?.rot_number || "");
    setDraftJobNumber(task?.job_number || "");
    setDraftAssignedDriverId(task?.assigned_driver_id ?? null);
    setDraftAssignedVehicleId(task?.assigned_truck_id ?? null);
  }, [
    task?.id,
    task?.rot_number,
    task?.job_number,
    task?.assigned_driver_id,
    task?.assigned_truck_id,
  ]);

  // Update loading state when prop changes
  useEffect(() => {
    if (propIsLoading !== undefined) {
      setIsLoading(propIsLoading);
    }
  }, [propIsLoading]);

  // Fetch task data only if not provided as prop
  useEffect(() => {
    if (propTask || !taskId || !token) return; // Don't fetch if task is provided as prop

    setIsLoading(true);
    getTaskById(token, taskId)
      .then((res) => {
        if (res.success && res.data) {
          setTask(res.data);

          // Set stepper active step based on task status
          setStepByTaskStatus(res.data.task_status);
        } else {
          notify("Task", "Failed to load task details", "error");
        }
      })
      .catch((_err) => {
        notify("Task", "An error occurred while loading task details", "error");
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [taskId, token]);

  // Always hydrate assigned driver details on page load using task ID.
  useEffect(() => {
    if (!token) return;

    const resolvedTaskId = taskId || task?.id;
    if (!resolvedTaskId) return;

    let isCancelled = false;

    const hydrateAssignedDriverByTaskId = async () => {
      try {
        const taskResponse = await getTaskById(token, resolvedTaskId);
        if (!taskResponse.success || !taskResponse.data || isCancelled) {
          return;
        }

        const latestTask = taskResponse.data;
        setTask((prev) => {
          if (!prev) return latestTask;

          const mergedTask = { ...prev, ...latestTask };

          // Keep previously hydrated driver details if the refreshed task payload
          // does not include assignedDriver object.
          if (!latestTask.assignedDriver && prev.assignedDriver) {
            return {
              ...mergedTask,
              assignedDriver: prev.assignedDriver,
            };
          }

          return mergedTask;
        });

        const assignedDriverId = Number(latestTask.assigned_driver_id || 0);
        if (!assignedDriverId) return;

        let resolvedDriver: IDriver | null = null;

        const driverResponse = await getDriverById(
          token,
          assignedDriverId.toString(),
        );

        if (driverResponse.success && driverResponse.data) {
          resolvedDriver = driverResponse.data;
        } else {
          const driversResponse = await getDrivers(token);
          if (driversResponse.success && driversResponse.data?.rows) {
            resolvedDriver =
              driversResponse.data.rows.find(
                (driver: IDriver) =>
                  driver.id === assignedDriverId ||
                  Number((driver as any).user_id) === assignedDriverId,
              ) || null;
          }
        }

        if (!resolvedDriver || isCancelled) {
          return;
        }

        setTask((prev) => {
          const baseTask = prev ? { ...prev, ...latestTask } : latestTask;
          return {
            ...baseTask,
            assignedDriver: resolvedDriver,
          };
        });
      } catch (_err) {
        console.error("❌ Error hydrating task/driver on load:", _err);
      }
    };

    hydrateAssignedDriverByTaskId();

    return () => {
      isCancelled = true;
    };
  }, [taskId, task?.id, token]);

  // Fetch drivers when driver modal opens
  useEffect(() => {
    if (assignDriverOpened && token) {
      console.log("🔄 Fetching drivers for assignment...");
      getDrivers(token)
        .then((res) => {
          console.log("✅ Drivers API response:", res);
          if (res.success && res.data) {
            console.log(
              "📊 Total drivers received:",
              res.data.rows?.length || 0,
            );
            // Filter drivers: show active drivers that are available (true) or have null status (treat null as available)
            // Exclude drivers with available_status === false
            const availableDrivers = res.data.rows.filter((driver: IDriver) => {
              const isActive = driver.is_active === true;
              const isAvailable = driver.available_status !== false; // Include true and null, exclude false
              return isActive && isAvailable;
            });
            console.log("📋 Filtered available drivers:", {
              total: res.data.rows.length,
              available: availableDrivers.length,
              drivers: availableDrivers.map((d) => ({
                id: d.id,
                name: d.name,
                is_active: d.is_active,
                available_status: d.available_status,
              })),
            });
            setDrivers(availableDrivers);
          } else {
            console.error("❌ API response not successful:", res);
          }
        })
        .catch((_err) => {
          console.error("❌ Error fetching drivers:", _err);
          notify("Drivers", "Failed to load drivers", "error");
        });
    }
  }, [assignDriverOpened, token]);

  // Fetch vehicles when vehicle modal opens
  useEffect(() => {
    if (assignVehicleOpened && token) {
      getVehicleList(token)
        .then((res) => {
          if (res.success && res.data) {
            // Filter only active vehicles
            const availableVehicles = res.data.rows.filter(
              (vehicle: IVehicle) => vehicle.is_active === true,
            );
            setVehicles(availableVehicles);
          }
        })
        .catch((_err) => {
          notify("Vehicles", "Failed to load vehicles", "error");
        });
    }
  }, [assignVehicleOpened, token]);

  // Countdown timer for dropoff
  useEffect(() => {
    if (!task?.dropoff_suggested_datetime) return;

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const target = new Date(task.dropoff_suggested_datetime!).getTime();
      const diff = target - now;
      if (diff > 0) {
        const d = Math.floor(diff / (1000 * 60 * 60 * 24));
        const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const m = Math.floor((diff / (1000 * 60)) % 60);
        const s = Math.floor((diff / 1000) % 60);
        setTimeLeft({ d, h, m, s });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [task?.dropoff_suggested_datetime]);

  // Helper function to format date
  const formatDate = (dateString: string | null | undefined): string => {
    if (!dateString) return "N/A";
    try {
      return DateTime.fromISO(dateString).toFormat("LLL dd, yyyy, hh:mm a");
    } catch {
      return dateString;
    }
  };

  // Helper function to format date for DOB
  const formatDOB = (dateString: string | null | undefined): string => {
    if (!dateString) return "N/A";
    try {
      return DateTime.fromISO(dateString).toFormat("dd/MM/yyyy");
    } catch {
      return dateString;
    }
  };

  // Get pickup status with proper formatting and priority
  const getPickupStatus = (): { text: string; color: string } => {
    if (!task) return { text: "N/A", color: "#868e96" };

    // Priority 1: Check if customer confirmed ready for pickup
    if (task.ready_for_pickup && task.pickup_status === "pending") {
      return { text: "Ready to Pickup", color: "#40c057" }; // Green
    }

    // Priority 2: Check actual pickup status
    if (task.pickup_status) {
      const status = task.pickup_status.toLowerCase();
      switch (status) {
        case "picked_up_and_onway":
          return { text: "Picked Up and On Way", color: "#339af0" }; // Blue
        case "dropped_off":
          return { text: "Dropped Off", color: "#51cf66" }; // Light Green
        case "accepted":
          return { text: "Accepted", color: "#339af0" }; // Blue
        case "rejected":
          return { text: "Rejected", color: "#fa5252" }; // Red
        case "pending":
        default:
          return { text: "Pending", color: "#fab005" }; // Yellow/Orange
      }
    }

    return { text: "N/A", color: "#868e96" }; // Gray
  };

  // Get dropoff status with proper formatting and priority
  const getDropoffStatus = (): { text: string; color: string } => {
    if (!task) return { text: "N/A", color: "#868e96" };

    // Priority 1: Check if customer confirmed ready for dropoff
    if (task.ready_for_dropoff && task.dropoff_status === "pending") {
      return { text: "Ready to Dropoff", color: "#40c057" }; // Green
    }

    // Priority 2: Check actual dropoff status
    if (task.dropoff_status) {
      const status = task.dropoff_status.toLowerCase();
      switch (status) {
        case "picked_up_and_onway":
          return { text: "Picked Up and On Way", color: "#339af0" }; // Blue
        case "dropped_off":
          return { text: "Dropped Off", color: "#51cf66" }; // Light Green
        case "accepted":
          return { text: "Accepted", color: "#339af0" }; // Blue
        case "rejected":
          return { text: "Rejected", color: "#fa5252" }; // Red
        case "pending":
        default:
          return { text: "Pending", color: "#fab005" }; // Yellow/Orange
      }
    }

    return { text: "N/A", color: "#868e96" }; // Gray
  };

  const parseDocumentImages = (
    value: string | string[] | null | undefined,
  ): string[] => {
    if (!value) return [];

    if (Array.isArray(value)) {
      return value.filter(
        (item): item is string =>
          typeof item === "string" && item.trim() !== "",
      );
    }

    const text = String(value).trim();
    if (!text) return [];

    try {
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (item): item is string =>
            typeof item === "string" && item.trim() !== "",
        );
      }
      if (typeof parsed === "string" && parsed.trim() !== "") {
        return [parsed];
      }
    } catch {
      // If it's plain text or comma-separated URLs, parse below.
    }

    if (text.includes(",")) {
      return text
        .split(",")
        .map((item) => item.trim())
        .filter((item) => item !== "");
    }

    return [text];
  };

  const preGateDocuments = parseDocumentImages(task?.pre_gate_documents);
  const hasPreGateDocuments = preGateDocuments.length > 0;

  // Get pickup pictures array (new DB field first, then legacy fallback)
  const getPickupPictures = (): string[] => {
    const pickupDocs = parseDocumentImages(task?.pickup_documents);
    if (pickupDocs.length > 0) return pickupDocs;
    return parseDocumentImages(task?.proof_of_pickup_pictures);
  };

  // Get dropoff pictures array (new DB field first, then legacy fallback)
  const getDropoffPictures = (): string[] => {
    const dropoffDocs = parseDocumentImages(task?.dropoff_documents);
    if (dropoffDocs.length > 0) return dropoffDocs;
    return parseDocumentImages(task?.proof_of_dropoff_pictures);
  };

  const normalizeImageUrl = (
    value: string | null | undefined,
  ): string | null => {
    if (!value || !String(value).trim()) {
      return null;
    }

    const trimmed = String(value).trim();
    return trimmed.startsWith("http") ? trimmed : `${BASE_URL}${trimmed}`;
  };

  const getCategorizedPickupProofs = (): CategorizedProofItem[] => {
    const legacyPictures = getPickupPictures();

    return [
      {
        label: "Container Picture",
        imageUrl:
          normalizeImageUrl(task?.pickup_container_image_url) ||
          normalizeImageUrl(legacyPictures[0]),
      },
      {
        label: "Trailer Number Picture",
        imageUrl:
          normalizeImageUrl(task?.pickup_trailer_image_url) ||
          normalizeImageUrl(legacyPictures[1]),
      },
      {
        label: "Security Seal Picture",
        imageUrl:
          normalizeImageUrl(task?.pickup_seal_image_url) ||
          normalizeImageUrl(legacyPictures[2]),
        sealCode: task?.pickup_seal_code || null,
      },
    ];
  };

  const getCategorizedDropoffProofs = (): CategorizedProofItem[] => {
    const legacyPictures = getDropoffPictures();

    return [
      {
        label: "Container Picture",
        imageUrl:
          normalizeImageUrl(task?.dropoff_container_image_url) ||
          normalizeImageUrl(legacyPictures[0]),
      },
      {
        label: "Trailer Picture",
        imageUrl:
          normalizeImageUrl(task?.dropoff_trailer_image_url) ||
          normalizeImageUrl(legacyPictures[1]),
      },
      {
        label: "Security Seal Picture",
        imageUrl:
          normalizeImageUrl(task?.dropoff_seal_image_url) ||
          normalizeImageUrl(legacyPictures[2]),
        sealCode: task?.dropoff_seal_code || null,
      },
      {
        label: "Consignment Note (CN) Picture",
        imageUrl:
          normalizeImageUrl(task?.dropoff_consignment_note_image_url) ||
          normalizeImageUrl(legacyPictures[3]),
      },
    ];
  };

  // Get status badge color
  const getStatusBadgeColor = (status: string | null | undefined): string => {
    if (!status) return "gray";
    const s = status.toLowerCase();
    if (s === "completed" || s === "available") return "green";
    if (s === "pending" || s === "picking_up") return "yellow";
    if (s === "accepted" || s === "in_transit") return "blue";
    if (s === "rejected" || s === "cancelled") return "red";
    return "gray";
  };

  if (isLoading) {
    return (
      <Center style={{ height: "100vh" }}>
        <Loader size="lg" />
      </Center>
    );
  }

  if (!task) {
    return (
      <Center style={{ height: "100vh" }}>
        <Text>Task not found</Text>
      </Center>
    );
  }

  const renderRow = (
    label: string,
    value: string | number | null | undefined,
  ) => (
    <Group gap={8} align="start" justify="flex-start" mb={4}>
      <Text
        size="xs"
        style={{
          fontWeight: 600,
          fontSize: "clamp(0.7rem, 0.9vw, 0.85rem)",
          minWidth: "140px",
          color: "#555",
        }}
      >
        {label}
      </Text>
      <Text
        size="xs"
        style={{
          fontSize: "clamp(0.7rem, 0.9vw, 0.85rem)",
          fontWeight: 700,
          color: "#000",
        }}
      >
        {value ?? "N/A"}
      </Text>
    </Group>
  );

  const handleAssignDriver = () => {
    if (!selectedDriverId) {
      notify("Task", "Please select a driver", "error");
      return;
    }

    setDraftAssignedDriverId(Number(selectedDriverId));
    setAssignDriverOpened(false);
    setSelectedDriverId(null);
    setDriverSearchQuery("");
  };

  const handleAssignVehicle = () => {
    if (!selectedVehicleId) {
      notify("Task", "Please select a vehicle", "error");
      return;
    }

    setDraftAssignedVehicleId(Number(selectedVehicleId));
    setAssignVehicleOpened(false);
    setSelectedVehicleId(null);
    setVehicleSearchQuery("");
  };

  const handleAcceptTask = async () => {
    if (!token || !task?.id) return;

    const isExportOrder =
      String(task.service_request_type || "")
        .trim()
        .toLowerCase() === "export";
    const nextPickupStatusId = isExportOrder ? 4 : undefined;

    setIsUpdatingTaskStatus(true);
    try {
      const response = await updateTaskStatusAuthenticated(token, {
        task_id: task.id,
        task_status: "accepted",
        task_status_id: nextPickupStatusId,
        pickup_status_id: nextPickupStatusId,
        ready_for_pickup: isExportOrder ? true : undefined,
      });

      if (response.success) {
        const updatedTask = response.data;
        setTask((prev) => {
          if (!prev) return prev;
          if (updatedTask) return updatedTask;
          return {
            ...prev,
            task_status: "accepted",
            pickup_status_id: nextPickupStatusId ?? prev.pickup_status_id,
            pickup_status: isExportOrder ? "Accepted" : prev.pickup_status,
            ready_for_pickup: isExportOrder ? true : prev.ready_for_pickup,
            rejected_at: null,
            rejection_reason: null,
          };
        });
        setStepByTaskStatus("accepted");
        notify(
          "Task",
          response.message || "Task accepted successfully",
          "success",
        );
      } else {
        notify("Task", response.message || "Failed to accept task", "error");
      }
    } catch (error: any) {
      notify(
        "Task",
        error?.response?.data?.message ||
          "An error occurred while accepting task",
        "error",
      );
    } finally {
      setIsUpdatingTaskStatus(false);
    }
  };

  const openStatusEditModal = () => {
    const currentStatus = normalizedTaskStatus;
    setSelectedImportStatus(
      currentStatus === "on hold" || currentStatus === "on_hold" ? "on_hold"
      : currentStatus === "accepted" ? "ready_to_pickup"
      : "on_hold",
    );
    setConfirmImportDocuments(false);
    setStatusEditModalOpened(true);
  };

  const handlePreGateDocumentUpload = async () => {
    if (!token || !task?.id) return;

    if (!preGateDocumentFile) {
      notify("PRE-GATE", "Please select a document to upload", "error");
      return;
    }

    const allowedMimeTypes = ["application/pdf", "image/jpeg", "image/png"];
    if (!allowedMimeTypes.includes(preGateDocumentFile.type)) {
      notify("PRE-GATE", "Only PDF, JPG, and PNG files are allowed", "error");
      return;
    }

    if (preGateDocumentFile.size > 5 * 1024 * 1024) {
      notify("PRE-GATE", "File size must be 5MB or less", "error");
      return;
    }

    setIsUploadingPreGateDocument(true);
    try {
      const uploadedUrl = await uploadTrailerImage(token, preGateDocumentFile, {
        folder: "pre_gate_documents",
        userId: user?.id,
      });

      const updatedDocuments = [...preGateDocuments, uploadedUrl];
      const response = await updateTaskStatusAuthenticated(token, {
        task_id: task.id,
        pre_gate_documents: JSON.stringify(updatedDocuments),
      });

      if (response.success) {
        const refreshedTask = await getTaskById(token, task.id);
        if (refreshedTask.success && refreshedTask.data) {
          setTask(refreshedTask.data);
        } else {
          setTask((prev) =>
            prev ? { ...prev, pre_gate_documents: updatedDocuments } : prev,
          );
        }

        setPreGateDocumentFile(null);
        notify(
          "PRE-GATE",
          response.message || "Document uploaded successfully",
          "success",
        );
      } else {
        notify(
          "PRE-GATE",
          response.message || "Failed to upload PRE-GATE document",
          "error",
        );
      }
    } catch (error: any) {
      notify(
        "PRE-GATE",
        error?.response?.data?.message ||
          error?.message ||
          "An error occurred while uploading PRE-GATE document",
        "error",
      );
    } finally {
      setIsUploadingPreGateDocument(false);
    }
  };

  const handleSaveImportStatus = async () => {
    if (!token || !task?.id) return;

    const nextReadyForPickup = selectedImportStatus === "ready_to_pickup";
    if (nextReadyForPickup && !confirmImportDocuments) {
      notify(
        "Task",
        "Please confirm all necessary documents are uploaded and verified.",
        "error",
      );
      return;
    }

    const nextPickupStatusId = nextReadyForPickup ? 4 : 11;

    setIsUpdatingTaskStatus(true);
    try {
      const response = await updateTaskStatusAuthenticated(token, {
        task_id: task.id,
        task_status: nextReadyForPickup ? "accepted" : "on_hold",
        task_status_id: nextPickupStatusId,
        pickup_status_id: nextPickupStatusId,
        ready_for_pickup: nextReadyForPickup,
      });

      if (response.success) {
        const refreshedTask = await getTaskById(token, task.id);
        if (refreshedTask.success && refreshedTask.data) {
          setTask(refreshedTask.data);
          setStepByTaskStatus(refreshedTask.data.task_status);
        } else if (response.data) {
          setTask(response.data);
          setStepByTaskStatus(response.data.task_status);
        }

        notify(
          "Task",
          response.message || "Import task status updated successfully",
          "success",
        );
        setStatusEditModalOpened(false);
      } else {
        notify(
          "Task",
          response.message || "Failed to update import task status",
          "error",
        );
      }
    } catch (error: any) {
      notify(
        "Task",
        error?.response?.data?.message ||
          "An error occurred while updating import task status",
        "error",
      );
    } finally {
      setIsUpdatingTaskStatus(false);
    }
  };

  const handleRejectTask = async () => {
    if (!token || !task?.id) return;

    const remark = rejectionRemark.trim();
    if (!remark) {
      notify("Task", "Please enter a rejection remark", "error");
      return;
    }

    setIsUpdatingTaskStatus(true);
    try {
      const response = await updateTaskStatusAuthenticated(token, {
        task_id: task.id,
        task_status: "rejected",
        rejection_reason: remark,
      });

      if (response.success) {
        const refreshedTask = await getTaskById(token, task.id);
        if (refreshedTask.success && refreshedTask.data) {
          setTask(refreshedTask.data);
          setStepByTaskStatus(refreshedTask.data.task_status);
        } else {
          const updatedTask = response.data;
          setTask((prev) => {
            if (!prev) return prev;
            if (updatedTask) return updatedTask;
            return {
              ...prev,
              task_status: "rejected",
              rejection_reason: remark,
            };
          });
          setStepByTaskStatus("rejected");
        }
        notify(
          "Task",
          response.message || "Task rejected successfully",
          "success",
        );
        setRejectModalOpened(false);
        setRejectionRemark("");
      } else {
        notify("Task", response.message || "Failed to reject task", "error");
      }
    } catch (error: any) {
      notify(
        "Task",
        error?.response?.data?.message ||
          "An error occurred while rejecting task",
        "error",
      );
    } finally {
      setIsUpdatingTaskStatus(false);
    }
  };

  const handleSubmitSectionTwo = async () => {
    if (!token || !task?.id) return;

    if (!canAssignResources) {
      notify(
        "Task",
        "Only Super Admin and Operations users can assign driver and vehicle.",
        "error",
      );
      return;
    }

    const rotNumber = draftRotNumber.trim();
    const jobNumber = draftJobNumber.trim();
    const driverId = draftAssignedDriverId;
    const vehicleId = draftAssignedVehicleId;
    const selectedDriverForSubmit =
      getSelectedDriverDetails(driverId) || displayAssignedDriver;
    const currentAssignedCount = Number(
      (selectedDriverForSubmit as any)?.assigned_container_count || 0,
    );
    console.log(
      "Current assigned_container_count:",
      currentAssignedCount,
      "for driver ID:",
      driverId,
    );

    if (!rotNumber || !jobNumber) {
      notify("Task", "Please enter both ROT number and Job number", "error");
      return;
    }

    if (!driverId || !vehicleId) {
      notify("Task", "Please select both driver and vehicle", "error");
      return;
    }

    if (driverId !== task.assigned_driver_id && currentAssignedCount >= 2) {
      window.alert("Driver is already assigned 2 tasks");
      notify("Task", "Driver is already assigned 2 tasks", "error");
      return;
    }

    setIsSubmittingSectionTwo(true);
    try {
      const statusUpdateResponse = await updateTaskStatusAuthenticated(token, {
        task_id: task.id,
        rot_number: rotNumber,
        job_number: jobNumber,
      });
      console.log("Status update response:::", statusUpdateResponse);

      if (!statusUpdateResponse.success) {
        notify(
          "Task",
          statusUpdateResponse.message || "Failed to update task numbers",
          "error",
        );
        return;
      }

      const assignedDriverId = Number(
        (selectedDriverForSubmit as any)?.id || driverId,
      );

      const assignResponse = await assignTask(token, {
        task_id: task.id,
        assigned_driver_id: assignedDriverId,
        assigned_truck_id: vehicleId,
      });

      if (!assignResponse.success) {
        notify(
          "Task",
          assignResponse.message || "Failed to assign resources",
          "error",
        );
        return;
      }

      // Backend now handles incrementing assigned_container_count and setting driver_task_status
      // No need for manual updateDriver call

      const refreshedTask = await getTaskById(token, task.id);
      if (refreshedTask.success && refreshedTask.data) {
        setTask(refreshedTask.data);
        setStepByTaskStatus(refreshedTask.data.task_status);
      } else {
        setTask((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            rot_number: rotNumber,
            job_number: jobNumber,
            assigned_driver_id: assignedDriverId,
            assigned_truck_id: vehicleId,
          };
        });
      }

      notify("Task", "Task details updated successfully", "success");
      navigate(routes.dashboard.home);
    } catch (error: any) {
      notify(
        "Task",
        error?.response?.data?.message ||
          "An error occurred while updating task",
        "error",
      );
    } finally {
      setIsSubmittingSectionTwo(false);
    }
  };

  const canDecideTask =
    normalizedTaskStatus === "pending" && (isServicesUser || isSuperAdminUser);
  const pickupProofSections = getCategorizedPickupProofs();
  const dropoffProofSections = getCategorizedDropoffProofs();

  return (
    <Stack
      gap="sm"
      p={{ base: "xs", sm: "sm", md: "md" }}
      style={{
        height: "100vh",
        overflow: "hidden",
        boxSizing: "border-box",
        background: "#f4f6f8",
      }}
    >
      {/* Scrollable content area */}
      <Box
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
        }}
      >
        {/* Image Modal */}
        <Modal
          opened={opened}
          onClose={() => setOpened(false)}
          centered
          size="auto"
          zIndex={400}
          withCloseButton={false}
          overlayProps={{ backgroundOpacity: 0.7, blur: 3 }}
        >
          {activeImage && (
            <Image
              src={activeImage}
              alt="Enlarged"
              radius="md"
              fit="contain"
              width="100%"
              style={{
                maxHeight: "60vh",
                objectFit: "contain",
                cursor: "zoom-out",
              }}
              onClick={() => setOpened(false)}
            />
          )}
        </Modal>

        <Modal
          opened={statusEditModalOpened}
          onClose={() => {
            if (isUpdatingTaskStatus) return;
            setStatusEditModalOpened(false);
          }}
          title="Edit Import Status"
          centered
          size="md"
          closeOnClickOutside={!isUpdatingTaskStatus}
          closeOnEscape={!isUpdatingTaskStatus}
        >
          <Stack gap="sm">
            <Text size="sm" c="dimmed">
              Change the import request status between On Hold and Ready To
              Pickup.
            </Text>
            <Select
              label="Status"
              value={selectedImportStatus}
              onChange={(value) =>
                setSelectedImportStatus(
                  value === "ready_to_pickup" ? "ready_to_pickup" : "on_hold",
                )
              }
              data={[
                { value: "on_hold", label: "On Hold" },
                { value: "ready_to_pickup", label: "Ready To Pickup" },
              ]}
              disabled={isUpdatingTaskStatus}
            />
            {selectedImportStatus === "ready_to_pickup" && (
              <Checkbox
                mt="xs"
                label="I confirm all necessary documents have been uploaded and verified."
                checked={confirmImportDocuments}
                onChange={(event) =>
                  setConfirmImportDocuments(event.currentTarget.checked)
                }
                disabled={isUpdatingTaskStatus}
              />
            )}
            <Group justify="flex-end" mt="xs">
              <Button
                variant="default"
                onClick={() => {
                  setStatusEditModalOpened(false);
                  setConfirmImportDocuments(false);
                }}
                disabled={isUpdatingTaskStatus}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveImportStatus}
                loading={isUpdatingTaskStatus}
                disabled={
                  selectedImportStatus === "ready_to_pickup" &&
                  !confirmImportDocuments
                }
              >
                Save
              </Button>
            </Group>
          </Stack>
        </Modal>

        {showPreGateSection && (
          <Card
            shadow="sm"
            radius="lg"
            p="md"
            withBorder
            mt="md"
            bg="rgba(224, 242, 254, 0.45)"
          >
            <Stack gap="sm">
              <Group justify="space-between" align="start">
                <div>
                  <Text fw={700} size="md">
                    PRE-GATE Documents
                  </Text>
                  <Text size="sm" c="dimmed">
                    Upload documents here after truck assignment.
                  </Text>
                </div>
                <Badge color="blue" variant="light">
                  Operations only
                </Badge>
              </Group>

              <Group align="end" grow>
                <FileInput
                  label="Document"
                  placeholder="Select PDF, JPG, or PNG"
                  accept=".pdf,.jpg,.jpeg,.png"
                  value={preGateDocumentFile}
                  onChange={setPreGateDocumentFile}
                  clearable
                  disabled={isUploadingPreGateDocument}
                />
                <Button
                  onClick={handlePreGateDocumentUpload}
                  loading={isUploadingPreGateDocument}
                  disabled={!preGateDocumentFile || isUploadingPreGateDocument}
                >
                  Upload & Submit
                </Button>
              </Group>

              {hasPreGateDocuments ?
                <Stack gap={8}>
                  <Text size="sm" fw={600}>
                    Uploaded Documents
                  </Text>
                  {preGateDocuments.map((documentUrl, index) => {
                    const resolvedUrl =
                      documentUrl.startsWith("http") ? documentUrl : (
                        `${BASE_URL}${documentUrl}`
                      );
                    return (
                      <Group
                        key={`${documentUrl}-${index}`}
                        justify="space-between"
                        wrap="nowrap"
                        style={{
                          padding: "10px 12px",
                          border: "1px solid #dee2e6",
                          borderRadius: 8,
                          background: "#fff",
                        }}
                      >
                        <Text size="sm" truncate>
                          {documentUrl.split("/").pop() ||
                            `Document ${index + 1}`}
                        </Text>
                        <Button
                          size="xs"
                          variant="light"
                          component="a"
                          href={resolvedUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          View
                        </Button>
                      </Group>
                    );
                  })}
                </Stack>
              : <Alert color="yellow" variant="light">
                  No PRE-GATE documents uploaded yet.
                </Alert>
              }
            </Stack>
          </Card>
        )}

        {/* Assign Driver Modal */}
        <Modal
          opened={assignDriverOpened}
          onClose={() => {
            setAssignDriverOpened(false);
            setSelectedDriverId(null);
            setDriverSearchQuery("");
          }}
          title="Assign Driver"
          size="md"
          centered
        >
          <Stack gap="md">
            {/* Search Input */}
            <TextInput
              placeholder="Search drivers by name, email, or phone..."
              icon={<IconUser size={16} />}
              value={driverSearchQuery}
              onChange={(e) => setDriverSearchQuery(e.currentTarget.value)}
              clearable
            />

            {/* Drivers List */}
            {drivers.length === 0 ?
              <Text c="dimmed" ta="center" py="md">
                No available drivers found
              </Text>
            : <ScrollArea h={350} style={{ flex: 1 }}>
                <Stack gap="xs">
                  {drivers
                    .filter((driver) => {
                      const query = driverSearchQuery.toLowerCase();
                      return (
                        driver.name.toLowerCase().includes(query) ||
                        (driver.email &&
                          driver.email.toLowerCase().includes(query)) ||
                        (driver.mobile_number &&
                          driver.mobile_number.includes(query))
                      );
                    })
                    .map((driver) => (
                      <Card
                        key={driver.id}
                        p="md"
                        style={{
                          cursor: "pointer",
                          backgroundColor:
                            selectedDriverId === driver.id.toString() ?
                              "#e7f5ff"
                            : "transparent",
                          border:
                            selectedDriverId === driver.id.toString() ?
                              "2px solid #1971c2"
                            : "1px solid #dee2e6",
                          transition: "all 0.2s ease",
                        }}
                        onClick={() =>
                          setSelectedDriverId(driver.id.toString())
                        }
                      >
                        <Group>
                          <Avatar
                            src={resolveDriverPictureUrl(driver.picture)}
                            size="lg"
                            radius="xl"
                          />
                          <div style={{ flex: 1 }}>
                            <Text fw={600} size="sm">
                              {driver.name}
                            </Text>
                            <Text size="xs" c="dimmed">
                              {driver.email || driver.mobile_number || "N/A"}
                            </Text>
                            <Text size="xs" c="dimmed" mt={4}>
                              License: {driver.license_number} (
                              {driver.license_type})
                            </Text>
                          </div>
                          <Group gap="xs">
                            {driver.assigned_container_count > 0 && (
                              <Badge color="gray" variant="light" size="sm">
                                {driver.assigned_container_count}{" "}
                                {driver.assigned_container_count === 1 ?
                                  "task"
                                : "tasks"}{" "}
                                assigned
                              </Badge>
                            )}
                            {selectedDriverId === driver.id.toString() && (
                              <Badge color="blue" variant="filled">
                                Selected
                              </Badge>
                            )}
                          </Group>
                        </Group>
                      </Card>
                    ))}
                </Stack>
              </ScrollArea>
            }

            {/* Action Buttons */}
            <Group justify="flex-end" mt="md">
              <Button
                variant="subtle"
                onClick={() => {
                  setAssignDriverOpened(false);
                  setSelectedDriverId(null);
                  setDriverSearchQuery("");
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleAssignDriver} disabled={!selectedDriverId}>
                Assign Driver
              </Button>
            </Group>
          </Stack>
        </Modal>

        {/* Assign Vehicle Modal */}
        <Modal
          opened={assignVehicleOpened}
          onClose={() => {
            setAssignVehicleOpened(false);
            setSelectedVehicleId(null);
            setVehicleSearchQuery("");
          }}
          title="Assign Vehicle"
          size="md"
          centered
        >
          <Stack gap="md">
            <TextInput
              placeholder="Search vehicles by reg no, make, model, type, or year..."
              icon={<IconTruck size={16} />}
              value={vehicleSearchQuery}
              onChange={(e) => setVehicleSearchQuery(e.currentTarget.value)}
              clearable
            />

            {vehicles.length === 0 ?
              <Text c="dimmed" ta="center" py="md">
                No available vehicles found
              </Text>
            : <ScrollArea h={350} style={{ flex: 1 }}>
                <Stack gap="xs">
                  {vehicles
                    .filter((vehicle) => {
                      const query = vehicleSearchQuery.toLowerCase().trim();
                      if (!query) return true;
                      return (
                        vehicle.reg_no?.toLowerCase().includes(query) ||
                        vehicle.make?.toLowerCase().includes(query) ||
                        vehicle.model?.toLowerCase().includes(query) ||
                        vehicle.type?.toLowerCase().includes(query) ||
                        vehicle.status?.toLowerCase().includes(query) ||
                        vehicle.year?.toString().includes(query)
                      );
                    })
                    .map((vehicle) => (
                      <Card
                        key={vehicle.id}
                        p="md"
                        style={{
                          cursor: "pointer",
                          backgroundColor:
                            selectedVehicleId === vehicle.id.toString() ?
                              "#e7f5ff"
                            : "transparent",
                          border:
                            selectedVehicleId === vehicle.id.toString() ?
                              "2px solid #1971c2"
                            : "1px solid #dee2e6",
                          transition: "all 0.2s ease",
                        }}
                        onClick={() =>
                          setSelectedVehicleId(vehicle.id.toString())
                        }
                      >
                        <Group>
                          <BsTruck size={28} />
                          <div style={{ flex: 1 }}>
                            <Text fw={600} size="sm">
                              {vehicle.reg_no || "N/A"}
                            </Text>
                            <Text size="xs" c="dimmed">
                              {(vehicle.make || "N/A") +
                                " " +
                                (vehicle.model || "")}
                            </Text>
                            <Text size="xs" c="dimmed" mt={4}>
                              Type: {vehicle.type || vehicle.status || "N/A"} |
                              Year: {vehicle.year || "N/A"}
                            </Text>
                            {Number(vehicle.assigned_task_count || 0) > 0 && (
                              <Badge
                                mt={6}
                                size="sm"
                                variant="light"
                                color="orange"
                              >
                                {vehicle.assigned_task_count}{" "}
                                {vehicle.assigned_task_count === 1 ?
                                  "task"
                                : "tasks"}{" "}
                                assigned
                              </Badge>
                            )}
                          </div>
                          {selectedVehicleId === vehicle.id.toString() && (
                            <Badge color="blue" variant="filled">
                              Selected
                            </Badge>
                          )}
                        </Group>
                      </Card>
                    ))}
                </Stack>
              </ScrollArea>
            }

            <Group justify="flex-end" mt="md">
              <Button
                variant="subtle"
                onClick={() => {
                  setAssignVehicleOpened(false);
                  setSelectedVehicleId(null);
                  setVehicleSearchQuery("");
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleAssignVehicle}
                disabled={!selectedVehicleId}
              >
                Assign Vehicle
              </Button>
            </Group>
          </Stack>
        </Modal>

        <Modal
          opened={rejectModalOpened}
          onClose={() => {
            if (isUpdatingTaskStatus) return;
            setRejectModalOpened(false);
          }}
          title="Reject Task"
          centered
          size="md"
          closeOnClickOutside={!isUpdatingTaskStatus}
          closeOnEscape={!isUpdatingTaskStatus}
        >
          <Stack gap="sm">
            <Text size="sm" c="dimmed">
              Please provide a remark before rejecting this service request.
            </Text>
            <Textarea
              label="Rejection remark"
              placeholder="Enter rejection remark"
              minRows={3}
              value={rejectionRemark}
              onChange={(event) =>
                setRejectionRemark(event.currentTarget.value)
              }
            />
            <Group justify="flex-end" mt="xs">
              <Button
                variant="default"
                onClick={() => setRejectModalOpened(false)}
                disabled={isUpdatingTaskStatus}
              >
                Cancel
              </Button>
              <Button
                color="red"
                onClick={handleRejectTask}
                loading={isUpdatingTaskStatus}
                disabled={!rejectionRemark.trim()}
              >
                Submit Reject
              </Button>
            </Group>
          </Stack>
        </Modal>

        <Card
          radius="md"
          p="lg"
          withBorder
          mt="md"
          bg="#ffffff"
          style={{
            flex: 1,
            minHeight: 0,
            border: "1px solid #e6e8eb",
            boxShadow: "0 1px 2px rgba(16,24,40,0.04), 0 1px 3px rgba(16,24,40,0.06)",
          }}
        >
          <Stack gap="md">
            <Group justify="space-between" align="center">
              <Stack gap={2}>
                <Text
                  size="xs"
                  fw={700}
                  style={{
                    color: "#00853a",
                    textTransform: "uppercase",
                    letterSpacing: 0.6,
                  }}
                >
                  Section 2
                </Text>
                <Text fw={700} size="md" style={{ color: "#0f1d2a" }}>
                  Assignments & Task Numbers
                </Text>
              </Stack>
              <Badge variant="light" color="gray" radius="sm">
                Resources
              </Badge>
            </Group>
            <Divider />

            <Group grow>
              <TextInput
                label="ROT Number"
                placeholder="Enter ROT number"
                value={draftRotNumber}
                onChange={(event) =>
                  setDraftRotNumber(event.currentTarget.value.toUpperCase())
                }
              />
              <TextInput
                label="Job Number"
                placeholder="Enter job number"
                value={draftJobNumber}
                onChange={(event) =>
                  setDraftJobNumber(event.currentTarget.value.toUpperCase())
                }
              />
            </Group>

            <SimpleGrid
              cols={4}
              spacing="md"
              breakpoints={[
                { maxWidth: "xl", cols: 3 },
                { maxWidth: "lg", cols: 2 },
                { maxWidth: "md", cols: 1 },
              ]}
              style={{ flex: 1, minHeight: 0 }}
            >
              {/* Driver Info */}
              <Card
                radius="md"
                p="md"
                withBorder
                bg="#ffffff"
                style={{
                  flex: 1,
                  minHeight: 0,
                  border: "1px solid #e6e8eb",
                  transition: "transform .15s ease, box-shadow .15s ease",
                }}
              >
                <Group justify="space-between" mb={10}>
                  <Badge
                    variant="light"
                    color="green"
                    radius="sm"
                    leftSection={<IconUser size={11} style={{ display: "block" }} />}
                    style={{ textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 700 }}
                  >
                    Driver
                  </Badge>
                  <Text size="xs" c="dimmed">#{displayAssignedDriver?.id ?? "—"}</Text>
                </Group>
                <Group
                  align="flex-start"
                  mb="xs"
                  style={{ justifyContent: "space-between", width: "100%" }}
                >
                  <Avatar
                    size={56}
                    radius="xl"
                    src={resolveDriverPictureUrl(
                      displayAssignedDriver?.picture,
                    )}
                  />
                  <div style={{ marginLeft: "auto" }}>
                    {canAssignResources && (
                      <Button
                        size="xs"
                        variant="light"
                        leftSection={<IconUser size={14} />}
                        onClick={() => {
                          setSelectedDriverId(
                            draftAssignedDriverId?.toString() || null,
                          );
                          setAssignDriverOpened(true);
                        }}
                      >
                        {displayAssignedDriver ?
                          "Change Driver"
                        : "Assign Driver"}
                      </Button>
                    )}
                  </div>
                </Group>
                <div style={{ marginTop: "10px" }}>
                  {renderRow("Name:", displayAssignedDriver?.name)}
                  {renderRow(
                    "DOB:",
                    displayAssignedDriver?.dob ?
                      formatDOB(displayAssignedDriver.dob)
                    : null,
                  )}
                  {renderRow("IC:", displayAssignedDriver?.ic_number)}
                  {renderRow(
                    "Driving license no:",
                    displayAssignedDriver?.license_number,
                  )}
                  {renderRow(
                    "License type:",
                    displayAssignedDriver?.license_type,
                  )}
                  {renderRow(
                    "License expiry date:",
                    displayAssignedDriver?.license_expiry ?
                      formatDOB(displayAssignedDriver.license_expiry)
                    : null,
                  )}
                  {renderRow(
                    "Availability:",
                    displayAssignedDriver?.available_status !== false ?
                      "Available"
                    : "Unavailable",
                  )}
                  {driverAssignmentHint && (
                    <Text size="xs" c="dimmed" mt={8} fw={600}>
                      {driverAssignmentHint}
                    </Text>
                  )}
                </div>
              </Card>

              {/* Truck Info */}
              <Card
                radius="md"
                p="md"
                withBorder
                bg="#ffffff"
                style={{
                  flex: 1,
                  minHeight: 0,
                  border: "1px solid #e6e8eb",
                }}
              >
                <Group justify="space-between" mb={10}>
                  <Badge
                    variant="light"
                    color="blue"
                    radius="sm"
                    leftSection={<IconTruck size={11} style={{ display: "block" }} />}
                    style={{ textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 700 }}
                  >
                    Vehicle
                  </Badge>
                  <Text size="xs" c="dimmed">{displayAssignedVehicle?.reg_no || "—"}</Text>
                </Group>
                <Group
                  align="flex-start"
                  mb="xs"
                  style={{ justifyContent: "space-between", width: "100%" }}
                >
                  {normalizeImageUrl((displayAssignedVehicle as any)?.picture) ?
                    <Image
                      src={
                        normalizeImageUrl(
                          (displayAssignedVehicle as any)?.picture,
                        )!
                      }
                      alt="Truck"
                      width={56}
                      height={56}
                      fit="cover"
                      radius="md"
                    />
                  : <BsTruck size={48} />}
                  {canAssignResources && (
                    <Button
                      size="xs"
                      variant="light"
                      leftSection={<IconTruck size={14} />}
                      onClick={() => {
                        setSelectedVehicleId(
                          draftAssignedVehicleId?.toString() || null,
                        );
                        setAssignVehicleOpened(true);
                      }}
                    >
                      {displayAssignedVehicle ?
                        "Change Vehicle"
                      : "Assign Vehicle"}
                    </Button>
                  )}
                </Group>
                <div style={{ marginTop: "10px" }}>
                  {renderRow("Reg. number:", displayAssignedVehicle?.reg_no)}
                  {renderRow(
                    "Model:",
                    (
                      displayAssignedVehicle?.make &&
                        displayAssignedVehicle?.model
                    ) ?
                      `${displayAssignedVehicle.make} ${displayAssignedVehicle.model}`
                    : displayAssignedVehicle?.model,
                  )}
                  {renderRow("Year:", displayAssignedVehicle?.year)}
                  {renderRow(
                    "Type:",
                    displayAssignedVehicle?.vehicle_type ||
                      displayAssignedVehicle?.type,
                  )}
                  {renderRow(
                    "Road Tax expiry date:",
                    displayAssignedVehicle?.road_tax_expiry ?
                      formatDOB(displayAssignedVehicle.road_tax_expiry)
                    : null,
                  )}
                </div>
              </Card>

              {/* Trailer Info */}
              <Card
                radius="md"
                p="md"
                withBorder
                bg="#ffffff"
                style={{
                  flex: 1,
                  minHeight: 0,
                  border: "1px solid #e6e8eb",
                }}
              >
                <Group justify="space-between" mb={10}>
                  <Badge
                    variant="light"
                    color="grape"
                    radius="sm"
                    style={{ textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 700 }}
                  >
                    Trailer
                  </Badge>
                  <Text size="xs" c="dimmed">{displayAssignedTrailer?.registration_number || "—"}</Text>
                </Group>
                <Group justify="flex-start" align="flex-start">
                  {(
                    normalizeImageUrl(
                      (displayAssignedTrailer as any)?.image_url,
                    )
                  ) ?
                    <Image
                      src={
                        normalizeImageUrl(
                          (displayAssignedTrailer as any)?.image_url,
                        )!
                      }
                      alt="Trailer"
                      width={56}
                      height={56}
                      fit="cover"
                      radius="md"
                    />
                  : <BiPackage size={48} />}
                </Group>
                <div style={{ marginTop: "10px" }}>
                  {renderRow(
                    "Trailer no:",
                    displayAssignedTrailer?.registration_number,
                  )}
                  {renderRow("Model:", displayAssignedTrailer?.model)}
                  {renderRow("Type:", displayAssignedTrailer?.trailer_type)}
                  {renderRow("Status:", displayAssignedTrailer?.status)}
                </div>
              </Card>

              {/* Container Info */}
              <Card
                radius="md"
                p="md"
                withBorder
                bg="#ffffff"
                style={{
                  flex: 1,
                  minHeight: 0,
                  border: "1px solid #e6e8eb",
                }}
              >
                <Group justify="space-between" mb={10}>
                  <Badge
                    variant="light"
                    color="orange"
                    radius="sm"
                    style={{ textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 700 }}
                  >
                    Container
                  </Badge>
                  <Text size="xs" c="dimmed">{task.container_number || "—"}</Text>
                </Group>
                <Group justify="flex-start" align="flex-start">
                  <Image
                    src="https://faisalimtiaz.com/truckimages/container.png"
                    alt="Container"
                    width={48}
                    height={48}
                    fit="contain"
                    style={{ cursor: "zoom-in" }}
                  />
                </Group>
                <div style={{ marginTop: "10px" }}>
                  {renderRow("Container number:", task.container_number)}
                  {renderRow(
                    "Size:",
                    task.container_size ? `${task.container_size} feet` : null,
                  )}
                  {renderRow("Year:", task.container_year)}
                  {renderRow("Type:", task.container_type)}
                  {renderRow("Ro:", task.ro_document ? "Active" : "N/A")}
                </div>
              </Card>
            </SimpleGrid>

            {canAssignResources && (
              <Group justify="flex-end">
                <Button
                  onClick={handleSubmitSectionTwo}
                  loading={isSubmittingSectionTwo}
                  disabled={
                    !draftRotNumber.trim() ||
                    !draftJobNumber.trim() ||
                    !draftAssignedDriverId ||
                    !draftAssignedVehicleId
                  }
                >
                  Submit
                </Button>
              </Group>
            )}
          </Stack>
        </Card>

        {/* Stepper & Route Info */}
        <Card
          radius="md"
          p="lg"
          withBorder
          mt="md"
          bg="#ffffff"
          style={{
            flex: 1,
            minHeight: 0,
            border: "1px solid #e6e8eb",
            boxShadow: "0 1px 2px rgba(16,24,40,0.04), 0 1px 3px rgba(16,24,40,0.06)",
          }}
        >
          <Group justify="space-between" mb="sm" wrap="wrap">
            <Group gap="md" wrap="wrap">
              <Group gap="xs">
                <Text fw={600} size="sm">
                  ROT#:
                </Text>
                <Badge size="md" variant="light" color="indigo">
                  {task.rot_number || "N/A"}
                </Badge>
              </Group>
              <Group gap="xs">
                <Text fw={600} size="sm">
                  JOB#:
                </Text>
                <Badge size="md" variant="light" color="cyan">
                  {task.job_number || "N/A"}
                </Badge>
              </Group>
              <Group gap="xs">
                <Text fw={600} size="sm">
                  Task Status:
                </Text>
                <Badge
                  size="md"
                  variant="light"
                  color={getStatusBadgeColor(task.task_status)}
                >
                  {task.task_status || "N/A"}
                </Badge>
              </Group>
              <Group gap="xs">
                <Text fw={600} size="sm">
                  Service Request Type:
                </Text>
                <Badge size="md" variant="light" color="grape">
                  {task.service_request_type || "N/A"}
                </Badge>
              </Group>
              <Group gap="xs">
                <Text fw={600} size="sm">
                  Task Type:
                </Text>
                <Badge size="md" variant="light" color="teal">
                  {(task.service_request_type || "N/A") + ` (${taskTypeLabel})`}
                </Badge>
              </Group>
            </Group>

            <Group gap="xs">
              {isEditableImportStatus && (
                <Button variant="light" onClick={openStatusEditModal}>
                  Edit
                </Button>
              )}
              {canDecideTask && (
                <>
                  <Button
                    color="green"
                    variant="filled"
                    onClick={handleAcceptTask}
                    loading={isUpdatingTaskStatus}
                  >
                    Accept
                  </Button>
                  <Button
                    color="red"
                    variant="outline"
                    onClick={() => setRejectModalOpened(true)}
                    disabled={isUpdatingTaskStatus}
                  >
                    Reject
                  </Button>
                </>
              )}
            </Group>
          </Group>

          {task.rejection_reason && (
            <Text size="sm" c="red" mb="sm">
              Rejection Remark: {task.rejection_reason}
            </Text>
          )}

          <Box
            style={{
              padding: "16px 12px 8px",
              background: "linear-gradient(180deg,#fafbfc 0%,#ffffff 100%)",
              border: "1px solid #eceef1",
              borderRadius: 10,
              marginTop: 4,
            }}
          >
            <Stepper
              active={active}
              color={timelineColor}
              size="sm"
              iconSize={28}
              completedIcon={<IconClipboardCheck size={14} />}
              styles={{
                stepLabel: { fontWeight: 600, fontSize: 13, color: "#0f1d2a" },
                separator: { marginLeft: 8, marginRight: 8 },
              }}
            >
              <Stepper.Step label="Pickup" description="Container collected" completed={active > 0} />
              <Stepper.Step label="Transit" description="On the move" completed={active > 1} />
              <Stepper.Step label="Drop-off" description="Delivered" completed={active > 2} />
            </Stepper>
          </Box>

          <SimpleGrid
            cols={3}
            spacing="md"
            mt="md"
            breakpoints={[{ maxWidth: "md", cols: 1 }]}
          >
            {/* Pickup */}
            <Card
              radius="md"
              p="md"
              withBorder
              style={{
                background: "#ffffff",
                border: "1px solid #e6e8eb",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: 3,
                  height: "100%",
                  background: "#00c853",
                }}
              />
              <Group justify="space-between" mb={8}>
                <Badge
                  variant="light"
                  color="green"
                  radius="sm"
                  style={{ textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 700 }}
                >
                  Pickup
                </Badge>
              </Group>
              <Stack gap={6}>
                <Group gap={6} align="flex-start">
                  <IconBuilding
                    size={16}
                    style={{ marginTop: 2, minWidth: "16px" }}
                  />
                  <Text
                    size="sm"
                    style={{
                      fontWeight: 600,
                      color: "#555",
                      minWidth: "100px",
                    }}
                  >
                    Company:
                  </Text>
                  <Text size="sm" style={{ fontWeight: 700, color: "#000" }}>
                    {task.pickupCompanyPort?.name ||
                      task.customer?.company ||
                      "N/A"}
                  </Text>
                </Group>
                <Group gap={6} align="flex-start">
                  <IconMapPin
                    size={16}
                    style={{ marginTop: 2, minWidth: "16px" }}
                  />
                  <Text
                    size="sm"
                    style={{
                      fontWeight: 600,
                      color: "#555",
                      minWidth: "100px",
                    }}
                  >
                    Address:
                  </Text>
                  <Text
                    size="sm"
                    style={{
                      fontWeight: 700,
                      color: "#000",
                      flex: 1,
                      minWidth: 0,
                      wordBreak: "break-word",
                    }}
                  >
                    {task.pickupCompanyPort?.address ||
                      task.pickup_location_address ||
                      "N/A"}
                  </Text>
                </Group>
                <Group gap={6} align="flex-start">
                  <IconPhone
                    size={16}
                    style={{ marginTop: 2, minWidth: "16px" }}
                  />
                  <Text
                    size="sm"
                    style={{
                      fontWeight: 600,
                      color: "#555",
                      minWidth: "100px",
                    }}
                  >
                    Phone:
                  </Text>
                  <Text size="sm" style={{ fontWeight: 700, color: "#000" }}>
                    {task.pickupCompanyPort?.contact_phone ||
                      task.customer?.phone ||
                      "N/A"}
                  </Text>
                </Group>
                <Group gap={6} align="flex-start">
                  <IconUser
                    size={16}
                    style={{ marginTop: 2, minWidth: "16px" }}
                  />
                  <Text
                    size="sm"
                    style={{
                      fontWeight: 600,
                      color: "#555",
                      minWidth: "100px",
                    }}
                  >
                    Driver:
                  </Text>
                  <Text size="sm" style={{ fontWeight: 700, color: "#000" }}>
                    {displayAssignedDriver?.name || "N/A"}
                  </Text>
                </Group>
                <Group gap={6} align="flex-start">
                  <IconClock
                    size={16}
                    style={{ marginTop: 2, minWidth: "16px" }}
                  />
                  <Text
                    size="sm"
                    style={{
                      fontWeight: 600,
                      color: "#555",
                      minWidth: "100px",
                    }}
                  >
                    Scheduled:
                  </Text>
                  <Text size="sm" style={{ fontWeight: 700, color: "#000" }}>
                    {formatDate(task.pickup_suggested_datetime)}
                  </Text>
                </Group>
                <Group gap={6} align="flex-start">
                  <IconClipboardCheck
                    size={16}
                    style={{ marginTop: 2, minWidth: "16px" }}
                  />
                  <Text
                    size="sm"
                    style={{
                      fontWeight: 600,
                      color: "#555",
                      minWidth: "100px",
                    }}
                  >
                    Status:
                  </Text>
                  <Badge
                    size="md"
                    variant="light"
                    style={{
                      fontWeight: 700,
                      backgroundColor: `${getPickupStatus().color}20`,
                      color: getPickupStatus().color,
                      border: `1px solid ${getPickupStatus().color}40`,
                    }}
                  >
                    {getPickupStatus().text}
                  </Badge>
                </Group>
                <Divider my="xs" />
                <Group gap="xs" mb="xs">
                  <IconCamera size={16} />
                  <Text fw={600} size="sm">
                    Pickup Proof Images
                  </Text>
                </Group>
                <Stack gap="sm">
                  {pickupProofSections.map((proofItem, index) => (
                    <Stack key={`pickup-proof-${index}`} gap={6}>
                      <Text size="xs" fw={600} c="dimmed">
                        {proofItem.label}
                      </Text>
                      {proofItem.imageUrl ?
                        <Image
                          src={proofItem.imageUrl}
                          width={140}
                          height={95}
                          radius="sm"
                          fit="cover"
                          onClick={() => {
                            setActiveImage(proofItem.imageUrl);
                            setOpened(true);
                          }}
                          style={{ cursor: "zoom-in" }}
                        />
                      : <Text size="sm" c="dimmed">
                          Not uploaded.
                        </Text>
                      }
                      {proofItem.sealCode ?
                        <Text size="xs" fw={600} c="blue">
                          Seal Code: {proofItem.sealCode}
                        </Text>
                      : null}
                    </Stack>
                  ))}
                </Stack>
              </Stack>
            </Card>

            {/* Transit */}
            <Card
              radius="md"
              p="md"
              withBorder
              style={{
                background: "#ffffff",
                border: "1px solid #e6e8eb",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: 3,
                  height: "100%",
                  background: "#448AFF",
                }}
              />
              <Group justify="space-between" mb={8}>
                <Badge
                  variant="light"
                  color="blue"
                  radius="sm"
                  style={{ textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 700 }}
                >
                  Transit
                </Badge>
              </Group>
              <Stack gap={4}>
                <Group gap={6}>
                  <IconTruck size={16} />
                  <Text size="sm" fw={600} c="dimmed">
                    Transit Time
                  </Text>
                </Group>
                {task.pickup_suggested_datetime &&
                  task.dropoff_suggested_datetime && (
                    <Text
                      size="sm"
                      style={{
                        color: "green",
                        fontWeight: 600,
                        marginTop: 4,
                      }}
                    >
                      Total Time:{" "}
                      {timeLeft.d > 0 ?
                        `${timeLeft.d} day${timeLeft.d > 1 ? "s" : ""}, `
                      : ""}
                      {timeLeft.h} hrs {timeLeft.m} minutes
                    </Text>
                  )}
                {(!task.pickup_suggested_datetime ||
                  !task.dropoff_suggested_datetime) && (
                  <Text size="sm" c="dimmed">
                    N/A
                  </Text>
                )}
              </Stack>
            </Card>

            {/* Drop-off */}
            <Card
              radius="md"
              p="md"
              withBorder
              style={{
                background: "#ffffff",
                border: "1px solid #e6e8eb",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: 3,
                  height: "100%",
                  background: "#ff6d00",
                }}
              />
              <Group justify="space-between" mb={8}>
                <Badge
                  variant="light"
                  color="orange"
                  radius="sm"
                  style={{ textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 700 }}
                >
                  Drop-off
                </Badge>
              </Group>
              <Stack gap={6}>
                <Group gap={6} align="flex-start">
                  <IconBuilding
                    size={16}
                    style={{ marginTop: 2, minWidth: "16px" }}
                  />
                  <Text
                    size="sm"
                    style={{
                      fontWeight: 600,
                      color: "#555",
                      minWidth: "100px",
                    }}
                  >
                    Company:
                  </Text>
                  <Text size="sm" style={{ fontWeight: 700, color: "#000" }}>
                    {task.dropoffCompanyPort?.name ||
                      task.customer?.company ||
                      "N/A"}
                  </Text>
                </Group>
                <Group gap={6} align="flex-start">
                  <IconMapPin
                    size={16}
                    style={{ marginTop: 2, minWidth: "16px" }}
                  />
                  <Text
                    size="sm"
                    style={{
                      fontWeight: 600,
                      color: "#555",
                      minWidth: "100px",
                    }}
                  >
                    Address:
                  </Text>
                  <Text size="sm" style={{ fontWeight: 700, color: "#000" }}>
                    {task.dropoffCompanyPort?.address ||
                      task.dropoff_location_address ||
                      "N/A"}
                  </Text>
                </Group>
                <Group gap={6} align="flex-start">
                  <IconPhone
                    size={16}
                    style={{ marginTop: 2, minWidth: "16px" }}
                  />
                  <Text
                    size="sm"
                    style={{
                      fontWeight: 600,
                      color: "#555",
                      minWidth: "100px",
                    }}
                  >
                    Phone:
                  </Text>
                  <Text size="sm" style={{ fontWeight: 700, color: "#000" }}>
                    {task.dropoffCompanyPort?.contact_phone ||
                      task.customer?.phone ||
                      "N/A"}
                  </Text>
                </Group>
                <Group gap={6} align="flex-start">
                  <IconUser
                    size={16}
                    style={{ marginTop: 2, minWidth: "16px" }}
                  />
                  <Text
                    size="sm"
                    style={{
                      fontWeight: 600,
                      color: "#555",
                      minWidth: "100px",
                    }}
                  >
                    Driver:
                  </Text>
                  <Text size="sm" style={{ fontWeight: 700, color: "#000" }}>
                    {displayAssignedDriver?.name || "N/A"}
                  </Text>
                </Group>
                <Group gap={6} align="flex-start">
                  <IconClock
                    size={16}
                    style={{ marginTop: 2, minWidth: "16px" }}
                  />
                  <Text
                    size="sm"
                    style={{
                      fontWeight: 600,
                      color: "#555",
                      minWidth: "100px",
                    }}
                  >
                    Scheduled:
                  </Text>
                  <Text size="sm" style={{ fontWeight: 700, color: "#000" }}>
                    {formatDate(task.dropoff_suggested_datetime)}
                  </Text>
                </Group>
                <Group gap={6} align="flex-start">
                  <IconClipboardCheck
                    size={16}
                    style={{ marginTop: 2, minWidth: "16px" }}
                  />
                  <Text
                    size="sm"
                    style={{
                      fontWeight: 600,
                      color: "#555",
                      minWidth: "100px",
                    }}
                  >
                    Status:
                  </Text>
                  <Badge
                    size="md"
                    variant="light"
                    style={{
                      fontWeight: 700,
                      backgroundColor: `${getDropoffStatus().color}20`,
                      color: getDropoffStatus().color,
                      border: `1px solid ${getDropoffStatus().color}40`,
                    }}
                  >
                    {getDropoffStatus().text}
                  </Badge>
                </Group>
                <Group gap={4} wrap="wrap">
                  {task.ro_document && (
                    <div
                      onClick={() => {
                        const docUrl =
                          task.ro_document!.startsWith("http") ?
                            task.ro_document!
                          : `${BASE_URL}${task.ro_document}`;
                        window.open(docUrl, "_blank", "noopener,noreferrer");
                      }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        backgroundColor: "#dfdede",
                        padding: "16px",
                        borderRadius: "5px",
                      }}
                    >
                      <TbPdf size={20} />
                    </div>
                  )}
                </Group>
                <Divider my="xs" />
                <Group gap="xs" mb="xs">
                  <IconCamera size={16} />
                  <Text fw={600} size="sm">
                    Dropoff Proof Images
                  </Text>
                </Group>
                <Stack gap="sm">
                  {dropoffProofSections.map((proofItem, index) => (
                    <Stack key={`dropoff-proof-${index}`} gap={6}>
                      <Text size="xs" fw={600} c="dimmed">
                        {proofItem.label}
                      </Text>
                      {proofItem.imageUrl ?
                        <Image
                          src={proofItem.imageUrl}
                          width={140}
                          height={95}
                          radius="sm"
                          fit="cover"
                          onClick={() => {
                            setActiveImage(proofItem.imageUrl);
                            setOpened(true);
                          }}
                          style={{ cursor: "zoom-in" }}
                        />
                      : <Text size="sm" c="dimmed">
                          Not uploaded.
                        </Text>
                      }
                      {proofItem.sealCode ?
                        <Text size="xs" fw={600} c="blue">
                          Seal Code: {proofItem.sealCode}
                        </Text>
                      : null}
                    </Stack>
                  ))}
                </Stack>
              </Stack>
            </Card>
          </SimpleGrid>
        </Card>
      </Box>
    </Stack>
  );
};

export default JobInfo;
