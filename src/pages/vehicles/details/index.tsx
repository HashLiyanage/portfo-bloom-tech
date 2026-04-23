import React from "react";
import { useStyles } from "./styles";
import { useNavigate, useParams } from "react-router-dom";
import {
  Avatar,
  Badge,
  Card,
  Center,
  Divider,
  Flex,
  Loader,
  ScrollArea,
  Stack,
  Text,
  rem,
} from "@mantine/core";
import { BASE_URL } from "@api";
import { DAY_MM_DD_YYYY } from "@constants";
import { colors } from "@theme";
import { DateTime } from "luxon";
import { useAuthContext } from "@contexts";
import { routes } from "@routes";
import { notify } from "@utility";
import { getVehicleById } from "@services";

interface OwnProps { }

const resolveImageUrl = (url?: string) => {
  if (!url) {
    return "/user.png";
  }

  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  return `${BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
};

const VehicleDetails: React.FC<OwnProps> = () => {
  const { vehicleId } = useParams();
  const {
    state: { token },
  } = useAuthContext();
  const { classes, theme } = useStyles();
  const [isFetching, setIsFetching] = React.useState<boolean>(false);
  const navigate = useNavigate();
  const [vehicle, setVehicle] = React.useState<IVehicle | undefined>(undefined);

  const fetchVehicleById = React.useCallback(
    (id: string) => {
      setIsFetching(true);
      getVehicleById(token, id)
        .then((res) => {
          if (res.success) {
            setVehicle(res.data);
          }
        })
        .catch((_err) => {
          console.log(_err?.message);
          notify("Truck", "Vehicle fetch error", "error");
          navigate(routes.vehicles.list);
        })
        .finally(() => {
          setIsFetching(false);
        });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [token]
  );

  React.useEffect(() => {
    if (!vehicleId) {
      navigate(routes.vehicles.list);
      notify("Vehicle", "vehicleId is required", "error");
      return;
    }
    fetchVehicleById(vehicleId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchVehicleById, vehicleId]);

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
          {!vehicle ? (
            <Stack>
              <Center>
                <Text>No Vehicle</Text>
              </Center>
            </Stack>
          ) : (
            <Stack>
              <Text fz={rem(25)} color={colors.titleText}>
                Truck Details
              </Text>
              <Card
                p="xl"
                mt={-2}
                shadow="md"
                className={classes.card}
                radius={"md"}
                sx={{ minHeight: "60vh" }}
              >
                <Stack>
                  <Center>
                    <Flex direction={"row"} justify={"center"} align={"center"}>
                      {vehicle?.picture ? (
                        <Avatar
                          src={resolveImageUrl(vehicle?.picture)}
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
                      color={vehicle?.status === "Available" ? "green" : "red"}
                      variant={theme.colorScheme === "dark" ? "light" : "outline"}
                    >
                      {vehicle?.status || "N/A"}
                    </Badge>
                  </Flex>
                  <Divider />
                  <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                    <Text className={classes.headerText}>Registration No.</Text>
                    <Text className={classes.descText}>{vehicle?.reg_no || "N/A"}</Text>
                  </Flex>
                  <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                    <Text className={classes.headerText}>Color</Text>
                    <Text className={classes.descText}>{vehicle?.color || "N/A"}</Text>
                  </Flex>
                  <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                    <Text className={classes.headerText}>Make</Text>
                    <Text className={classes.descText}>{vehicle?.make || "N/A"}</Text>
                  </Flex>
                  <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                    <Text className={classes.headerText}>Model</Text>
                    <Text className={classes.descText}>{vehicle?.model || "N/A"}</Text>
                  </Flex>
                  <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                    <Text className={classes.headerText}>Manufactured Year</Text>
                    <Text className={classes.descText}>{vehicle?.year || "N/A"}</Text>
                  </Flex>
                  <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                    <Text className={classes.headerText}>Mileage</Text>
                    <Text className={classes.descText}>{vehicle?.mileage || "N/A"}</Text>
                  </Flex>
                  <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                    <Text className={classes.headerText}>Age</Text>
                    <Text className={classes.descText}>{vehicle?.age || "N/A"}</Text>
                  </Flex>
                  <Divider />
                  {/* <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                    <Text className={classes.headerText}>Driver</Text>
                    <Text className={classes.descText}>{vehicle?.driver_name || "N/A"}</Text>
                  </Flex> */}
                  {vehicle?.driver_picture && (
                    <Center>
                      <Avatar
                        src={resolveImageUrl(vehicle?.driver_picture)}
                        size={rem(80)}
                        radius={"md"}
                        alt="/user.png"
                      />
                    </Center>
                  )}
                  <Divider label="Maintenance Info" labelPosition="center" />
                  <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                    <Text className={classes.headerText}>Purchase Date</Text>
                    <Text className={classes.descText}>
                      {vehicle?.purchase_date
                        ? DateTime.fromISO(vehicle.purchase_date, { zone: "utc" }).toFormat(DAY_MM_DD_YYYY)
                        : "N/A"}
                    </Text>
                  </Flex>
                  <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                    <Text className={classes.headerText}>Rent Start Date</Text>
                    <Text className={classes.descText}>
                      {vehicle?.rent_start_date
                        ? DateTime.fromISO(vehicle.rent_start_date, { zone: "utc" }).toFormat(DAY_MM_DD_YYYY)
                        : "N/A"}
                    </Text>
                  </Flex>
                  <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                    <Text className={classes.headerText}>Rent End Date</Text>
                    <Text className={classes.descText}>
                      {vehicle?.rent_end_date
                        ? DateTime.fromISO(vehicle.rent_end_date, { zone: "utc" }).toFormat(DAY_MM_DD_YYYY)
                        : "N/A"}
                    </Text>
                  </Flex>
                  <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                    <Text className={classes.headerText}>Serial Number</Text>
                    <Text className={classes.descText}>{vehicle?.serial_number || "N/A"}</Text>
                  </Flex>
                  <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                    <Text className={classes.headerText}>Battery Serial No.</Text>
                    <Text className={classes.descText}>{vehicle?.battery_serial_number || "N/A"}</Text>
                  </Flex>
                  <Divider label="Fuel Info" labelPosition="center" />
                  <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                    <Text className={classes.headerText}>Fuel Type</Text>
                    <Text className={classes.descText}>{vehicle?.fuel_type_name || "N/A"}</Text>
                  </Flex>
                  <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                    <Text className={classes.headerText}>Fuel Capacity</Text>
                    <Text className={classes.descText}>{vehicle?.fuel_capacity || "N/A"}</Text>
                  </Flex>
                  {(vehicle?.insurance_company ||
                    vehicle?.insurance_number ||
                    vehicle?.insurance_type ||
                    vehicle?.insurance_expiry_date) && (
                    <>
                      <Divider label="Insurance Info" labelPosition="center" />
                      <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                        <Text className={classes.headerText}>Insurance Company</Text>
                        <Text className={classes.descText}>{vehicle?.insurance_company || "N/A"}</Text>
                      </Flex>
                      {vehicle?.insurance_company_contact && (
                        <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                          <Text className={classes.headerText}>Company Contact</Text>
                          <Text className={classes.descText}>
                            {vehicle?.insurance_company_contact || "N/A"}
                          </Text>
                        </Flex>
                      )}
                      <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                        <Text className={classes.headerText}>Insurance Type</Text>
                        <Text className={classes.descText}>{vehicle?.insurance_type || "N/A"}</Text>
                      </Flex>
                      <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                        <Text className={classes.headerText}>Insurance No.</Text>
                        <Text className={classes.descText}>{vehicle?.insurance_number || "N/A"}</Text>
                      </Flex>
                      {vehicle?.insurance_expiry_date && (
                        <Flex direction={"row"} justify={"space-between"} align={"center"} gap={12}>
                          <Text className={classes.headerText}>Insurance Expiry</Text>
                          <Text className={classes.descText}>
                            {DateTime.fromISO(vehicle.insurance_expiry_date, { zone: "utc" })
                              .toLocal()
                              .toFormat(DAY_MM_DD_YYYY)}
                          </Text>
                        </Flex>
                      )}
                    </>
                  )}
                </Stack>
              </Card>
            </Stack>
          )}
        </>
      )}
    </React.Fragment>
  );
};

export default VehicleDetails;
