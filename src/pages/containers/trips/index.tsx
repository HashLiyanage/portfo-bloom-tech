import React from "react";
import { useStyles } from "./styles";
import {
  GoogleMap,
  Polyline,
  StandaloneSearchBox,
  useJsApiLoader,
  Marker,
  TrafficLayer,
} from "@react-google-maps/api";
import { getDayTrip, getTripDetails } from "@services";
import { useParams } from "react-router-dom";
import { GOOGLE_API_KEY, GOOGLE_MAP_LIBRARIES } from "@api";
import { useAuthContext } from "@contexts";
import {
  ActionIcon,
  Card,
  Center,
  Divider,
  Flex,
  Grid,
  Loader,
  Slider,
  Text,
  Timeline,
} from "@mantine/core";
import { colors } from "@theme";
import { _SelectedVehicleInfoCard, _VehicleMarker } from "../components";
import {
  IconBattery4,
  IconBrandSpeedtest,
  IconCheck,
  IconClockHour3,
  IconEngine,
  IconEngineOff,
  IconNavigation,
  IconRepeat,
  IconRoute2,
  IconTrafficLights,
} from "@tabler/icons-react";
import { notifications } from "@mantine/notifications";
import { BsPauseFill, BsPlayFill, BsStopFill } from "react-icons/bs";
import { DateTime } from "luxon";
import { notify } from "@utility";
import { DAY_MM_DD_YYYY_HH_MM_SS_A, HH_MM_SS_A } from "@constants";
import { selectVehiclesWithDevices, useAppSelector } from "@store";

interface OwnProps {}

interface CoordinatesType {
  lat: number;
  lng: number;
}

const Trips: React.FC<OwnProps> = () => {
  const activeStrokeWidth = 8;
  // const inactiveStrokeWidth = 3;
  const { theme, classes, cx } = useStyles();
  const iconColor = theme.colors[theme.primaryColor][6];
  const {
    state: { token },
  } = useAuthContext();
  const { data: vehicles } = useAppSelector(selectVehiclesWithDevices);
  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: GOOGLE_API_KEY,
    libraries: GOOGLE_MAP_LIBRARIES,
  });
  const [trips, setTrips] = React.useState<IDayTrip[]>([]);
  const [selectedTrip, setSelectedTrip] = React.useState<IDayTrip>();
  const [center, setCenter] = React.useState({
    lat: 37.78825,
    lng: -122.4324,
  });
  const { vehicleId } = useParams();
  const [journeyId, setJourneyId] = React.useState<number>(0);
  const [vehicle, setVehicle] = React.useState<IVehicleWithDevice | undefined>(undefined);
  const [isTrafficEnabled, setIsTrafficEnabled] = React.useState(false);
  //------------------Routes-----------------------
  // const [hasCalculatedRoute, setHasCalculatedRoute] = React.useState<boolean>(false);
  const [coordsA, setCoordsA] = React.useState<ITripDetail[]>([]);
  // const [distanceA, setDistanceA] = React.useState<number>(0);
  // const [selectedRoute, setSelectedRoute] = React.useState<CoordinatesType[]>([]);
  // const [selected, setSelected] = React.useState<string>("A");
  //------------------Routes-----------------------
  //------------------Play back-----------------------
  const [coordinate, setCoordinate] = React.useState<ITripDetail>();
  const [_prevCoordinate, setPrevCoordinate] = React.useState<ITripDetail>();

  const calculateHeading = React.useCallback((cord1: CoordinatesType, cord2: CoordinatesType) => {
    if (cord2) {
      const { lat: lat1, lng: lng1 } = cord1;
      const { lat: lat2, lng: lng2 } = cord2;
      const y = Math.sin(lng2 - lng1) * Math.cos(lat2);
      const x =
        Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(lng2 - lng1);
      const θ = Math.atan2(y, x);
      const brng = ((θ * 180) / Math.PI + 360) % 360;
      return brng;
    }
    return 0;
  }, []);
  const [_heading, setHeading] = React.useState<number>(0);
  const [_loc, _setLoc] = React.useState<{
    pickupCords: CoordinatesType;
    dropLocationCords: CoordinatesType;
  }>();
  const [isFetching, _setIsFetching] = React.useState(false);
  const [playerInterval, setPlayerInterval] = React.useState<NodeJS.Timer | null>(null);
  const [isPlaying, setIsPlaying] = React.useState<boolean>();
  const [line, setLine] = React.useState<ITripDetail[]>([]);
  const [playbackValue, setPlaybackValue] = React.useState<number>(0);
  //------------------Play back-----------------------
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

  const handleSliderValueChange = (value: number) => {
    // if (value < playbackValue) {
    // }
    console.log(value);
    const coords = coordsA[value];
    const lineValues = coordsA.slice(0, value + 1);
    const lineValuesLen = lineValues.length;
    const start = lineValues.length >= 2 ? lineValues[lineValuesLen - 2] : lineValues[0];
    const newHeading = parseFloat(start.direction) || 0;
    // const newHeading = calculateHeading(start, lineValues[lineValuesLen - 1]);
    // const newHeading = calculateHeading(coordinate, coords);
    console.log(newHeading, "heading");
    //  = [...line];
    // lineValues.push(coords);
    // markerRef.current?.animateMarkerToCoordinate({ latitude, longitude }, 3000);
    setPlaybackValue(value);
    setLine(lineValues);
    setPrevCoordinate(coordinate);
    setCoordinate((_prev) => coords);
    setHeading(newHeading);
    console.log(coords);
  };

  /*   const setSelectedRouteValues = (slctRoute: string) => {
    if (slctRoute === "A") {
      console.log("A");
      setSelected("A");
      setSelectedRoute(coordsA);
    }
  }; */

  React.useEffect(() => {
    if (!coordsA.length) return;
    const cords0 = {
      lat: parseFloat(coordsA[0].latitude),
      lng: parseFloat(coordsA[0].longitude),
    };
    const cords1 = {
      lat: parseFloat(coordsA[1].latitude),
      lng: parseFloat(coordsA[1].longitude),
    };
    const cordsLast = {
      lat: parseFloat(coordsA[coordsA.length - 1].latitude),
      lng: parseFloat(coordsA[coordsA.length - 1].longitude),
    };
    mapRef?.current?.panTo(cords0);
    setCoordinate(coordsA[0]);
    setPrevCoordinate(coordsA[0]);
    setHeading(calculateHeading(cords0, cords1));
    _setLoc({
      pickupCords: cords0,
      dropLocationCords: cordsLast,
    });
    setLine([coordsA[0]]);
  }, [coordsA, calculateHeading]);

  React.useEffect(() => {
    if (!vehicleId) return;
    const item = vehicles.find((vehicle) => vehicle.id.toString() === vehicleId);
    setVehicle(item);
  }, [vehicleId, vehicles]);

  const start = () => {
    setIsPlaying(true);
    const player = setInterval(() => {
      setPlaybackValue((prev) => {
        if (prev === coordsA.length - 1) {
          if (playerInterval) {
            clearInterval(playerInterval);
          }
          setIsPlaying(false);
          return prev;
        }
        console.log(prev);
        const index = prev + 1;
        // handleSliderValueChange([index + 1]);
        console.log(index);
        const coords = coordsA[index];
        setLine((prevLine) => {
          const lineValues = [...prevLine];
          lineValues.push(coords);
          // console.log(lineValues, 'lineValues');
          return lineValues;
        });
        // markerRef.current?.animateMarkerToCoordinate({ latitude, longitude }, 3000);
        setCoordinate((prevCoords) => {
          if (!prevCoords) return prevCoords;
          setPrevCoordinate(prevCoords);
          // const prevCords = {
          //   lat: parseFloat(prevCoords.latitude),
          //   lng: parseFloat(prevCoords.longitude),
          // };
          // const cords = {
          //   lat: parseFloat(coords.latitude),
          //   lng: parseFloat(coords.longitude),
          // };
          const newHeading = parseFloat(coords.direction);
          // const newHeading = calculateHeading(prevCords, cords);
          console.log("newHeading", newHeading);
          setHeading(newHeading);
          return coords;
        });
        console.log(coords);
        return index;
      });
    }, 1000);
    setPlayerInterval(player);
  };

  const pause = () => {
    setIsPlaying(false);
    if (playerInterval) {
      clearInterval(playerInterval);
    }
    setPlayerInterval(null);
  };

  const reset = () => {
    pause();
    setLine([coordsA[0]]);
    setPlaybackValue(0);
    setCoordinate(coordsA[0]);
    setPrevCoordinate(coordsA[0]);
    const direction = parseFloat(coordsA[0].direction) || 0;
    setHeading(direction);
  };

  const replay = () => {
    reset();
    start();
  };

  React.useEffect(() => {
    if (!vehicle) {
      return;
    }
    const today = DateTime.local().toISODate();
    if (today === null) {
      notify("Day Trip", "Invalid date", "error");
      return;
    }
    console.log("trip date", today);
    getDayTrip(token, { date: today, deviceId: vehicle?.device_id })
      .then((res) => {
        if (res.success) {
          if (res.result.length === 0) {
            return;
          }
          // console.log(res.result);
          setJourneyId(res.result[0].id);
          setSelectedTrip(res.result[0]);
          setTrips(res.result);
        } else {
          notify("Day Trip", "An error occurred", "error");
        }
      })
      .catch((_err) => {
        console.log(_err?.message);
        notify("Day Trip", "An error occurred", "error");
      })
      .finally(() => {});
  }, [token, vehicle]);

  React.useEffect(() => {
    if (!vehicle || !journeyId) {
      return;
    }
    const today = DateTime.local().toISODate();
    if (today === null) {
      notify("Trip Details", "Invalid date", "error");
      return;
    }
    console.log("journey id date", today);
    getTripDetails(token, {
      date: today,
      deviceId: vehicle?.device_id,
      journeyId: journeyId,
    })
      .then((res) => {
        if (res.success) {
          const sortedResult = res.result.sort((a, b) => a.id - b.id);
          console.log(sortedResult);
          setCoordsA(sortedResult);
        }
      })
      .catch((_err) => {
        console.log(_err?.message);
        notify("Trip Details", "An error occurred.", "error");
      })
      .finally(() => {
        // setJourneyId(0);
      });
  }, [token, vehicle, journeyId]);

  return (
    <Grid>
      <Grid.Col sm={12} md={4}>
        <_SelectedVehicleInfoCard item={vehicle} onClick={() => {}} />
        {isFetching ? (
          <Center>
            <Loader variant="dots" />
          </Center>
        ) : (
          <>
            {trips.length === 0 ? (
              <Center>
                <Text color={colors.titleText}>No Trip</Text>
              </Center>
            ) : (
              <>
                {trips.map((trip, index) => {
                  let distanceInKm = parseFloat(trip.total_distance);
                  if (isNaN(distanceInKm)) {
                    distanceInKm = 0;
                  }
                  return (
                    <Card
                      shadow="sm"
                      mb={"xs"}
                      px={"sm"}
                      py={"xs"}
                      radius={"md"}
                      key={index}
                      onClick={() => {
                        setJourneyId(trip.id);
                        setSelectedTrip(trip);
                      }}
                    >
                      <Timeline active={1} bulletSize={24} lineWidth={2}>
                        <Timeline.Item bullet={<IconEngine size={16} />} title={"Start"}>
                          <Text color="dimmed" size="sm">
                            {trip.start_latitude}, {trip.start_longitude}
                          </Text>
                          <Text size="xs" mt={4} color={colors.titleText}>
                            {DateTime.fromISO(trip.gps_start_time, { zone: "utc" })
                              .toLocal()
                              .toFormat(DAY_MM_DD_YYYY_HH_MM_SS_A)}{" "}
                            - {distanceInKm} Km
                          </Text>
                        </Timeline.Item>

                        <Timeline.Item bullet={<IconEngineOff size={16} />} title={"End"}>
                          <Text color="dimmed" size="sm">
                            {trip.end_latitude}, {trip.end_longitude}
                          </Text>
                          <Text size="xs" mt={4} color={colors.titleText}>
                            {DateTime.fromISO(trip.gps_end_time, { zone: "utc" })
                              .toLocal()
                              .toFormat(DAY_MM_DD_YYYY_HH_MM_SS_A)}{" "}
                            - {distanceInKm} Km
                          </Text>
                        </Timeline.Item>
                      </Timeline>
                    </Card>
                  );
                })}
              </>
            )}
          </>
        )}
      </Grid.Col>
      <Grid.Col sm={12} md={8}>
        {isLoaded ? (
          <React.Fragment>
            <GoogleMap
              center={center}
              onLoad={onMapLoad}
              mapContainerStyle={{
                width: "100%",
                height: "60vh",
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

              {coordsA.length !== 0 && (
                <Polyline
                  path={line.map((value) => ({
                    lat: parseFloat(value.latitude),
                    lng: parseFloat(value.longitude),
                  }))}
                  options={{
                    strokeColor: colors.primary,
                    strokeOpacity: 1,
                    strokeWeight: activeStrokeWidth,
                    zIndex: 100,
                    // strokeWeight: selected === "A" ? activeStrokeWidth : inactiveStrokeWidth,
                    // zIndex: selected === "A" ? 100 : 10,
                  }}
                />
              )}
              {coordinate && vehicle ? (
                <Marker
                  position={{
                    lat: parseFloat(coordinate.latitude) || 0,
                    lng: parseFloat(coordinate.longitude) || 0,
                  }}
                  icon={{
                    path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
                    scale: 6,
                    anchor: new google.maps.Point(0, 3),
                    strokeWeight: 2,
                    strokeColor: theme.colors[theme.primaryColor][6],
                    fillOpacity: 1,
                    fillColor: theme.colors[theme.primaryColor][6],
                    rotation: _heading,
                  }}
                />
              ) : null}
              <StandaloneSearchBox onLoad={onSearchBoxLoad} onPlacesChanged={onPlacesChanged}>
                <input type="text" placeholder="Search" className={classes.input} />
              </StandaloneSearchBox>
            </GoogleMap>
            <Flex direction={"row"} columnGap={"xs"}>
              <Card
                style={{ flex: 2 }}
                shadow="sm"
                mb={"xs"}
                px={"sm"}
                py={"xs"}
                radius={"md"}
                mt={"md"}
                mih={230}
                w="100%"
              >
                <Text fw={"bold"} fz={"md"} fs={"normal"} color={colors.titleText}>
                  Player
                </Text>
                <Divider />
                <Flex direction={"column"} gap={"md"}>
                  <Flex direction={"row"} align={"center"} columnGap={"md"} mt={"md"}>
                    <ActionIcon
                      radius={"xl"}
                      size={"xl"}
                      className={classes.playerButton}
                      onClick={isPlaying ? pause : start}
                    >
                      {isPlaying ? (
                        <BsPauseFill size={32} stroke={1.3} color={iconColor} />
                      ) : (
                        <BsPlayFill size={32} stroke={1.3} color={iconColor} />
                      )}
                    </ActionIcon>
                    <Flex direction={"column"} w={"100%"}>
                      <Slider
                        w={"auto"}
                        min={0}
                        max={coordsA.length - 1}
                        step={1}
                        value={playbackValue}
                        onChange={handleSliderValueChange}
                      />
                    </Flex>
                    <ActionIcon>
                      <BsStopFill size={32} onClick={reset} stroke={1.3} color={iconColor} />
                    </ActionIcon>
                    <ActionIcon>
                      <IconRepeat size={32} onClick={replay} stroke={1.3} color={iconColor} />
                    </ActionIcon>
                  </Flex>

                  <Flex justify={"space-between"}>
                    <Flex direction={"row"} gap={"xs"}>
                      <IconClockHour3 color={colors.titleText} stroke={1.5} size={32} />
                      <Flex direction={"column"} justify={"center"} align={"flex-start"}>
                        <Text className={classes.headerText}>
                          {selectedTrip
                            ? DateTime.fromISO(selectedTrip?.gps_start_time, { zone: "utc" })
                                .toLocal()
                                .toISODate()
                            : "N/A"}
                          {/* 2023-01-31 */}
                        </Text>
                        <Text className={classes.headerText}>
                          {selectedTrip
                            ? DateTime.fromISO(selectedTrip?.gps_start_time, { zone: "utc" })
                                .toLocal()
                                .toFormat(HH_MM_SS_A)
                            : "N/A"}
                          {/* 11:20 AM */}
                        </Text>
                        <Text className={classes.descText}>Start Date/Time</Text>
                      </Flex>
                    </Flex>
                    <Flex direction={"row"} gap={"xs"}>
                      <div
                        style={{
                          rotate: `${_heading}deg`,
                        }}
                      >
                        <IconNavigation color={colors.titleText} stroke={1.5} size={32} />
                      </div>
                      <Flex direction={"column"} justify={"center"} align={"flex-start"}>
                        <Text className={classes.headerText}>{_heading.toFixed(2)}deg</Text>
                        <Text className={classes.descText}>Direction</Text>
                      </Flex>
                    </Flex>
                    <Flex direction={"row"} gap={"xs"}>
                      <IconClockHour3 color={colors.titleText} stroke={1.5} size={32} />
                      <Flex direction={"column"} justify={"center"} align={"flex-start"}>
                        <Text className={classes.headerText}>
                          {selectedTrip
                            ? DateTime.fromISO(selectedTrip?.gps_end_time, { zone: "utc" })
                                .toLocal()
                                .toISODate()
                            : "N/A"}
                        </Text>
                        <Text className={classes.headerText}>
                          {selectedTrip
                            ? DateTime.fromISO(selectedTrip?.gps_end_time, { zone: "utc" })
                                .toLocal()
                                .toFormat(HH_MM_SS_A)
                            : "N/A"}
                        </Text>
                        <Text className={classes.descText}>Stop Date/Time</Text>
                      </Flex>
                    </Flex>
                  </Flex>

                  <Flex direction={"row"} gap={"md"} wrap={"wrap"}>
                    <Flex
                      direction={"row"}
                      gap={"xs"}
                      className={cx(classes.tripDetailsItem, classes.tripDetailsItemLeft)}
                    >
                      <IconBattery4 color={colors.titleText} stroke={1.5} size={32} />
                      <Flex direction={"column"} justify={"center"} align={"flex-start"}>
                        <Text className={classes.headerText}>100%</Text>
                        <Text className={classes.descText}>Battery</Text>
                      </Flex>
                    </Flex>

                    <Flex direction={"row"} gap={"xs"} className={classes.tripDetailsItem}>
                      <IconRoute2 color={colors.titleText} stroke={1.5} size={32} />
                      <Flex direction={"column"} justify={"center"} align={"flex-start"}>
                        <Text className={classes.headerText}>{coordinate?.mileage || 0} km</Text>
                        <Text className={classes.descText}>Mileage</Text>
                      </Flex>
                    </Flex>

                    <Flex
                      direction={"row"}
                      gap={"xs"}
                      className={cx(classes.tripDetailsItem, classes.tripDetailsItemRight)}
                    >
                      <Flex direction={"row"} gap={"xs"}>
                        <IconBrandSpeedtest color={colors.titleText} stroke={1.5} size={32} />
                        <Flex direction={"column"} justify={"center"} align={"flex-start"}>
                          <Text className={classes.headerText}>{coordinate?.speed||"N/A"} km/h</Text>
                          <Text className={classes.descText}>Speed (Vehicle)</Text>
                        </Flex>
                      </Flex>
                    </Flex>
                  </Flex>
                </Flex>
              </Card>

              <Card
                style={{ flex: 1 }}
                shadow="sm"
                mb={"xs"}
                px={"sm"}
                py={"xs"}
                radius={"md"}
                mt={"md"}
                mih={230}
                w="100%"
              >
                <Text fw={"bold"} fz={"md"} fs={"normal"} color={colors.titleText}>
                  Alarms
                </Text>
                <Divider />
                <Flex direction={"column"} gap={"md"} mt={"md"}>
                  {/* <Badge color="red" variant="filled">
                    MOTOR_ALERT
                  </Badge>
                  <Badge color="red" variant="filled">
                    COLLISION_ALERT
                  </Badge>
                  <Badge color="red" variant="filled">
                    OVER_SPEEDING_ALERT
                  </Badge> */}
                </Flex>
              </Card>
            </Flex>
          </React.Fragment>
        ) : (
          <div>Loading...</div>
        )}
      </Grid.Col>
    </Grid>
  );
};

export default Trips;
