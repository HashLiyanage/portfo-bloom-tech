import React from "react";
import { useStyles } from "./styles";
import {
  GoogleMap,
  CircleF,
  useJsApiLoader,
  StandaloneSearchBox,
  DrawingManagerF,
  Circle,
} from "@react-google-maps/api";
import { GOOGLE_API_KEY, GOOGLE_MAP_LIBRARIES } from "@api";
import { createGeoFence, getGeoFenceByDeviceId, updateGeoFence } from "@services";
import { useAuthContext } from "@contexts";
import { useParams } from "react-router-dom";
import { notify } from "@utility";
import { colors } from "@theme";
import {
  ActionIcon,
  Button,
  Center,
  Grid,
  Loader,
  Modal,
  Stack,
  Text,
  TextInput,
} from "@mantine/core";
import {
  _FenceListCard,
  _SelectedVehicleInfoCard,
  _VehicleListCard,
  _VehicleMarker,
} from "../components";
import "./fences.module.css";
import { useDisclosure } from "@mantine/hooks";
import { IconCircle, IconHandGrab } from "@tabler/icons-react";
import { selectVehiclesWithDevices, useAppSelector } from "@store";

interface OwnProps {}

const Fences: React.FC<OwnProps> = () => {
  const { classes, theme } = useStyles();
  const { deviceId } = useParams();
  const {data:vehicles} = useAppSelector(selectVehiclesWithDevices)
  const {
    state: { token },
  } = useAuthContext();
  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: GOOGLE_API_KEY,
    libraries: GOOGLE_MAP_LIBRARIES,
  });
  const [center, setCenter] = React.useState({
    lat: 37.78825,
    lng: -122.4324,
  });
  const [mode, setMode] = React.useState<"edit" | "default">("default");
  const [isFetching, setIsFetching] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [drawnCircle, setDrawnCircle] = React.useState<google.maps.Circle | undefined>(undefined);
  const editableCircle = React.useRef<Circle | null>(null);
  const [drawingMode, setDrawingMode] = React.useState<google.maps.drawing.OverlayType | null>(
    null
  );
  const [circles, setCircles] = React.useState<ICircle[]>([]);
  const [fenceName, setFenceName] = React.useState("");
  const [editId, setEditId] = React.useState<number>(0);
  const [location, _setLocation] = React.useState({ lat: 3.2379, lng: 101.684 });
  const [nameOpened, { close: nameClose, open: nameOpen }] = useDisclosure();

  const mapRef = React.useRef<google.maps.Map>();
  const drawingManagerRef = React.useRef<google.maps.drawing.DrawingManager>();
  const searchBoxRef = React.useRef<google.maps.places.SearchBox>();

  const { vehicleId } = useParams();
  const [vehicle, setVehicle] = React.useState<IVehicleWithDevice | undefined>(undefined);

  const reset = () => {
    setFenceName("");
    setMode("default");
    editableCircle.current?.state?.circle?.setVisible(false);
    editableCircle.current = null;
    setEditId(0);
    drawnCircle?.setVisible(false);
    setDrawnCircle(undefined);
  };

  const addGeoFence = (id: number, lat: string, lng: string, radius: string) => {
    setIsLoading(true);
    createGeoFence(token, {
      device_id: id,
      display_name: fenceName,
      latitude: lat,
      longitude: lng,
      radius: radius,
    })
      .then((res) => {
        notify("Fence", res?.message || "", res.success ? "success" : "error");
        if (res.success) {
          reset();
          fetchGeoFences();
        } else {
          drawnCircle?.setVisible(false);
          reset();
        }
      })
      .catch((_err) => {
        console.log(_err?.message);
        notify("Fence", "An Error occurred", "error");
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const editGeoFence = (id: number, name: string, lat: string, lng: string, radius: string) => {
    setIsLoading(true);
    updateGeoFence(token, {
      id: id,
      display_name: name,
      latitude: lat,
      longitude: lng,
      radius: radius,
    })
      .then((res) => {
        notify("Fence", res?.message || "", res.success ? "success" : "error");
        if (res.success) {
          reset();
          fetchGeoFences();
        }
      })
      .catch((_err) => {
        console.log(_err?.message);
        notify("Fence", "An Error occurred", "error");
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const onPlacesChanged = () => {
    const places = searchBoxRef?.current?.getPlaces();
    if (places?.length === 0 || places === undefined) return;
    const nextCenter = places[0].geometry?.location;
    if (nextCenter === undefined) return;
    setCenter({ lat: nextCenter.lat(), lng: nextCenter.lng() });
  };

  const handleAddFence = () => {
    if (!deviceId || !drawnCircle) return;
    if (!fenceName) {
      notify("Fence", "Fence name is required", "error");
      return;
    }
    const cCenter = drawnCircle.getCenter();
    if (!cCenter) {
      notify("Circle", "Circle (fence) is not valid", "error");
      return;
    }
    addGeoFence(
      parseInt(deviceId),
      cCenter.lat().toString(),
      cCenter.lng().toString(),
      drawnCircle.getRadius().toString()
    );
    nameClose();
  };

  const handleEditFence = () => {
    if (!fenceName) {
      notify("Fence", "Fence name is required", "error");
      return;
    }
    const radius = editableCircle.current?.state?.circle?.getRadius();
    const cCenter = editableCircle.current?.state?.circle?.getCenter();
    if (!radius || !cCenter) {
      notify("Circle", "Make Changes to save or Cancel", "error");
      return;
    }
    editGeoFence(
      editId,
      fenceName,
      cCenter.lat().toString(),
      cCenter.lng().toString(),
      radius.toString()
    );
    nameClose();
  };

  const handleCloseModal = () => {
    nameClose();
    drawnCircle?.setVisible(false);
    setDrawnCircle(undefined);
  };

  const editFence = React.useCallback((fenceId: number, name: string) => {
    setMode("edit");
    setEditId(fenceId);
    setFenceName(name);
  }, []);

  const handleGoToFence = React.useCallback(
    (lat: number, lng: number) => {
      console.log("panTo", lat, lng);
      mapRef.current?.panTo({ lat: lat, lng: lng });
    },
    [mapRef]
  );

  const goToVehicleLocation = React.useCallback(() => {
    mapRef?.current?.panTo(location);
  }, [location]);

  const handleCircleComplete = (circle: google.maps.Circle) => {
    setDrawnCircle(circle);
    nameOpen();
  };

  const onMapLoad = React.useCallback(
    (map: google.maps.Map) => {
      mapRef.current = map;
      goToVehicleLocation();
    },
    [goToVehicleLocation]
  );

  const onDrawingManagerLoad = React.useCallback((manager: google.maps.drawing.DrawingManager) => {
    drawingManagerRef.current = manager;
  }, []);

  const onSearchBoxLoad = React.useCallback((ref: google.maps.places.SearchBox) => {
    searchBoxRef.current = ref;
  }, []);

  const fetchGeoFences = React.useCallback(() => {
    if (!deviceId) {
      notify("Fences", "vehicleId is required", "error");
      return;
    }
    setIsFetching(true);
    getGeoFenceByDeviceId(token, deviceId)
      .then((res) => {
        if (res.success) {
          console.log(res.data.rows);
          const circlesList: ICircle[] = res.data.rows.map((value) => ({
            id: value.id,
            center: {
              latitude: parseFloat(value.latitude),
              longitude: parseFloat(value.longitude),
            },
            name: value.display_name,
            radius: parseFloat(value.radius),
          }));
          setCircles(circlesList);
        }
      })
      .catch((_err) => {
        console.log(_err?.message);
        notify("Fences", "An error occurred", "error");
      })
      .finally(() => {
        setIsFetching(false);
      });
  }, [token, deviceId]);


  React.useEffect(() => {
    if (!vehicleId) return;
    const item = vehicles.find((vehicle)=>vehicle.id.toString()===vehicleId);
    setVehicle(item);
  }, [vehicleId,vehicles]);

  React.useEffect(() => {
    fetchGeoFences();
  }, [fetchGeoFences]);

  React.useEffect(() => {
    console.log(editableCircle.current?.state.circle?.getRadius());
  }, [editableCircle.current?.state.circle]);

  return (
    <Grid>
      <Grid.Col sm={12} md={4}>
        <_SelectedVehicleInfoCard item={vehicle} onClick={goToVehicleLocation} />
        {isFetching ? (
          <Center>
            <Loader variant="dots" />
          </Center>
        ) : (
          <>
            {circles.length === 0 ? (
              <Center>
                <Text color={colors.titleText}>No Fences</Text>
              </Center>
            ) : (
              <>
                {circles.map((circle) => {
                  return (
                    <_FenceListCard
                      circle={circle}
                      key={circle.id}
                      fetchGeoFences={fetchGeoFences}
                      editFence={editFence}
                      handleGoToFence={handleGoToFence}
                    />
                  );
                })}
              </>
            )}
          </>
        )}
      </Grid.Col>
      <Grid.Col sm={12} md={8}>
        <Modal
          radius={"md"}
          opened={nameOpened}
          onClose={handleCloseModal}
          centered
          withCloseButton={false}
        >
          <Stack>
            <TextInput
              radius="md"
              required
              withAsterisk={false}
              type="text"
              label="Name"
              placeholder="Fence-01"
              value={fenceName}
              onChange={(e) => {
                if (!e.currentTarget.value) return;
                setFenceName(e.currentTarget.value);
              }}
            />
            <Button
              radius={"md"}
              variant="filled"
              type="button"
              onClick={mode === "edit" ? handleEditFence : handleAddFence}
              loading={isLoading}
            >
              Ok
            </Button>
          </Stack>
        </Modal>
        {isLoaded ? (
          <GoogleMap
            center={center}
            onLoad={onMapLoad}
            mapContainerStyle={{
              width: "100%",
              height: "88vh",
              borderRadius: theme.radius.md,
            }}
            zoom={15}
          >
            {mode === "edit" && (
              <div className={classes.editControls}>
                <Button onClick={() => nameOpen()}>Save</Button>
                <Button onClick={() => reset()}>Cancel</Button>
              </div>
            )}

            <div className={classes.buttonsContainer}>
              <ActionIcon
                className={classes.onMapButtonStyle}
                onClick={() => {
                  drawingManagerRef?.current?.setDrawingMode(null);
                  setDrawingMode((_prev) => null);
                }}
              >
                <IconHandGrab
                  color={
                    drawingMode === null ? theme.colors[theme.primaryColor][6] : colors.iconGray
                  }
                  size={34}
                />
              </ActionIcon>
              <ActionIcon
                className={classes.onMapButtonStyle}
                onClick={() => {
                  drawingManagerRef?.current?.setDrawingMode(
                    google.maps.drawing.OverlayType.CIRCLE
                  );
                  setDrawingMode((_prev) => google.maps.drawing.OverlayType.CIRCLE);
                }}
              >
                <IconCircle
                  color={
                    drawingMode === google.maps.drawing.OverlayType.CIRCLE
                      ? theme.colors[theme.primaryColor][6]
                      : colors.iconGray
                  }
                  size={34}
                />
              </ActionIcon>
            </div>

            <DrawingManagerF
              onLoad={onDrawingManagerLoad}
              drawingMode={null}
              options={{
                drawingControl: false,
                circleOptions: {
                  strokeColor: colors.error,
                  strokeOpacity: 0.8,
                  strokeWeight: 1,
                  fillColor: colors.error,
                  fillOpacity: 0.3,
                },
                drawingControlOptions: {
                  position: google.maps.ControlPosition.TOP_LEFT,
                  drawingModes: [google.maps.drawing.OverlayType.CIRCLE],
                },
              }}
              onCircleComplete={handleCircleComplete}
            />
            <_VehicleMarker vehicle={vehicle} location={location} />
            {circles.map((circle, index) => {
              if (mode === "edit") {
                if (circle.id !== editId) {
                  return (
                    <CircleF
                      center={{
                        lat: circle.center.latitude,
                        lng: circle.center.longitude,
                      }}
                      radius={circle.radius}
                      key={circle.id}
                      options={{
                        strokeColor: colors.titleText,
                        strokeOpacity: 0.8,
                        strokeWeight: 1,
                        fillColor: colors.titleText,
                        fillOpacity: 0.3,
                      }}
                    />
                  );
                } else {
                  return (
                    <Circle
                      ref={editableCircle}
                      radius={circle.radius}
                      key={circle.id}
                      editable={true}
                      onCenterChanged={() =>
                        console.log(
                          "center changed: radius: ",
                          editableCircle?.current?.state.circle?.getRadius(),
                          editableCircle?.current?.state.circle?.getCenter()?.lat(),
                          editableCircle?.current?.state.circle?.getCenter()?.lng()
                        )
                      }
                      center={{
                        lat: circle.center.latitude,
                        lng: circle.center.longitude,
                      }}
                      options={{
                        strokeColor: colors.secondary,
                        strokeOpacity: 0.8,
                        strokeWeight: 1,
                        fillColor: colors.secondary,
                        fillOpacity: 0.3,
                      }}
                    />
                  );
                }
              } else {
                return (
                  <CircleF
                    center={{
                      lat: circle.center.latitude,
                      lng: circle.center.longitude,
                    }}
                    radius={circle.radius}
                    key={index}
                    options={{
                      strokeColor: colors.secondary,
                      strokeOpacity: 0.8,
                      strokeWeight: 1,
                      fillColor: colors.secondary,
                      fillOpacity: 0.3,
                    }}
                  />
                );
              }
            })}
            <StandaloneSearchBox onLoad={onSearchBoxLoad} onPlacesChanged={onPlacesChanged}>
              <input type="text" placeholder="Search" className={classes.input} />
            </StandaloneSearchBox>
          </GoogleMap>
        ) : (
          <div>Loading...</div>
        )}
      </Grid.Col>
    </Grid>
  );
};

export default Fences;
