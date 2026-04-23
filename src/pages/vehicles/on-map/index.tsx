import React from "react";
import { useStyles } from "./styles";
import { GOOGLE_API_KEY, GOOGLE_MAP_LIBRARIES } from "@api";
import {
  GoogleMap,
  StandaloneSearchBox,
  TrafficLayer,
  useJsApiLoader,
} from "@react-google-maps/api";
import { useParams } from "react-router-dom";
import { _VehicleMarker } from "../components";
import { ActionIcon } from "@mantine/core";
import { IconCheck, IconTrafficLights } from "@tabler/icons-react";
import { notifications } from "@mantine/notifications";
import { selectVehiclesWithDevices, useAppSelector } from "@store";
import { defaultLocation } from "@constants";

interface OwnProps {}

const ViewOnMap: React.FC<OwnProps> = () => {
  const { theme, classes } = useStyles();
  const { data: vehicles } = useAppSelector(selectVehiclesWithDevices);
  const { data: devices } = useAppSelector((state) => state.devices);
  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: GOOGLE_API_KEY,
    libraries: GOOGLE_MAP_LIBRARIES,
  });
  const [center, setCenter] = React.useState({
    lat: defaultLocation.latitude,
    lng: defaultLocation.longitude,
  });
  const { vehicleId } = useParams();
  const [isTrafficEnabled, setIsTrafficEnabled] = React.useState(false);
  // const [vehicle, setVehicle] = React.useState<IVehicleWithDevice | undefined>(undefined);
  const [vehicle, setVehicle] = React.useState({
      id: 167,
      reg_no: "VEH-1001",
      type: "truck",
      status: "pickup",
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
    });
  const [location, setLocation] = React.useState<{ lat: number; lng: number }>();

  const mapRef = React.useRef<google.maps.Map>();
  const searchBoxRef = React.useRef<google.maps.places.SearchBox>();

  const onMapLoad = React.useCallback((map: google.maps.Map) => {
    mapRef.current = map;
  }, []);

  const onSearchBoxLoad = React.useCallback((ref: google.maps.places.SearchBox) => {
    searchBoxRef.current = ref;
  }, []);

  const onPlacesChanged = () => {
    const places = searchBoxRef?.current?.getPlaces();
    if (places?.length === 0 || places === undefined) return;
    const nextCenter = places[0].geometry?.location;
    if (nextCenter === undefined) return;
    setCenter({ lat: nextCenter.lat(), lng: nextCenter.lng() });
  };

  React.useEffect(() => {
    notifications.show({
      id: `load-vehicle-${vehicleId}`,
      loading: true,
      title: "Vehicle Data",
      message: "Loading vehicle data...",
      autoClose: false,
      withCloseButton: false,
    });
    if (!vehicleId) return;
    const item = vehicles.find((vehicle) => vehicle.id.toString() === vehicleId);
    setVehicle(item);
    notifications.update({
      id: `load-vehicle-${vehicleId}`,
      color: theme.primaryColor,
      title: "Vehicle Data",
      message: "Vehicle data loaded",
      icon: <IconCheck size="1rem" />,
      autoClose: 2000,
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vehicleId, vehicles]);

  React.useEffect(() => {
    if (!vehicle) return;
    const index = devices.rows.findIndex((value) => value.id === vehicle.device_id);
    if (index === -1) {
      return;
    }
    const device = devices.rows[index];
    if (device.latitude === null || device.longitude === null) {
      return;
    }
    const loc = {
      lat: parseFloat(device.latitude),
      lng: parseFloat(device.longitude),
    };
    setLocation(loc);
    mapRef?.current?.panTo(loc);
    console.log(vehicle.reg_no, vehicle.id);
  }, [vehicle, devices]);

  return (
    <React.Fragment>
      {/* temporary comment out map */}
      {/* {isLoaded ? (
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
          {isTrafficEnabled && (
            <TrafficLayer
              options={{
                autoRefresh: true,
              }}
              onLoad={() => {
                notifications.update({
                  id: "load-data",
                  color: theme.primaryColor,
                  title: "Traffic Layer",
                  message: "Traffic layer loaded",
                  icon: <IconCheck size="1rem" />,
                  autoClose: 2000,
                });
              }}
            />
          )}
          <ActionIcon
            onClick={() => {
              setIsTrafficEnabled((prev) => {
                if (!prev) {
                  notifications.show({
                    id: "load-data",
                    loading: true,
                    title: "Traffic Layer",
                    message: "Loading traffic layer...",
                    autoClose: false,
                    withCloseButton: false,
                  });
                }
                return !prev;
              });
            }}
            className={classes.trafficButtonStyle}
          >
            <IconTrafficLights color={isTrafficEnabled ? "red" : "black"} size={34} />
          </ActionIcon>
          <_VehicleMarker vehicle={vehicle} location={location} />
          <StandaloneSearchBox onLoad={onSearchBoxLoad} onPlacesChanged={onPlacesChanged}>
            <input type="text" placeholder="Search" className={classes.input} />
          </StandaloneSearchBox>
        </GoogleMap>
      ) : (
        <div>Loading...</div>
      )} */}
    </React.Fragment>
  );
};

export default ViewOnMap;
