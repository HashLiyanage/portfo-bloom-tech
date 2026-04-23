import React from "react";
import { useStyles } from "./styles";
import { useNavigate } from "react-router-dom";
import { Card, Flex, Grid, Stack, Text, UnstyledButton, rem } from "@mantine/core";
import { _VehicleListCardInfoSection } from "../_VehicleListCardInfoSection";
import { colors } from "../../../../theme";
import { IconFence, IconFiles, IconProgressAlert, IconRoute } from "@tabler/icons-react";
import { DateTime } from "luxon";
import { routes } from "@routes";
import { useAppSelector } from "@store";
import { PoiTypesColor } from "@constants";
interface OwnProps {
  item: IVehicleWithDevice;
  index: number;
  displayIndex: number;
  setScrollIndex: React.Dispatch<React.SetStateAction<number>>;
  toggleLayout: () => void;
  onClick: React.MouseEventHandler<HTMLDivElement>;
}

export const _VehicleListCard: React.FC<OwnProps> = ({
  item,
  index,
  setScrollIndex,
  toggleLayout,
  onClick,
}) => {
  const { classes, cx } = useStyles();
  const navigate = useNavigate();
  const { data: devices } = useAppSelector((state) => state.devices);
  // const server = useSocket(BASE_URL);
  const [hasAlarms, setHasAlarms] = React.useState(false);
  const [vehicleMode, setVehicleMode] = React.useState<string>("idling");
  const [_device, setDevice] = React.useState<IDevice | undefined>(undefined);
  const [isOnline, setIsOnline] = React.useState(false);

  const handleNavigate = (route: string) => {
    toggleLayout();
    navigate(route);
    setScrollIndex(index);
  };

  React.useEffect(() => {
    if (!item) return;
    const dev = devices.rows.find((device) => device.id === item?.device_id);
    setDevice(dev);
    if (!dev) return;
    const gpsTime = DateTime.fromISO(dev.gps_time, { zone: "utc" }).toLocal();
    const minutes = DateTime.now().diff(gpsTime, "minutes").as("minutes");
    const isNowOnline = minutes >= 10 ? false : true;
    setIsOnline((_prev) => isNowOnline);
    let status = "";
    if (item.device?.is_idling && isNowOnline) {
      status = "idling";
    } else if (item.device?.is_ignition && isNowOnline) {
      status = "moving";
    } else if (isNowOnline) {
      status = "parked";
    } else {
      status = "offline";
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
      key={item.id.toString()}
      onClick={onClick}
    >
      <_VehicleListCardInfoSection
        mode="list"
        vehicleMode={vehicleMode}
        index={index}
        item={item}
        status={isOnline ? "online" : "offline"}
        setScrollIndex={setScrollIndex}
        toggleLayout={toggleLayout}
        hasAlarms={hasAlarms}
        setHasAlarms={setHasAlarms}
      />
      <div className={classes.labelButtonsContainer}>
        {/* <UnstyledButton
          className={cx(classes.bottomButton, classes.leftAlign)}
          onClick={(event) => {
            event.stopPropagation();
            handleNavigate(
              routes.vehicles.fences_nav(item.device_id.toString(), item.id.toString())
            );
          }}
        >
          <IconFence stroke={1.3} size={22} color={colors.titleText} />
          <Text fw={"normal"} fs={"normal"} fz={"sm"} ml={rem(4)} className={classes.labelButton}>
            Fences
          </Text>
        </UnstyledButton>
        <UnstyledButton
          className={cx(classes.bottomButton, classes.leftAlign)}
          onClick={(event) => {
            event.stopPropagation();
            handleNavigate(routes.vehicles.trips_nav(item.id.toString()));
          }}
        >
          <IconRoute stroke={1.3} size={22} color={colors.titleText} />
          <Text fw={"normal"} fs={"normal"} fz={"sm"} ml={rem(4)} className={classes.labelButton}>
            Trip
          </Text>
        </UnstyledButton> */}
        <UnstyledButton
          className={cx(classes.bottomButton, classes.leftAlign)}
          onClick={(e) => {
            e.stopPropagation();
            console.log("card");
            navigate(routes.vehicles.on_map_nav(item.id.toString()));
          }}
        >
          <IconRoute stroke={1.3} size={22} color={colors.titleText} />
          <Text fw={"normal"} fs={"normal"} fz={"sm"} ml={rem(4)} className={classes.labelButton}>
            Map
          </Text>
        </UnstyledButton>
        {/* <UnstyledButton
          className={cx(classes.bottomButton, classes.leftAlign)}
          onClick={(event) => {
            event.stopPropagation();
            handleNavigate(routes.reports.reports_nav(item.id.toString()));
          }}
        >
          <IconFiles stroke={1.3} size={22} color={colors.titleText} />
          <Text fw={"normal"} fs={"normal"} fz={"sm"} ml={rem(4)} className={classes.labelButton}>
            Reports
          </Text>
        </UnstyledButton> */}
        <UnstyledButton
          className={cx(classes.bottomButton, classes.rightAlign)}
          onClick={(event) => {
            // event.stopPropagation();
            // handleNavigate(routes.vehicles.req_service_nav(item.id.toString()));
            event.stopPropagation();
            toggleLayout();
            setScrollIndex(index);
            navigate(routes.vehicles.details_nav(item.id.toString()));
          }}
        >
          <IconProgressAlert stroke={1.3} size={22} color={colors.titleText} />
          <Text
            fw={"normal"}
            fs={"normal"}
            fz={"sm"}
            ml={rem(4)}
            mr={"xs"}
            className={classes.labelButton}
          >
            Service Requests
          </Text>
        </UnstyledButton>
      </div>
    </Card>
  );
  // } else {
  //   return <></>;
  // }
};
