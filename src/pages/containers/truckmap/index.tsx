import React from "react";
import { useStyles } from "./styles";
import { GOOGLE_API_KEY, GOOGLE_MAP_LIBRARIES } from "@api";
import {
  GoogleMap,
  StandaloneSearchBox,
  TrafficLayer,
  useJsApiLoader,
} from "@react-google-maps/api";
import { _SelectedVehicleInfoCard, _VehicleMarker } from "../components";
import { IconCheck, IconTrafficLights } from "@tabler/icons-react";
import { notifications } from "@mantine/notifications";
import { notify } from "@utility";
import { useParams } from "react-router-dom";
import { selectVehiclesWithDevices, useAppSelector } from "@store";
import { defaultLocation } from "@constants";
import {
  ActionIcon,
  Avatar,
  Button,
  FileButton,
  Flex,
  Group,
  Modal,
  Stack,
  TextInput,
  Text,
  rem,
  Divider,
  Select,
} from "@mantine/core";

interface OwnProps { }

// const locations = [
//   { lat: 3.157, lng: 101.7116 },
//   { lat: 3.2379, lng: 101.684 },
//   { lat: 3.1443, lng: 101.6976 },
//   { lat: 3.1431, lng: 101.6885 },
//   { lat: 3.1472, lng: 101.7086 },
//   { lat: 3.1486, lng: 101.6941 },
//   { lat: 3.1557, lng: 101.7122 },
//   { lat: 3.1453, lng: 101.6969 },
//   { lat: 3.1489, lng: 101.6943 },
//   { lat: 3.1236, lng: 101.6847 },
//   { lat: 3.1387, lng: 101.6921 },
//   { lat: 3.1451, lng: 101.7072 },
//   { lat: 3.1578, lng: 101.7122 },
//   { lat: 3.1374, lng: 101.6865 },
//   { lat: 3.1417, lng: 101.691 }, //
// ];

const TruckMap: React.FC<OwnProps> = (props) => {

  // const locations = [
  //   { lat: 3.157, lng: 101.7116 },
  //   { lat: 3.2379, lng: 101.684 },
  //   { lat: 3.1443, lng: 101.6976 },
  //   { lat: 3.1431, lng: 101.6885 },
  //   { lat: 3.1472, lng: 101.7086 },
  //   { lat: 3.1486, lng: 101.6941 },
  //   { lat: 3.1557, lng: 101.7122 },
  //   { lat: 3.1453, lng: 101.6969 },
  //   { lat: 3.1489, lng: 101.6943 },
  //   { lat: 3.1236, lng: 101.6847 },
  //   { lat: 3.1387, lng: 101.6921 },
  //   { lat: 3.1451, lng: 101.7072 },
  //   { lat: 3.1578, lng: 101.7122 },
  //   { lat: 3.1374, lng: 101.6865 },
  //   { lat: 3.1417, lng: 101.691 },
  // ];

  


  // Dummy icons to cycle through (must exist in mapMarkers)
  // const icons = ["red-container", "green-container", "truck"];

  // const vehicles = locations.map((loc, index) => ({
  //   id: index + 1,
  //   reg_no: `VEH-${1000 + index}`, // e.g. VEH-1001, VEH-1002...
  //   icon: icons[index % icons.length], // rotate between icons
  //   device: {
  //     latitude: loc.lat.toString(),
  //     longitude: loc.lng.toString(),
  //   },
  // }));

  const vehicles = props.vehicles;

  console.log('all vehicles', vehicles);

  const { theme, classes } = useStyles();
  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: GOOGLE_API_KEY,
    libraries: GOOGLE_MAP_LIBRARIES,
  });
  const [center, setCenter] = React.useState({
    lat: vehicles[0]?.device?.latitude,
    lng: vehicles[0]?.device?.longitude,
  }); //{    lat: 37.78825,    lng: -122.4324}
  const { vehicleId } = useParams();
  // const { data: vehicles } = useAppSelector(selectVehiclesWithDevices);
  const [isTrafficEnabled, setIsTrafficEnabled] = React.useState(false);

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

  // const fetchVehicles = React.useCallback(
  //   (_withLoader: boolean = true) => {
  //     notifications.show({
  //       id: "load-vehicles",
  //       loading: true,
  //       title: "Fetching Vehicles",
  //       message: "Fetching list of records",
  //       autoClose: false,
  //       withCloseButton: false,
  //     });
  //     getVehicleList(token)
  //       .then((res) => {
  //         if (res.success) {
  //           const data = res.data.rows;
  //           setVehicles(data);
  //         }
  //       })
  //       .catch((_err) => {
  //         console.log(_err);
  //         notify("Vehicles", "An error occurred", "error");
  //       })
  //       .finally(() => {
  //         setIsFetching(false);
  //         notifications.update({
  //           id: "load-vehicles",
  //           color: "teal",
  //           title: "Fetching Vehicles",
  //           message: "Vehicles loaded",
  //           icon: <IconCheck size="1rem" />,
  //           autoClose: 2000,
  //         });
  //       });
  //   },
  //   [token]
  // );

  React.useEffect(() => {
    if (!vehicles.length || !vehicleId) {
      return;
    }
    const id = parseInt(vehicleId);
    if (isNaN(id)) {
      notify("Vehicles", "Invalid vehicle id", "error");
      return;
    }
    const index = vehicles.findIndex((vehicle) => vehicle.id === id);
    if (index < 0) {
      return;
    }
    const device = vehicles[index].device;
    if (device === undefined || device.latitude === null || device.longitude === null) {
      mapRef?.current?.panTo({
        lat: defaultLocation.latitude,
        lng: defaultLocation.longitude,
      });
      return;
    }
    mapRef?.current?.panTo({
      lat: parseFloat(device.latitude),
      lng: parseFloat(device.longitude),
    });
  }, [vehicleId, vehicles]);

  return (
    <React.Fragment>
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
          {isTrafficEnabled && (
            <TrafficLayer
              options={{
                autoRefresh: true,
              }}
              onLoad={() => {
                notifications.update({
                  id: "load-traffic",
                  color: "teal",
                  title: "Traffic Layer",
                  message: "Traffic layer loaded",
                  icon: <IconCheck size="1rem" />,
                  autoClose: 2000,
                });
              }}
            />
          )}
          {/* <ActionIcon
            onClick={() => {
              setIsTrafficEnabled((prev) => {
                if (!prev) {
                  notifications.show({
                    id: "load-traffic",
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
          </ActionIcon> */}
          {vehicles.map((vehicle) => {
            console.log('each vehicle', vehicle);
            const device = vehicle.device;
            if (!device) return;
            if (device?.latitude === null || device?.longitude === null) {
              return null;
            }
            const location = {
              lat: parseFloat(device?.latitude),
              lng: parseFloat(device?.longitude),
            };
            console.log('v info', vehicle.type, vehicle.id);
            return (
              <_VehicleMarker
                vehicle={vehicle}
                location={location}
                key={vehicle.id}
                withInfoDrawer={true}
              />
            );
          })}
          {/* <StandaloneSearchBox onLoad={onSearchBoxLoad} onPlacesChanged={onPlacesChanged}>
            <input type="text" placeholder="Search" className={classes.input} />
          </StandaloneSearchBox> */}
        </GoogleMap>
      ) : (
        <div>Loading...</div>
      )}
    </React.Fragment>
  );
};

export default TruckMap;
