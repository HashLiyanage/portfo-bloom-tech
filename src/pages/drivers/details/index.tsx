import React from "react";
import { useStyles } from "./styles";
import { useNavigate, useParams } from "react-router-dom";
import {
  ActionIcon,
  Avatar,
  Badge,
  Card,
  Center,
  Divider,
  Flex,
  Loader,
  Rating,
  ScrollArea,
  Stack,
  Text,
  Tooltip,
  rem,
} from "@mantine/core";
import { DateTime } from "luxon";
import { IconPlus } from "@tabler/icons-react";
import { BASE_URL } from "@api";
import { _AssignMachinesModal } from "../assign-vehicle-modal";
import { useDisclosure } from "@mantine/hooks";
import { useAuthContext } from "@contexts";
import { colors } from "@theme";
import { routes } from "@routes";
import { notify } from "@utility";
import { getAssignedVehicles, getDriverById, updateDriverStatus, getDriverStatistics } from "@services";
import { DAY_MM_DD_YYYY } from "@constants";
import { Switch, Button, Group } from "@mantine/core";
import { IconCheck, IconX } from "@tabler/icons-react";

interface OwnProps { }

const DriverDetails: React.FC<OwnProps> = () => {
  const { driverId } = useParams();
  const {
    state: { token },
  } = useAuthContext();
  const [
    assignMachinesModalOpened,
    { close: closeAssignMachinesModal, open: openAssignMachinesModal },
  ] = useDisclosure();
  const { classes, cx, theme } = useStyles();
  const [isFetching, setIsFetching] = React.useState<boolean>(false);
  const [isFetchingVehicles, setIsFetchingVehicles] = React.useState<boolean>(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = React.useState<boolean>(false);
  const navigate = useNavigate();
  const [driver, setDriver] = React.useState<IDriver | undefined>(undefined);
  const [driverVehicles, setDriverVehicles] = React.useState<IGetAssignedVehicle[]>([]);
  const driverPicture =
    driver?.picture ?
      /^https?:\/\//i.test(driver.picture) ? driver.picture
      : `${BASE_URL}${driver.picture.startsWith("/") ? driver.picture : `/${driver.picture}`}`
    : "/user.png";
  // console.log("users", users.length);
  // const userData: UserRecord | undefined = state.user;
  const fetchDriverById = React.useCallback(
    (id: string) => {
      setIsFetching(true);
      getDriverById(token, id)
        .then((res) => {
          if (res.success) {
            setDriver(res.data);
          }
        })
        .catch((_err) => {
          console.log(_err?.message);
          notify("Driver", "Driver fetch error", "error");
          navigate(routes.drivers.list);
        })
        .finally(() => {
          setIsFetching(false);
        });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [token]
  );

  const fetchDriverAssignedVehicles = React.useCallback(
    (id: string) => {
      setIsFetchingVehicles(true);
      getAssignedVehicles(token, id)
        .then((res) => {
          if (res.success) {
            setDriverVehicles(res.data);
          }
        })
        .catch((_err) => {
          console.log(_err?.message);
          notify("Error", "An error occurred", "error");
        })
        .finally(() => {
          setIsFetchingVehicles(false);
        });
    },
    [token]
  );

  const handleStatusToggle = async (newStatus: boolean) => {
    if (!driver || !driverId) return;
    
    setIsUpdatingStatus(true);
    try {
      const response = await updateDriverStatus(token, {
        driver_id: driver.id,
        available_status: newStatus,
      });
      
      if (response.success) {
        notify(
          "Driver Status",
          response.message || `Driver status updated to ${newStatus ? "available" : "unavailable"}`,
          "success"
        );
        // Refresh driver data
        await fetchDriverById(driverId);
        // Update local state immediately for better UX
        setDriver((prev) => {
          if (!prev) return prev;
          return { ...prev, available_status: newStatus };
        });
      } else {
        notify("Driver Status", response.message || "Failed to update status", "error");
      }
    } catch (error) {
      console.error("Error updating driver status:", error);
      notify("Driver Status", "An error occurred while updating status", "error");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  React.useEffect(() => {
    if (!driverId) {
      navigate(routes.drivers.list);
      notify("Driver", "driverId is required", "error");
      return;
    }
    fetchDriverById(driverId);
    fetchDriverAssignedVehicles(driverId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchDriverById, fetchDriverAssignedVehicles, driverId]);

  // console.log(state, pathname);

  // if (!driver) {
  //   return <Error404 />;
  // } else {
  return (
    <React.Fragment>
      {isFetching ? (
        <Stack>
          <Center>
            <Loader variant="dots" />
          </Center>
        </Stack>
      ) : (
        <>
          {!driver ? (
            <Stack>
              <Center>
                <Text>No Driver</Text>
              </Center>
            </Stack>
          ) : (
            <Stack>
              <_AssignMachinesModal
                opened={assignMachinesModalOpened}
                onClose={closeAssignMachinesModal}
                title="Assign Vehicles"
                driver={driver}
                setUser={setDriver}
              />
              {/* <div className={classes.imageContainer}>
            {userDetails?.image ? (
              <Image
                src={`${baseURL}/${userDetails?.image}`}
                width={rem(250)}
                radius={rem(250)}
                alt="/user.png"
              />
            ) : (
              <Avatar src={`/user.png`} size={rem(250)} radius={"md"} />
            )}
          </div> */}
              <Text fz={rem(25)} color={colors.titleText}>
                Driver Details
              </Text>
              <Card
                p="xl"
                mt={-2}
                shadow="md"
                className={classes.card}
                radius={"md"}
                sx={{ minHeight: "60vh" }}
              // mb={8}
              >
                <Stack>
                  <Center>
                    <Flex direction={"row"} justify={"center"} align={"center"}>
                      {driver?.picture ? (
                        <Avatar
                          src={driverPicture}
                          size={rem(130)}
                          radius={"md"}
                          alt="/user.png"
                        />
                      ) : (
                        <Avatar src={`/user.png`} size={rem(130)} radius={"md"} />
                      )}
                    </Flex>
                  </Center>
                  <Flex direction={"row"} justify={"center"} align={"center"} gap={12}>
                    <Badge
                      color={driver?.available_status ? "green" : "red"}
                      variant={theme.colorScheme === "dark" ? "light" : "outline"}
                    >
                      {driver?.available_status ? "Available" : "Unavailable"}
                        </Badge>
                  </Flex>
                  <Flex direction={"row"} justify={"center"} align={"center"} gap={12} mt="xs">
                    <Group spacing="xs">
                      <Text fz="sm" color={colors.titleText}>
                        Status:
                      </Text>
                      <Switch
                        checked={driver?.available_status ?? false}
                        onChange={(e) => handleStatusToggle(e.currentTarget.checked)}
                        disabled={isUpdatingStatus}
                        onLabel="Available"
                        offLabel="Unavailable"
                        size="md"
                        color="green"
                      />
                    </Group>
                  </Flex>
                  <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                    <Text className={classes.headerText}>Name</Text>
                    <Text className={classes.descText}>{driver?.name || "N/A"}</Text>
                  </Flex>
                  <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                    <Text className={classes.headerText}>IC No.</Text>
                    <Text className={classes.descText}>{driver?.ic_number || "N/A"}</Text>
                  </Flex>
                  <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                    <Text className={classes.headerText}>Touch Id</Text>
                    <Text className={classes.descText}>{driver?.touch_id || "N/A"}</Text>
                  </Flex>
                  <Divider />
                  <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                    <Text className={classes.headerText}>Email</Text>
                    <Text className={classes.descText}>{driver?.email || "N/A"}</Text>
                  </Flex>
                  <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                    <Text className={classes.headerText}>Password</Text>
                    <Text className={classes.descText}>{driver?.password || "N/A"}</Text>
                  </Flex>
                  <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                    <Text className={classes.headerText}>Department</Text>
                    <Text className={classes.descText}>{driver?.department || "N/A"}</Text>
                  </Flex>
                  <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                    <Text className={classes.headerText}>Mobile No.</Text>
                    <Text className={classes.descText}>{driver?.mobile_number || "N/A"}</Text>
                  </Flex>
                  <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                    <Text className={classes.headerText}>Joining Date</Text>
                    <Text className={classes.descText}>
                      {DateTime.fromISO(driver?.joining_date, { zone: "utc" }).toFormat(
                        DAY_MM_DD_YYYY
                      ) || "N/A"}
                    </Text>
                  </Flex>
                  <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                    <Text className={classes.headerText}>Experience</Text>
                    <Text className={classes.descText}>{driver?.experience_in_year || "N/A"}</Text>
                  </Flex>
                  <Divider />
                  <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                    <Text className={classes.headerText}>License Type</Text>
                    <Text className={classes.descText}>{driver?.license_type || "N/A"}</Text>
                  </Flex>
                  <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                    <Text className={classes.headerText}>License No.</Text>
                    <Text className={classes.descText}>{driver?.license_number || "N/A"}</Text>
                  </Flex>
                  <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                    <Text className={classes.headerText}>License Expiry Date</Text>
                    <Text className={classes.descText}>
                      {DateTime.fromISO(driver?.license_expiry, { zone: "utc" }).toFormat(
                        DAY_MM_DD_YYYY
                      ) || "N/A"}
                    </Text>
                  </Flex>
                  <Divider />
                  <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                    <Text className={classes.headerText}>Driver total jobs count</Text>
                    <Text className={classes.descText}>10</Text>
                  </Flex>
                  <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                    <Text className={classes.headerText}>Total Reviews</Text>
                    <Text className={classes.descText}>8</Text>
                  </Flex>
                  <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                    <Text className={classes.headerText}>Driver ratings</Text>
                    <Text className={classes.descText}><Rating defaultValue={4.5} readOnly /></Text>
                  </Flex>
                </Stack>
              </Card>

              <Card
                p="xl"
                shadow="md"
                className={classes.card}
                radius={"md"}
                mb={"xs"}
                sx={{ minHeight: "40vh" }}
              >
                {isFetchingVehicles ? (
                  <Stack>
                    <Center>
                      <Loader variant="dots" />
                    </Center>
                  </Stack>
                ) : (
                  <ScrollArea>
                    <Stack>
                      <Flex direction={"row"} justify={"space-between"} align={"flex-end"}>
                        <Text className={classes.headerText}>Assigned Vehicles</Text>
                        <Tooltip label="Assign Machines" withinPortal>
                          <ActionIcon
                            component="button"
                            onClick={openAssignMachinesModal}
                            color={theme.primaryColor}
                            variant="filled"
                            size={"sm"}
                            radius={"md"}
                          >
                            <IconPlus size={14} color={theme.white} stroke={2} />
                          </ActionIcon>
                        </Tooltip>
                      </Flex>
                      {driverVehicles?.map((machine) => {
                        return (
                          <Flex
                            direction={"row"}
                            justify={"space-between"}
                            align={"center"}
                            key={machine.vehicle_id}
                          >
                            <Text
                              pb={"xs"}
                              className={cx(classes.descText, classes.assignedMachineText)}
                            >
                              {machine.vehicle_reg_no}
                            </Text>
                          </Flex>
                        );
                      })}
                    </Stack>
                  </ScrollArea>
                )}
              </Card>
            </Stack>
          )}
        </>
      )}
    </React.Fragment>
  );
  // }
};

export default DriverDetails;
