import React from "react";
import { useStyles } from "./styles";
import {
  ActionIcon,
  Avatar,
  Badge,
  Flex,
  Group,
  Menu,
  Text,
  rem,
} from "@mantine/core";
import {
  IconInfoSquareRounded,
  IconPencil,
  IconTrash,
} from "@tabler/icons-react";
import { colors } from "@theme";
import { BsThreeDots } from "react-icons/bs";
import { useAuthContext } from "@contexts";
import { useNavigate } from "react-router-dom";
import { routes } from "@routes";
import { openDeleteModalHelper } from "@helpers";
import { notify } from "@utility";
import { deleteVehicle } from "@services";
import { BASE_URL } from "@api";
import { TbBellFilled } from "react-icons/tb";
import styles from "./_VehicleListCardInfoSection.module.css";
import { DAY_MM_DD_YYYY, HH_MM_SS_A, VehicleModeColor } from "@constants";
import { DateTime } from "luxon";
import { selectAlarms, useAppSelector } from "@store";
import { _RecentAlarms } from "./_RecentAlarms";

const resolveImageUrl = (url) => {
  if (!url) {
    return "/car.png";
  }

  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  return `${BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
};

type OwnProps =
  | {
      mode?: "list";
      vehicleMode: string;
      item: IVehicleWithDevice;
      status: "online" | "offline";
      toggleLayout: () => void;
      index: number;
      setScrollIndex: React.Dispatch<React.SetStateAction<number>>;
      hasAlarms: boolean;
      setHasAlarms: React.Dispatch<React.SetStateAction<boolean>>;
    }
  | {
      mode?: "info";
      vehicleMode: string;
      item: IVehicleWithDevice;
      status: "online" | "offline";
      hasAlarms: boolean;
      setHasAlarms: React.Dispatch<React.SetStateAction<boolean>>;
    };
export const _VehicleListCardInfoSection: React.FC<OwnProps> = (props) => {
  const { mode, item, vehicleMode, hasAlarms, setHasAlarms } = props;
  // const vehicleMode =
  //   Object.keys(VehicleModeColor)[Math.floor(Math.random() * Object.keys(VehicleModeColor).length)];
  const { alarms } = useAppSelector(selectAlarms);
  const [top3Alarms, setTop3Alarms] = React.useState<IReduxAlarm[]>([]);

  const vehicleModeColor = VehicleModeColor[vehicleMode][0];
  const { classes, theme } = useStyles({
    mode: mode ? mode : "list",
    vehicleModeColor,
  });
  const navigate = useNavigate();
  const [menuOpened, setMenuOpened] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const {
    state: { token, user },
  } = useAuthContext();
  const normalizedUserType = String(user?.user_type || "")
    .trim()
    .toLowerCase();
  const isSuperAdminUser =
    normalizedUserType === "superadmin" ||
    normalizedUserType === "super admin" ||
    Number(user?.user_type_id) === 6;
  const isCustomerServiceUser =
    normalizedUserType === "services" ||
    normalizedUserType === "customer service" ||
    Number(user?.user_type_id) === 4;
  const canManageVehicle = !isCustomerServiceUser;

  const handleDelete = (
    event: React.MouseEvent<HTMLButtonElement, MouseEvent>,
  ) => {
    event.stopPropagation();
    openDeleteModalHelper({
      theme: theme,
      title: `Delete Truck`,
      loading: isLoading,
      description: (
        <Text fw={"normal"} fs={"normal"} fz={"sm"} color={colors.titleText}>
          Are you sure you want to delete this vehicle? This action is
          destructive and you will have to contact support to restore data.
        </Text>
      ),
      cancelLabel: "Cancel",
      confirmLabel: "Delete Truck",
      onConfirm: onDeleteAlertOk,
      onCancel: () => notify("Delete Truck", "Operation cancelled.", "error"),
    });
  };

  const onDeleteAlertOk = () => {
    if (!token) return;
    setIsLoading(true);
    deleteVehicle(token, item?.id.toString())
      .then((res) => {
        notify(
          "Delete Truck",
          res.message,
          res.success ? "success" : "error",
        );
      })
      .catch((_err) => {
        console.log(_err?.message);
        notify("Error", "An error occurred.", "error");
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  React.useEffect(() => {
    if (!item.device || alarms.length === 0) return;
    if (alarms[0].IMEI === item.device.IMEI) {
      const duration = DateTime.now()
        .diff(DateTime.fromISO(alarms[0].gps_time), "seconds")
        .as("seconds");
      if (duration > 120) return;
      setHasAlarms(true);
      const newArr = [...top3Alarms];
      const newLength = newArr.unshift(alarms[0]);
      if (newLength > 3) newArr.pop();
      setTop3Alarms(newArr);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alarms]);

  console.log("redux alarms", alarms);
  console.log("top 3 alarms", top3Alarms);

  if (mode === "list") {
    const { toggleLayout, index, item, setScrollIndex, status } = props;
    return (
      <div style={{ marginBlockEnd: theme.spacing.xs }}>
        <div className={classes.grayedContainer}>
          <div className={classes.imageWithInfoContainer}>
            <div className={classes.machineImageContainer}>
              <Avatar
                src={resolveImageUrl(item?.picture)}
                radius={item?.picture ? rem(250) : rem(250)}
                size={"xl"}
                styles={
                  item.picture ? undefined : (
                    {
                      root: {
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                      },
                      image: {
                        filter: `invert(33%) sepia(65%) saturate(0%) hue-rotate(253deg) brightness(98%) contrast(88%)`,
                        objectFit: "contain",
                        width: rem(64),
                        height: rem(64),
                      },
                    }
                  )
                }
                className={classes.imgBorder}
              />
              {/* <Badge mt={"md"} color={vehicleModeColor} variant="filled" radius={"sm"} size="sm">
                {vehicleMode}
              </Badge> */}
            </div>
            <div className={classes.infoContainer}>
              <div className={classes.modelAndCountContainer}>
                <div className={classes.minorDetailsWithCount}>
                  <Text
                    style={{ fontSize: "12px" }}
                    fz={"md"}
                    color={colors.titleText}
                  >
                    Reg No. {item?.reg_no}
                  </Text>
                  <Text style={{ fontSize: "12px" }} color={colors.titleText}>
                    Color: {item?.color || "N/A"}
                  </Text>
                  <Text style={{ fontSize: "12px" }} color={colors.titleText}>
                    Make: {item?.make || "N/A"}
                  </Text>
                  <Text style={{ fontSize: "12px" }} color={colors.titleText}>
                    Model: {item?.model || "N/A"}
                  </Text>
                  <Text style={{ fontSize: "12px" }} color={colors.titleText}>
                    Year: {item?.year || "N/A"}
                  </Text>
                  {/* <ActionIcon
                      variant="transparent"
                      onClick={(event) => {
                        event.stopPropagation();
                        props?.toggleLayout();
                        setScrollIndex(index);
                        navigate(routes.vehicles.details_nav(item.id.toString()));
                      }}
                    >
                      <IconInfoSquareRounded size={22} stroke={1.3} color={colors.titleText} />
                    </ActionIcon> */}

                  {/* <Text fw={"normal"} fs={"normal"} fz={"sm"} color={colors.titleText}>
                    {item?.make || "N/A"}-{item?.model || "N/A"}-{item.year || "N/A"}
                  </Text> */}
                </div>
                <Group
                  position="right"
                  align="flex-start"
                  spacing={0}
                  m={0}
                  p={0}
                >
                  <Flex direction={"column"} align={"flex-end"}>
                    {canManageVehicle && (
                      <Menu
                        shadow="md"
                        radius="md"
                        width={200}
                        withinPortal
                        withArrow
                        opened={menuOpened}
                        onChange={(value) => {
                          setMenuOpened(value);
                        }}
                      >
                        <Menu.Target>
                          <ActionIcon onClick={(e) => e.stopPropagation()}>
                            <BsThreeDots size={22} color={colors.titleText} />
                          </ActionIcon>
                        </Menu.Target>

                        <Menu.Dropdown>
                          <Menu.Label>Actions</Menu.Label>
                          <Menu.Item
                            icon={
                              <IconPencil
                                size={18}
                                stroke={1.3}
                                color={colors.titleText}
                              />
                            }
                            component="button"
                            onClick={(event) => {
                              event?.stopPropagation();
                              setScrollIndex(index);
                              toggleLayout();
                              navigate(
                                routes.vehicles.edit_nav(item?.id.toString()),
                              );
                            }}
                          >
                            <Text
                              fw={"normal"}
                              fs={"normal"}
                              fz={"sm"}
                              color={colors.titleText}
                            >
                              Edit
                            </Text>
                          </Menu.Item>
                          {isSuperAdminUser && (
                            <Menu.Item
                              color="red"
                              icon={<IconTrash size={18} stroke={1.3} />}
                              component="button"
                              onClick={(event) => {
                                event?.stopPropagation();
                                setScrollIndex(index);
                                handleDelete(event);
                              }}
                            >
                              <Text fw={"normal"} fs={"normal"} fz={"sm"}>
                                Delete
                              </Text>
                            </Menu.Item>
                          )}
                        </Menu.Dropdown>
                      </Menu>
                    )}
                    {/* <Text fw={"normal"} fs={"normal"} fz={"sm"} color={colors.titleText}>
                      {DateTime.fromISO(
                        item?.device?.gps_time ? item?.device?.gps_time : item?.updatedAt,
                        { zone: "utc" }
                      )
                        .toLocal()
                        .toFormat(DAY_MM_DD_YYYY)}
                    </Text>
                    <Text fw={"normal"} fs={"normal"} fz={"sm"} color={colors.titleText}>
                      {DateTime.fromISO(
                        item?.device?.gps_time ? item?.device?.gps_time : item?.updatedAt,
                        { zone: "utc" }
                      )
                        .toLocal()
                        .toFormat(HH_MM_SS_A)}
                    </Text> */}
                  </Flex>
                </Group>
              </div>
              {/* <Flex direction={"row"} justify={"space-between"} align={"center"}> */}
              {/* <Badge
                  color={status === "online" ? "green" : "red"}
                  bg={colors.white}
                  variant="light"
                  styles={{
                    leftSection: {
                      display: "flex",
                      flexDirection: "row",
                      justifyContent: "center",
                      alignItems: "center",
                    },
                    inner: {
                      textTransform: "capitalize",
                    },
                  }}
                  leftSection={
                    <div
                      className={styles.status}
                      style={{
                        width: rem(6),
                        height: rem(6),
                        backgroundColor: status === "offline" ? colors.error : colors.primary,
                        borderRadius: rem(50),
                      }}
                    />
                  }
                >
                  {status=='online'?'Available':'Unavailable'}
                </Badge> */}
              {/* <Flex direction={"row"} align={"center"} justify={"flex-start"}>
                  <_RecentAlarms
                    alarms={top3Alarms}
                    hasAlarms={hasAlarms}
                    setHasAlarms={setHasAlarms}
                  />
                  <ActionIcon
                    variant="transparent"
                    onClick={(event) => {
                      event.stopPropagation();
                      setScrollIndex(index);
                      toggleLayout();
                      setHasAlarms(false);
                    }}
                  >
                    <TbBellFilled
                      size={22}
                      color={hasAlarms ? colors.error : colors.titleText}
                      className={hasAlarms ? styles.alarm : ""}
                    />
                  </ActionIcon>
                  <Text fw={"normal"} fs={"normal"} fz={"sm"} color={colors.titleText}>
                    Alarms
                  </Text>
                </Flex> */}
              {/* </Flex> */}
            </div>
          </div>
        </div>
      </div>
    );
  } else {
    const { item, status } = props;
    return (
      <div style={{ marginBlockEnd: theme.spacing.xs }}>
        <div className={classes.grayedContainer}>
          <div className={classes.imageWithInfoContainer}>
            <div className={classes.machineImageContainer}>
              <Avatar
                src={resolveImageUrl(item?.picture)}
                radius={item?.picture ? rem(250) : rem(250)}
                size={"xl"}
                styles={
                  item.picture ? undefined : (
                    {
                      root: {
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                      },
                      image: {
                        filter: `invert(33%) sepia(65%) saturate(0%) hue-rotate(253deg) brightness(98%) contrast(88%)`,
                        objectFit: "contain",
                        width: rem(64),
                        height: rem(64),
                      },
                    }
                  )
                }
                className={classes.imgBorder}
              />

              <Badge
                mt={"md"}
                color={vehicleModeColor}
                variant="filled"
                radius={"sm"}
                size="sm"
              >
                {vehicleMode}
              </Badge>
            </div>
            <div className={classes.infoContainer}>
              <div className={classes.modelAndCountContainer}>
                <div className={classes.minorDetailsWithCount}>
                  <Flex
                    direction={"row"}
                    align={"center"}
                    justify={"space-between"}
                    w={"100%"}
                  >
                    <Text fw={"bold"} fs={"normal"} color={colors.titleText}>
                      {item?.reg_no}
                    </Text>
                    <Text
                      fw={"normal"}
                      fs={"normal"}
                      fz={"sm"}
                      color={colors.titleText}
                    >
                      {DateTime.fromISO(
                        item?.device?.gps_time ?
                          item?.device?.gps_time
                        : item?.updatedAt,
                        { zone: "utc" },
                      )
                        .toLocal()
                        .toFormat(DAY_MM_DD_YYYY)}
                    </Text>
                  </Flex>
                  <Flex direction={"row"} justify={"space-between"} w={"100%"}>
                    <Text
                      fw={"normal"}
                      fs={"normal"}
                      fz={"sm"}
                      color={colors.titleText}
                    >
                      {item?.device?.IMEI || "N/A"}
                    </Text>
                    <Text
                      fw={"normal"}
                      fs={"normal"}
                      fz={"sm"}
                      color={colors.titleText}
                    >
                      {DateTime.fromISO(
                        item?.device?.gps_time ?
                          item?.device?.gps_time
                        : item?.updatedAt,
                        { zone: "utc" },
                      )
                        .toLocal()
                        .toFormat(HH_MM_SS_A)}
                    </Text>
                  </Flex>
                  <Text
                    fw={"normal"}
                    fs={"normal"}
                    fz={"sm"}
                    color={colors.titleText}
                  >
                    {item?.make || "N/A"}-{item?.model || "N/A"}-
                    {item.year || "N/A"}
                  </Text>
                </div>
              </div>
              <Flex
                direction={"row"}
                justify={"space-between"}
                align={"center"}
              >
                <Badge
                  color={status === "online" ? "green" : "red"}
                  bg={colors.white}
                  variant="light"
                  styles={{
                    leftSection: {
                      display: "flex",
                      flexDirection: "row",
                      justifyContent: "center",
                      alignItems: "center",
                    },
                    inner: {
                      textTransform: "capitalize",
                    },
                  }}
                  leftSection={
                    <div
                      className={styles.status}
                      style={{
                        width: rem(6),
                        height: rem(6),
                        backgroundColor:
                          status === "online" ? colors.primary : colors.error,
                        borderRadius: rem(50),
                      }}
                    />
                  }
                >
                  {status == "online" ? "Available" : "Unavailable"}
                </Badge>
                <Flex direction={"row"} align={"center"} justify={"flex-start"}>
                  <_RecentAlarms
                    alarms={top3Alarms}
                    hasAlarms={hasAlarms}
                    setHasAlarms={setHasAlarms}
                  />
                  <ActionIcon
                    variant="transparent"
                    onClick={(event) => {
                      event.stopPropagation();
                      setHasAlarms(false);
                    }}
                  >
                    <TbBellFilled
                      size={22}
                      color={hasAlarms ? colors.error : colors.titleText}
                      className={hasAlarms ? styles.alarm : ""}
                    />
                  </ActionIcon>
                  <Text
                    fw={"normal"}
                    fs={"normal"}
                    fz={"sm"}
                    color={colors.titleText}
                  >
                    Alarms
                  </Text>
                </Flex>
              </Flex>
            </div>
          </div>
        </div>
      </div>
    );
  }
};
