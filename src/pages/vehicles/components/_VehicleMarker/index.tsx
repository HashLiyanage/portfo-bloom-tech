import React from "react";
import { useStyles } from "./styles";
import {
  InfoWindow,
  Marker,
  MarkerF,
  OverlayView,
} from "@react-google-maps/api";
import { mapMarkers } from "@map-markers";
import { Badge, Drawer, Group, Text, Loader, Center } from "@mantine/core";
import { _SelectedVehicleInfoCard } from "..";
import { useDisclosure } from "@mantine/hooks";
// import JobInfo from "src/pages/dashboard/components/JobInfo";
import JobInfo from "../../../dashboard/components/JobInfo";
import { getTaskById } from "@services";
import { urls } from "@api";
import { useAuthContext } from "@contexts";
import { notify } from "@utility";
import type { ITask } from "../../../../services/tasks/types";

interface OwnProps {
  vehicle: IVehicleWithDevice | any | undefined; // Use any to support task-based containers
  location: { lat: number; lng: number } | undefined;
  withInfoDrawer?: boolean;
  taskId?: number | string | null;
  showhide?: string | null;
  showhidelabel?: boolean;
}

const _VehicleMarker: React.FC<OwnProps> = ({
  vehicle,
  location,
  withInfoDrawer = false,
  showhide,
  showhidelabel,
  taskId,
}) => {
  useStyles();
  // console.log(location);
  const [selected, setSelected] = React.useState<IVehicle | null>(null);
  const [opened, { open, close }] = useDisclosure(false);
  const [task, setTask] = React.useState<ITask | null>(null);
  const [isLoadingTask, setIsLoadingTask] = React.useState(false);
  const {
    state: { token },
  } = useAuthContext();

  const { classes } = useStyles();

  // Debug: Log props when component renders
  React.useEffect(() => {
    console.log("_VehicleMarker rendered:", {
      taskId,
      vehicleId: vehicle?.id,
      containerNumber: vehicle?.container_number,
      hasToken: !!token,
    });
  }, [taskId, vehicle, token]);

  // Fetch task data when drawer opens
  React.useEffect(() => {
    console.log("=== Drawer Effect ===", {
      opened,
      taskId,
      hasToken: !!token,
      taskIdType: typeof taskId,
      taskIdValue: taskId,
    });

    // Check if we should fetch: drawer is open, taskId exists, and token exists
    const hasValidTaskId =
      taskId !== null && taskId !== undefined && String(taskId).trim() !== "";
    const shouldFetch = opened && hasValidTaskId && token;

    console.log("Should fetch?", shouldFetch, {
      opened,
      hasValidTaskId,
      hasToken: !!token,
    });

    if (shouldFetch) {
      console.log("✅ FETCHING TASK - ID:", taskId);
      setIsLoadingTask(true);
      setTask(null); // Reset task to fetch fresh data

      const url = urls.tasks.getById(taskId);
      console.log("🌐 API URL:", url);

      getTaskById(token, taskId)
        .then((res) => {
          console.log("✅ Task response received:", res);
          if (res.success && res.data) {
            console.log("✅ Task data:", res.data);
            setTask(res.data);
          } else {
            console.error("❌ Task fetch failed - no data");
            notify("Task", "Failed to load task details", "error");
          }
        })
        .catch((_err) => {
          console.error("❌ Task fetch error:", _err);
          console.error("Error response:", _err?.response);
          console.error("Error message:", _err?.message);
          notify(
            "Task",
            "An error occurred while loading task details",
            "error",
          );
        })
        .finally(() => {
          setIsLoadingTask(false);
        });
    } else if (!opened) {
      // Reset task when drawer closes
      setTask(null);
    } else {
      console.log("❌ NOT FETCHING - Missing:", {
        opened: !opened ? "drawer not open" : "ok",
        taskId: !hasValidTaskId ? "no taskId" : "ok",
        token: !token ? "no token" : "ok",
      });
    }
  }, [opened, taskId, token]);

  if (vehicle === undefined || location === undefined) {
    return null;
  }

  const buildMarkerLabelText = () => {
    if (vehicle?.type === "container") {
      const rot = vehicle?.rot_number || "N/A";
      const job = vehicle?.job_number || "N/A";
      const status = String(vehicle?.task_status || vehicle?.status || "N/A")
        .replace(/_/g, " ")
        .toUpperCase();
      return `ROT# ${rot}\nJOB# ${job}\nSTATUS ${status}`;
    }

    return vehicle?.reg_no || vehicle?.container_number || "";
  };

  return (
    <MarkerF
      position={{
        lat: location.lat,
        lng: location.lng,
      }}
      label={
        (
          showhidelabel // your boolean condition
        ) ?
          {
            text: buildMarkerLabelText(),
            className: classes.markerLabel,
          }
        : undefined // no label if false
      }
      // mapMarkers[`${vehicle.icon}`].icon
      // icon={{
      //   url: vehicle.type=='truck' ?
      //     vehicle.status=='pickup' ? mapMarkers['greentruck'].icon : vehicle.status=='dropoff' ? mapMarkers['redtruck'].icon
      //   :
      //   pois && vehicle.type=='pois' ?
      //     mapMarkers['pois'].icon :
      //     vehicle.status=='ready' ? mapMarkers['green-container'].icon : mapMarkers['red-container'].icon,

      icon={{
        url:
          vehicle?.type === "truck" ?
            vehicle?.status === "ready" ?
              mapMarkers["truck"].icon
            : mapMarkers["truck"].icon // default for truck
          : vehicle?.type === "pois" ? mapMarkers["pois"].icon
          : vehicle?.status === "pickup" ? mapMarkers["green-container"].icon
          : vehicle?.status === "dropoff" ? mapMarkers["red-container"].icon
          : mapMarkers["grey-container"].icon,

        rotation: 20,

        // mapMarkers[`${vehicle.icon}`]
        //   ? mapMarkers[`${vehicle.icon}`].icon
        //   : mapMarkers["marker-pin"].icon,
        scaledSize: new google.maps.Size(
          vehicle?.type == "truck" ? 25 : 40,
          vehicle?.type == "truck" ? 65 : 46,
        ),

        anchor: new google.maps.Point(26, 26),
      }}
      onClick={() => {
        console.log("🖱️ Marker clicked:", {
          taskId,
          vehicleId: vehicle?.id,
          containerNumber: vehicle?.container_number,
          vehicleType: vehicle?.type,
          vehicle: vehicle,
        });

        // Only open drawer if this is a container with taskId, or if withInfoDrawer is true
        if (!withInfoDrawer) {
          setSelected(vehicle);
        }

        // Warn if clicking on a container without taskId
        if (vehicle?.type === "container" && !taskId) {
          console.error(
            "❌ Container clicked but no taskId! This container is not from tasks.",
          );
        }

        console.log("Opening drawer...");
        open();
      }}
    >
      {/* Bubble Label */}
      {/* <OverlayView
        position={{ lat: location.lat, lng: location.lng }}
        mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
        getPixelPositionOffset={(width, height) => ({
          x: -(width / 2),
          y: -(height + 10), // push it above the marker
        })}
      >
        <div
          style={{
            background: "white",
            padding: "4px 8px",
            borderRadius: "12px",
            border: "1px solid #333",
            boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
            fontSize: "12px",
            fontWeight: "bold",
            whiteSpace: "nowrap",
            textAlign: "center",
          }}
        >
          {vehicle.reg_no} njknkjhkjh
        </div>
      </OverlayView> */}
      {withInfoDrawer && (
        <Drawer
          withinPortal
          withCloseButton
          withOverlay
          position="left"
          opened={opened}
          onClose={close}
          overlayProps={{ opacity: 0.55, blur: 3 }} // optional blur effect behind drawer
          styles={{
            content: {
              backgroundColor: "rgba(255,255,255,0.4)",
              backdropFilter: "blur(4px)",
              height: "100vh", // 👈 full viewport height
              maxHeight: "100vh", // 👈 prevent internal scroll
              overflow: "hidden", // 👈 disable vertical scrolling
              display: "flex",
              flexDirection: "column",
            },
          }}
          title={
            <Group spacing="xs">
              <Text fw={600}>JOB # {task?.job_number || "N/A"}</Text>
              <Text c="dimmed">ROT # {task?.rot_number || "N/A"}</Text>
              <Badge
                color={
                  (
                    task?.task_status === "completed" ||
                    task?.task_status === "available"
                  ) ?
                    "green"
                  : task?.task_status === "pending" ?
                    "yellow"
                  : (
                    task?.task_status === "accepted" ||
                    task?.task_status === "in_transit"
                  ) ?
                    "blue"
                  : (
                    task?.task_status === "rejected" ||
                    task?.task_status === "cancelled"
                  ) ?
                    "red"
                  : "gray"
                }
                variant="light"
                radius="sm"
              >
                {task?.task_status || "N/A"}
              </Badge>
            </Group>
          }
          size="80%"
        >
          {isLoadingTask ?
            <Center style={{ height: "100%" }}>
              <Loader size="lg" />
            </Center>
          : task ?
            <JobInfo task={task} isLoading={false} />
          : <Center style={{ height: "100%" }}>
              <Text>No task data available. TaskId: {taskId || "N/A"}</Text>
            </Center>
          }
        </Drawer>
      )}
      {selected ?
        <InfoWindow
          onCloseClick={() => {
            setSelected(null);
          }}
        >
          <div>
            <h2>{selected.reg_no}</h2>
          </div>
        </InfoWindow>
      : null}
    </MarkerF>
  );
};

export { _VehicleMarker };
