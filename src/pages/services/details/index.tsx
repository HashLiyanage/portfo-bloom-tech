import React from "react";
import { useStyles } from "./styles";
import { useParams } from "react-router-dom";
import {
  Avatar,
  Badge,
  Card,
  Center,
  Flex,
  Image,
  Loader,
  ScrollArea,
  Stack,
  Text,
  rem,
} from "@mantine/core";
import { DateTime } from "luxon";
import { BASE_URL } from "@api";
import { _ServiceImageSlider } from "../components";
import { colors } from "@theme";
import { getServiceById } from "@services";
import { useAuthContext } from "@contexts";
import { DAY_MM_DD_YYYY_HH_MM_SS_A, serviceColors } from "@constants";
import { useAppSelector } from "@store";
import { notify } from "@utility";

interface OwnProps {}

const ServiceDetails: React.FC<OwnProps> = () => {
  const { classes, theme } = useStyles();
  const {
    state: { token },
  } = useAuthContext();
  const [isFetching, setIsFetching] = React.useState<boolean>(false);
  const { serviceId } = useParams();
  const { data } = useAppSelector((state) => state.services);
  const [service, setService] = React.useState<IService | undefined>(undefined);

  const getService = React.useCallback(
    (id: string) => {
      setIsFetching(true);
      getServiceById(token, id)
        .then((res) => {
          if (res.success) {
            setService(res.data);
          }
        })
        .catch((_err) => {
          console.log(_err?.message);
          notify("Service Details", "An error occurred", "error");
        })
        .finally(() => {
          setIsFetching(false);
        });
    },
    [token]
  );

  React.useEffect(() => {
    console.log("service => useEffect", serviceId);
    if (!serviceId) return;
    const index = data.rows.findIndex((item) => item.id.toString() === serviceId);
    if (index === -1) {
      // getService(serviceId);
      return;
    }
    setService(data.rows[index]);
  }, [getService, serviceId, data.rows]);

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
          {!service ? (
            <Stack>
              <Center>
                <Text color={colors.titleText}>No Service</Text>
              </Center>
            </Stack>
          ) : (
            <Stack>
              <Text fz={rem(25)} color={colors.titleText}>
                Service Details
              </Text>
              <Card
                p="xl"
                // pt={204}
                mt={-3}
                mb={"xs"}
                shadow="md"
                className={classes.card}
                radius={"md"}
                sx={{ minHeight: "92vh" }}
              >
                <Stack>
                  <ScrollArea>
                    <Flex direction={"row"} justify={"flex-start"} align={"center"}>
                      {service?.pictures && service?.pictures.length > 0 ? (
                        <>
                          {service?.pictures.map((image, index) => (
                            <Image
                              key={index}
                              src={`${BASE_URL}/${image}`}
                              width={rem(130)}
                              height={rem(130)}
                              radius={"md"}
                              mr={"xs"}
                            />
                          ))}
                        </>
                      ) : (
                        <Avatar src={`/user.png`} size={rem(130)} radius={"md"} />
                      )}
                    </Flex>
                  </ScrollArea>
                  <Flex direction={"row"} justify={"space-between"} align={"center"} my={rem(2)}>
                    <Text className={classes.headerText}>Registration No.</Text>
                    <Text className={classes.descText}>{service?.id || "N/A"}</Text>
                  </Flex>

                  <Flex direction={"row"} justify={"space-between"} align={"center"} my={rem(2)}>
                    <Text className={classes.headerText}>Status</Text>
                    <Badge
                      color={serviceColors[service?.status]}
                      variant={theme.colorScheme === "dark" ? "light" : "outline"}
                    >
                      {service?.status}
                    </Badge>
                  </Flex>
                  <Flex direction={"row"} justify={"space-between"} align={"center"} my={rem(2)}>
                    <Text className={classes.headerText}>Request Date/Time</Text>
                    <Text className={classes.descText}>
                      {DateTime.fromISO(service.service_date, { zone: "utc" })
                        .toLocal()
                        .toFormat(DAY_MM_DD_YYYY_HH_MM_SS_A)}
                    </Text>
                  </Flex>
                  <Flex direction={"row"} justify={"space-between"} align={"center"} my={rem(2)}>
                    <Text className={classes.headerText}>Requested By</Text>
                    <Text className={classes.descText}>{service.user_name}</Text>
                  </Flex>
                  <Flex direction={"row"} justify={"space-between"} align={"center"} my={rem(2)}>
                    <Text className={classes.headerText}>Service Type</Text>
                    <Text className={classes.descText}>{service.type_name}</Text>
                  </Flex>
                  <Flex direction={"row"} justify={"space-between"} align={"center"} my={rem(2)}>
                    <Text className={classes.headerText}>Description</Text>
                    <Text className={classes.descText}>{service?.description || "N/A"}</Text>
                  </Flex>
                </Stack>
              </Card>
            </Stack>
          )}
        </>
      )}
    </React.Fragment>
  );
};

export default ServiceDetails;
