import React, { useEffect, useRef, useState } from "react";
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
  Image,
  TextInput,
  Text,
  rem,
  Divider,
  Select,
  Grid,
  Radio,
  UnstyledButton,
} from "@mantine/core";
import { FormikHelpers, useFormik } from "formik";
import { colors } from "@theme";
import { addPoi, getPoiList, reverseGeocode } from "@services";
import { useAuthContext } from "@contexts";
import { useDisclosure } from "@mantine/hooks";
import * as yup from "yup";
import { images, oldIconColors, oldIconNames } from "@markers";
import { BiLabel, BiPin, BiStreetView } from "react-icons/bi";
import { _PoiMarker } from "../../pois/components/_PoiMarker";

interface OwnProps {
  vehicles?: any[];
  containers?: any[];
  showhide?: string | null;
  setShowhide?: React.Dispatch<React.SetStateAction<string | null>>;
  zoomto?: unknown;
  pois?: IPOI[];
  showhidelabel?: boolean;
  setShowhidelabel?: React.Dispatch<React.SetStateAction<boolean>>;
}
interface IForm {
  name: string;
  iconName: string;
  color: string;
  colorName: string;
  latitude: number;
  longitude: number;
  poiType: string;
  address: string;
}
const schema: yup.ObjectSchema<IForm> = yup.object().shape({
  name: yup.string().required("Name is required"),
  iconName: yup.string().required("Icon is required"),
  color: yup.string().required("Color is required"),
  colorName: yup.string().required("Color is required"),
  latitude: yup.number().required("Latitude is required"),
  longitude: yup.number().required("Longitude is required"),
  poiType: yup.string().required("POI Type is required"),
  address: yup.string().required("Address is required"),
});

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

  // console.log('all vehicles', vehicles);
  const [isLoading, setIsLoading] = React.useState(false);
  const [addPoiOpened, { close: addPoiClose, open: addPoiOpen }] =
    useDisclosure();
  const [isFetching, setIsFetching] = React.useState(false);
  const [pois, setPois] = React.useState<IPOI[]>([]);
  const [fetchAddress, setFetchAddress] = React.useState(false);

  const [selectedpoisicon, setSelectedposiicon] = React.useState(0);

  const {
    state: { token },
  } = useAuthContext();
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
  const [isStreetViewEnabled, setIsStreetViewEnabled] = useState(false);
  const panoramaRef = useRef<any>(null);

  const [zoom, setZoom] = useState(15);
  const mapRef = React.useRef<google.maps.Map>();
  const searchBoxRef = React.useRef<google.maps.places.SearchBox>();

  const onMapLoad = React.useCallback((map: google.maps.Map) => {
    mapRef.current = map;
  }, []);

  useEffect(() => {
    zoomToMarker(props.zoomto?.lat, props.zoomto?.lng);
  }, [props.zoomto]);

  const zoomToMarker = (lat: number, lng: number, zoomLevel: number = 17) => {
    if (mapRef.current) {
      mapRef.current.panTo({ lat, lng }); // move map center
      mapRef.current.setZoom(zoomLevel); // adjust zoom level

      // Move map to marker first
      // map.panTo({ lat, lng });
      // map.setZoom(zoomLevel);

      // Then shift map upward a bit (negative Y moves it up)
      const visibleHalfHeight = mapRef.current.getDiv().offsetHeight / 4;
      mapRef.current.panBy(0, visibleHalfHeight);
      // Explanation:
      // - Full map is hidden halfway, so only top half is visible.
      // - To center the marker in that visible half, we move up by 1/4 map height.
      //   (half of the hidden area).

      // mapRef.current.panBy(0, -mapRef.current.getDiv().offsetHeight / 4);
    }
  };

  const onSearchBoxLoad = React.useCallback(
    (ref: google.maps.places.SearchBox) => {
      searchBoxRef.current = ref;
    },
    [],
  );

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
    const index = vehicles.findIndex((vehicle: any) => vehicle.id === id);
    if (index < 0) {
      return;
    }
    const device = vehicles[index].device;
    if (
      device === undefined ||
      device.latitude === null ||
      device.longitude === null
    ) {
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

  const handleZoomIn = () => {
    const newZoom = zoom + 1;
    setZoom(newZoom);
    mapRef.current?.setZoom(newZoom);
  };

  const handleZoomOut = () => {
    const newZoom = zoom - 1;
    setZoom(newZoom);
    mapRef.current?.setZoom(newZoom);
  };

  const fetchPois = React.useCallback(() => {
    setIsFetching(true);
    getPoiList(token)
      .then((res) => {
        if (res.success) {
          setPois((_prev) => res.data.rows);
        }
      })
      .catch((_err) => {
        notify("Poi", "An Error occurred", "error");
      })
      .finally(() => {
        setIsFetching(false);
      });
  }, [token]);

  // const toggleStreetView = () => {
  //   if (!mapRef.current || !panoramaRef.current) return;

  //   setIsStreetViewEnabled((prev) => {
  //     const newState = !prev;

  //     if (newState) {
  //       notifications.show({
  //         id: "load-streetview",
  //         loading: true,
  //         title: "Street View",
  //         message: "Loading Street View...",
  //         autoClose: 2000,
  //         withCloseButton: true,
  //       });
  //       panoramaRef.current.setPosition(mapRef.current.getCenter());
  //       panoramaRef.current.setVisible(true);
  //     } else {
  //       panoramaRef.current.setVisible(false);
  //     }

  //     return newState;
  //   });
  // };

  const addMarker = (values: IForm, helpers: FormikHelpers<IForm>) => {
    setIsLoading(true);
    // console.log("inside addMarker");
    addPoi(token, {
      address: values.address,
      marker_shape: values.iconName,
      color: values.colorName,
      latitude: values.latitude.toString(),
      longitude: values.longitude.toString(),
      poi_name: values.name,
      poi_type: parseInt(values.poiType, 10),
      company_name: "company_name",
      company_id: "company_id",
      person: "person",
      phone_no: "0123456",
      mobile_no: "0123456",
      email: "person@example.com",
      // zone_id: 3,
    })
      .then((res) => {
        // console.log(res);
        notify("Poi", res?.message || "", res.success ? "success" : "error");
        if (res.success) {
          helpers.resetForm();
          addPoiClose();
        }
      })
      .catch((_err) => {
        notify("Poi", "An error occurred", "error");
      })
      .finally(() => {
        setIsLoading(false);
        fetchPois();
      });
  };

  const form = useFormik<IForm>({
    initialValues: {
      color: colors.primary,
      iconName: "building",
      name: "",
      colorName: "black",
      latitude: 0,
      longitude: 0,
      poiType: "1",
      address: "",
    },
    onSubmit: (values, helpers) => {
      // console.log(values);
      // console.log("before addMarker");
      addMarker(values, helpers);
    },
    validationSchema: schema,
  });

  const handleDblClickMap = (e: google.maps.MapMouseEvent) => {
    // console.log('dblcliekd');
    const lat = e.latLng?.lat();
    const lng = e.latLng?.lng();
    if (!lat || !lng) {
      notify("Lat Lng", "Invalid latitude & longitude", "error");
      return;
    }
    form.setValues((prev) => ({
      ...prev,
      latitude: lat,
      longitude: lng,
    }));
    addPoiOpen();
    setFetchAddress(true);
  };

  React.useEffect(() => {
    if (!fetchAddress) {
      return;
    }
    reverseGeocode({ lat: form.values.latitude, lng: form.values.longitude })
      .then((res) => {
        console.log("returned response =>", res);
        setFetchAddress(false);
        if (res.length > 0) {
          form.setValues((prev) => ({
            ...prev,
            address: res[0].address,
          }));
        } else {
          notify("Address", "No address found", "error");
        }
      })
      .catch((_err) => {
        notify("Poi", "An Error occurred", "error");
      })
      .finally(() => {
        setFetchAddress(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchAddress]);

  const handleCloseModal = () => {
    addPoiClose();
  };

  return (
    <React.Fragment>
      {isLoaded ?
        <Grid>
          <Grid.Col sm={12} md={12}>
            {/* <div id="street-view" style={{ height: "88vh", width: "100%", position: "absolute", zIndex: isStreetViewEnabled ? 1 : 0 }} /> */}
            <GoogleMap
              center={center}
              onLoad={onMapLoad}
              mapContainerStyle={{
                width: "100%",
                height: "88vh",
                borderRadius: theme.radius.md,
              }}
              zoom={12}
              onDblClick={handleDblClickMap}
              options={{
                gestureHandling: "greedy",
                disableDefaultUI: true, // hides default zoom controls
                zoomControl: false, // disables built-in zoom buttons
                disableDoubleClickZoom: true,
              }}
            >
              {/* <ActionIcon
                onClick={toggleStreetView}
                size={44}
                radius="xl"
                style={{ position: "absolute", top: 20, right: 20, zIndex: 2 }}
              >
                <BiStreetView color={isStreetViewEnabled ? "blue" : "black"} size={34} />
              </ActionIcon> */}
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
              <ActionIcon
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
                <IconTrafficLights
                  color={isTrafficEnabled ? "red" : "black"}
                  size={34}
                />
              </ActionIcon>
              <ActionIcon
                onClick={() => {
                  props.setShowhide(!props.showhide);
                }}
                className={classes.trafficButtonStyle1}
              >
                <BiPin size={34} color={props.showhide ? "red" : "black"} />
              </ActionIcon>
              {vehicles.map((vehicle: any) => {
                // console.log('each vehicle', vehicle);
                const device = vehicle.device;
                if (!device) return;
                if (device?.latitude === null || device?.longitude === null) {
                  return null;
                }
                const location = {
                  lat: parseFloat(device?.latitude),
                  lng: parseFloat(device?.longitude),
                };
                // console.log('v info', vehicle.type, vehicle.id);
                return (
                  <_VehicleMarker
                    vehicle={vehicle}
                    location={location}
                    key={vehicle.id}
                    withInfoDrawer={true}
                    showhide={props.showhide}
                    showhidelabel={props.showhidelabel}
                  />
                );
              })}
              {props.showhide &&
                props.pois.map((poi) => {
                  return <_PoiMarker key={poi.id} poi={poi} />;
                })}

              {(() => {
                if (!props.containers || props.containers.length === 0) {
                  console.log(
                    "⚠️ No containers to render. Containers array:",
                    props.containers,
                  );
                  return null;
                }

                return props.containers.map((vehicle: any) => {
                  console.log("📍 Rendering container marker:", {
                    id: vehicle.id,
                    taskId: vehicle.taskId,
                    containerNumber: vehicle.container_number,
                    type: vehicle.type,
                    fullVehicle: vehicle,
                  });
                  const device = vehicle.device;
                  if (!device) {
                    console.log("⚠️ Container missing device:", vehicle);
                    return null;
                  }
                  if (device?.latitude === null || device?.longitude === null) {
                    console.log("⚠️ Container missing coordinates:", vehicle);
                    return null;
                  }
                  const location = {
                    lat: parseFloat(device?.latitude),
                    lng: parseFloat(device?.longitude),
                  };

                  if (!vehicle.taskId) {
                    console.error("❌ Container missing taskId:", vehicle);
                  }

                  return (
                    <_VehicleMarker
                      vehicle={vehicle}
                      location={location}
                      key={vehicle.id}
                      withInfoDrawer={true}
                      pois={props.showhide}
                      showhidelabel={props.showhidelabel}
                      taskId={vehicle.taskId} // Pass taskId to marker
                    />
                  );
                });
              })()}
              {/* Custom Zoom Buttons */}
              <div
                style={{
                  position: "absolute",
                  right: 16,
                  top: 10,
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                  background: "rgba(255,255,255,0.9)",
                  borderRadius: 8,
                  boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
                  padding: 4,
                }}
              >
                <button
                  onClick={handleZoomIn}
                  style={{
                    border: "none",
                    background: theme.colors.primary,
                    color: "#333",
                    fontSize: 18,
                    width: 36,
                    height: 36,
                    borderRadius: 6,
                    cursor: "pointer",
                  }}
                >
                  +
                </button>
                <button
                  onClick={handleZoomOut}
                  style={{
                    border: "none",
                    background: theme.colors.primary,
                    color: "#333",
                    fontSize: 18,
                    width: 36,
                    height: 36,
                    borderRadius: 6,
                    cursor: "pointer",
                  }}
                >
                  −
                </button>
                <button
                  onClick={() => {
                    props.setShowhidelabel(!props.showhidelabel);
                  }}
                  style={{
                    background: theme.colors.primary,
                    color: "#fff",
                    fontSize: 18,
                    width: 36,
                    height: 36,
                    borderRadius: 6,
                    cursor: "pointer",
                    border: "none",
                  }}
                >
                  <BiLabel color={props.showhidelabel ? "red" : "black"} />
                </button>
              </div>
              {/* <StandaloneSearchBox onLoad={onSearchBoxLoad} onPlacesChanged={onPlacesChanged}>
            <input type="text" placeholder="Search" className={classes.input} />
          </StandaloneSearchBox> */}
            </GoogleMap>

            <Modal
              radius={"md"}
              opened={addPoiOpened}
              onClose={handleCloseModal}
              centered
              withCloseButton={false}
            >
              <Stack spacing={rem(6)}>
                {/* <Radio.Group
                  value={form.values.poiType}
                  onChange={(value) => {
                    form.setValues((prev) => ({ ...prev, poiType: value }));
                  }}
                  defaultValue={"1"}
                >
                  <div>
                    <Radio value={"1"} label="Private" />
                    <Radio value={"2"} label="Business" />
                  </div>
                </Radio.Group> */}
                <TextInput
                  required
                  radius="md"
                  withAsterisk={false}
                  label="Name"
                  name="name"
                  id="name"
                  value={form.values.name}
                  placeholder="Name"
                  onChange={form.handleChange}
                  onBlur={form.handleBlur}
                  error={
                    form.touched.name && form.errors.name ?
                      `${form.errors.name}`
                    : null
                  }
                />
                <TextInput
                  required
                  radius="md"
                  withAsterisk={false}
                  label="Latitude"
                  name="latitude"
                  id="latitude"
                  value={form.values.latitude}
                  placeholder="Latitude"
                  onChange={form.handleChange}
                  onBlur={form.handleBlur}
                  error={
                    form.touched.latitude && form.errors.latitude ?
                      `${form.errors.latitude}`
                    : null
                  }
                />
                <TextInput
                  required
                  radius="md"
                  withAsterisk={false}
                  label="Longitude"
                  name="longitude"
                  id="longitude"
                  value={form.values.longitude}
                  placeholder="Longitude"
                  onChange={form.handleChange}
                  onBlur={form.handleBlur}
                  error={
                    form.touched.longitude && form.errors.longitude ?
                      `${form.errors.longitude}`
                    : null
                  }
                />
                <TextInput
                  required
                  radius="md"
                  withAsterisk={false}
                  label="Address"
                  name="address"
                  id="address"
                  value={form.values.address}
                  placeholder="Address"
                  onChange={form.handleChange}
                  onBlur={form.handleBlur}
                  error={
                    form.touched.address && form.errors.address ?
                      `${form.errors.address}`
                    : null
                  }
                />
                {/* <Flex direction={"row"} gap={"xs"} wrap={"wrap"}>
                      {Object.entries(iconColors).map((value, index) => {
                        const checked = value[1] === form.values.color;
                        return (
                          <UnstyledButton
                            key={index}
                            onClick={() =>
                              form.setValues((prev) => ({
                                ...prev,
                                color: value[1],
                                colorName: value[0],
                              }))
                            }
                            style={{
                              width: 32,
                              height: 32,
                              borderRadius: theme.spacing.xs,
                              display: "flex",
                              justifyContent: "center",
                              alignItems: "center",
                              backgroundColor: value[1],
                              opacity: 0.7,
                            }}
                          >
                            {checked && (
                              <IconCheck
                                name="check"
                                size={22}
                                stroke={1.3}
                                color={colors.white}
                                style={{ opacity: 0.7 }}
                              />
                            )}
                          </UnstyledButton>
                        );
                      })}
                    </Flex>
        
                    <Flex direction={"row"} gap={"xs"} wrap={"wrap"}>
                      {Object.entries(iconNames).map((value, index) => {
                        console.log(value);
                        return (
                          <UnstyledButton
                            key={index}
                            onClick={() =>
                              form.setValues((prev) => ({
                                ...prev,
                                iconName: value[1],
                              }))
                            }
                          >
                            <Image
                              src={images[`${value[1]}-${form.values.colorName}`]}
                              style={{
                                width: 32,
                                height: 32,
                              }}
                            />
                          </UnstyledButton>
                        );
                      })}
                    </Flex> */}

                <Flex direction={"row"} gap={"xs"} wrap={"wrap"}>
                  {Object.entries(oldIconColors).map((value, index) => {
                    const checked = value[1] === form.values.color;
                    return (
                      <UnstyledButton
                        key={index}
                        onClick={() => {
                          form.setValues((prev) => ({
                            ...prev,
                            color: value[1],
                            colorName: value[0],
                          }));
                        }}
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: theme.spacing.xs,
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                          backgroundColor: value[1],
                          opacity: 1,
                        }}
                      >
                        {checked && (
                          <IconCheck
                            name="check"
                            size={22}
                            stroke={1.3}
                            color={colors.white}
                            style={{ opacity: 0.7 }}
                          />
                        )}
                      </UnstyledButton>
                    );
                  })}
                </Flex>

                <Flex direction={"row"} gap={"xs"} wrap={"wrap"}>
                  {Object.entries(oldIconNames).map((value, index) => {
                    // console.log(value);
                    return (
                      <UnstyledButton
                        key={index}
                        onClick={() => {
                          console.log(value, index);
                          setSelectedposiicon(index);
                          form.setValues((prev) => ({
                            ...prev,
                            iconName: value[1],
                          }));
                        }}
                      >
                        <Image
                          src={images[`${value[1]}-${form.values.colorName}`]}
                          style={{
                            width: selectedpoisicon == index ? 44 : 24,
                            height: selectedpoisicon == index ? 44 : 24,
                          }}
                        />
                      </UnstyledButton>
                    );
                  })}
                </Flex>
                <Group position="right">
                  <Button
                    radius={"md"}
                    variant="outline"
                    type="button"
                    onClick={() => {
                      form.resetForm();
                      addPoiClose();
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    radius={"md"}
                    variant="filled"
                    type="button"
                    onClick={() => form.handleSubmit()}
                    loading={isLoading}
                  >
                    Ok
                  </Button>
                </Group>
              </Stack>
            </Modal>
          </Grid.Col>
        </Grid>
      : <div>Loading...</div>}
    </React.Fragment>
  );
};

export default TruckMap;
