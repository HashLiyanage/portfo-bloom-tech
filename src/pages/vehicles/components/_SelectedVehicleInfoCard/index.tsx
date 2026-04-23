import React from "react";
// import { useStyles } from "./styles";
import { Card, Center, Loader, Text, UnstyledButton, rem } from "@mantine/core";
import { _VehicleListCardInfoSection } from "../_VehicleListCardInfoSection";
import { colors } from "@theme";
// import { IconFence, IconFiles, IconProgressAlert, IconRoute } from "@tabler/icons-react";
import { DateTime } from "luxon";
import { routes } from "@routes";
import { IconFence, IconRoute, IconFiles } from "@tabler/icons-react";
import { useStyles } from "./styles";
import { useNavigate } from "react-router-dom";
import { useAppSelector } from "@store";
// import { routes } from "@routes";

interface OwnProps {
  item: IVehicleWithDevice | undefined;
  onClick: () => void;
}

export const _SelectedVehicleInfoCard: React.FC<OwnProps> = ({ item, onClick }) => {
  const { classes, cx } = useStyles();
  const navigate = useNavigate();
  const { data: devices } = useAppSelector((state) => state.devices);
  const [vehicle, setVehicle] = React.useState<IVehicleWithDevice | undefined>(item);
  const [hasAlarms, setHasAlarms] = React.useState(false);
  const [vehicleMode, setVehicleMode] = React.useState<string>("idling");
  const [_device, setDevice] = React.useState<IDevice | undefined>(undefined);
  const [isOnline, setIsOnline] = React.useState(false);

  const handleNavigate = (route: string) => {
    navigate(route);
  };

  React.useEffect(() => {
    if (!item) return;
    console.log("machine card", item);
    setVehicle(item);
  }, [item]);

  React.useEffect(() => {
    if (!item) {
      return;
    }
    const dev = devices.rows.find((device) => device.id === item?.device_id);
    setDevice(dev);
    if (!dev) return;
    const gpsTime = DateTime.fromISO(dev.gps_time, { zone: "utc" }).toLocal();
    const minutes = DateTime.now().diff(gpsTime, "minutes").as("minutes");
    const isNowOnline = minutes >= 10 ? false : true;
    setIsOnline((_prev) => isNowOnline);
    let status = dev?.is_idling ? "idling" : "";
    if (dev?.is_ignition && isNowOnline) {
      status = "moving";
    } else {
      status = "parked";
    }
    setVehicleMode(status);
  }, [devices, item]);

  return (
    <Card
      shadow="sm"
      mb={"xs"}
      px={"sm"}
      py={"xs"}
      radius={"md"}
      onClick={() => {
        onClick();
      }}
    >
      {!vehicle ? (
        <Center>
          <Loader variant="dots" />
        </Center>
      ) : (
        <>
          <_VehicleListCardInfoSection
            mode="info"
            vehicleMode={vehicleMode}
            item={vehicle}
            status={isOnline ? "online" : "offline"}
            hasAlarms={hasAlarms}
            setHasAlarms={setHasAlarms}
          />
          <div className={classes.labelButtonsContainer}>
            {/* <UnstyledButton
              className={cx(classes.bottomButton, classes.leftAlign)}
              onClick={(event) => {
                event.stopPropagation();
                handleNavigate(
                  routes.vehicles.fences_nav(vehicle.device_id.toString(), vehicle.id.toString())
                );
              }}
            >
              <IconFence stroke={1.3} size={22} color={colors.titleText} />
              <Text
                fw={"normal"}
                fs={"normal"}
                fz={"sm"}
                ml={rem(4)}
                className={classes.labelButton}
              >
                Fences
              </Text>
            </UnstyledButton>
            <UnstyledButton
              className={cx(classes.bottomButton, classes.leftAlign)}
              onClick={(event) => {
                event.stopPropagation();
                handleNavigate(routes.vehicles.trips_nav(vehicle.id.toString()));
              }}
            >
              <IconRoute stroke={1.3} size={22} color={colors.titleText} />
              <Text
                fw={"normal"}
                fs={"normal"}
                fz={"sm"}
                ml={rem(4)}
                className={classes.labelButton}
              >
                Trip
              </Text>
            </UnstyledButton> */}
            
            {/* <UnstyledButton
              className={cx(classes.bottomButton, classes.leftAlign)}
              onClick={(event) => {
                event.stopPropagation();
                handleNavigate(routes.reports.reports_nav(vehicle.id.toString()));
              }}
            >
              <IconFiles stroke={1.3} size={22} color={colors.titleText} />
              <Text
                fw={"normal"}
                fs={"normal"}
                fz={"sm"}
                ml={rem(4)}
                className={classes.labelButton}
              >
                Reports
              </Text>
            </UnstyledButton> */}
          </div>
        </>
      )}
    </Card>
  );
};
