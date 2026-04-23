import React from "react";
import { useStyles } from "./styles";
import {
  Avatar,
  Badge,
  Card,
  Divider,
  Flex,
  Image,
  LoadingOverlay,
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
import { useParams } from "react-router-dom";
import { getVehicleById } from "@services";

interface OwnProps {}

const VehicleDetails: React.FC<OwnProps> = () => {
  const { classes } = useStyles();
  const {
    state: { token },
  } = useAuthContext();

  const { vehicleId } = useParams();
  const [vehicle, setVehicle] = React.useState<IVehicle | undefined>(undefined);
  console.log('vehicle is', vehicle);

  const getVehicle = React.useCallback(
    (id: string) => {
      getVehicleById(token, id)
        .then((res) => {
          if (res.success) {
            setVehicle(res.data);
          }
        })
        .catch((_err) => {
          console.log(_err?.message);
        });
    },
    [token]
  );

  React.useEffect(() => {
    console.log("service => useLayoutEffect");
    if (!vehicleId) return;
    getVehicle(vehicleId);
  }, [getVehicle, vehicleId]);

  return (
    <Stack>
      <Text fz={rem(25)} color={colors.titleText}>
        Container Details
        <Badge>Pickup</Badge>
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
        {!vehicle ? (
          <Stack>
            <LoadingOverlay transitionDuration={500} visible={true} />
          </Stack>
        ) : (
          <Stack>
            <ScrollArea>
              <Flex direction={"row"} justify={"center"} align={"center"}>
                {vehicle?.picture ? (
                  <Image
                    src={`${vehicle.picture}`}
                    width={rem(130)}
                    height={rem(130)}
                    radius={"md"}
                    mr={"xs"}
                  />
                ) : (
                  <Avatar src={`/user.png`} size={rem(130)} radius={"md"} />
                )}
              </Flex>
            </ScrollArea>
            <Divider label="General Info" labelPosition="center" />
            <Flex direction={"row"} justify={"space-between"} align={"center"} my={rem(2)}>
              <Text className={classes.headerText}>Container No.</Text>
              <Text className={classes.descText}>{vehicle?.reg_no || "N/A"}</Text>
              {/* <Text className={classes.descText}>12345</Text> */}
            </Flex>
            <Flex direction={"row"} justify={"space-between"} align={"center"} my={rem(2)}>
              <Text className={classes.headerText}>Size Code.</Text>
              <Text className={classes.descText}>79878</Text>
            </Flex>
            <Flex direction={"row"} justify={"space-between"} align={"center"} my={rem(2)}>
              <Text className={classes.headerText}>Container Type</Text>
              <Text className={classes.descText}>DRY</Text>
            </Flex>
            <Flex direction={"row"} justify={"space-between"} align={"center"} my={rem(2)}>
              <Text className={classes.headerText}>Condition</Text>
              <Text className={classes.descText}>New</Text>
            </Flex>
            <Flex direction={"row"} justify={"space-between"} align={"center"} my={rem(2)}>
              <Text className={classes.headerText}>DOB</Text>
              <Text className={classes.descText}>10/10/2022</Text>
            </Flex>
            <Flex direction={"row"} justify={"space-between"} align={"center"} my={rem(2)}>
              <Text className={classes.headerText}>Tare weight</Text>
              <Text className={classes.descText}>1100lbs</Text>
            </Flex>
            <Flex direction={"row"} justify={"space-between"} align={"center"} my={rem(2)}>
              <Text className={classes.headerText}>Max Load</Text>
              <Text className={classes.descText}>600lbs</Text>
            </Flex>
            <Flex direction={"row"} justify={"space-between"} align={"center"} my={rem(2)}>
              <Text className={classes.headerText}>Gross mass</Text>
              <Text className={classes.descText}>1200lbs</Text>
            </Flex>
            <Flex direction={"row"} justify={"space-between"} align={"center"} my={rem(2)}>
              <Text className={classes.headerText}>Cubic Capacity</Text>
              <Text className={classes.descText}>213123</Text>
            </Flex>

            <Divider label="Manufacture Info" labelPosition="center" />


            <Flex direction={"row"} justify={"space-between"} align={"center"} my={rem(2)}>
              <Text className={classes.headerText}>Manufacture name</Text>
              <Text className={classes.descText}>Cross roads</Text>
            </Flex>
            <Flex direction={"row"} justify={"space-between"} align={"center"} my={rem(2)}>
              <Text className={classes.headerText}>Manufacture Date</Text>
              <Text className={classes.descText}>10/10/2022</Text>
            </Flex>
            <Flex direction={"row"} justify={"space-between"} align={"center"} my={rem(2)}>
              <Text className={classes.headerText}>Leasing Company</Text>
              <Text className={classes.descText}>Cross roads</Text>
            </Flex>
            
            
          </Stack>
        )}
      </Card>
    </Stack>
  );
};

export default VehicleDetails;
