import React, { useState } from "react";
import { useStyles } from "./styles";
import { ActionIcon, Avatar, Badge, Flex, Group, Menu, Modal, Stack, Table, Text, rem } from "@mantine/core";
import { IconInfoSquareRounded, IconPencil, IconTrash } from "@tabler/icons-react";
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

type OwnProps =
  | {
    mode?: "list";
    vehicleMode: string;
    item: IVehicleWithDevice;
    status: "ready" | "not_ready";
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
    status: "ready" | "not_ready";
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
  const { classes, theme } = useStyles({ mode: mode ? mode : "list", vehicleModeColor });
  const navigate = useNavigate();
  const [menuOpened, setMenuOpened] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const {
    state: { token, isAdmin },
  } = useAuthContext();

  const handleDelete = (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    event.stopPropagation();
    openDeleteModalHelper({
      theme: theme,
      title: `Delete Machine`,
      loading: isLoading,
      description: (
        <Text fw={"normal"} fs={"normal"} fz={"sm"} color={colors.titleText}>
          Are you sure you want to delete this machine? This action is destructive and you will have
          to contact support to restore data.
        </Text>
      ),
      cancelLabel: "Cancel",
      confirmLabel: "Delete Machine",
      onConfirm: onDeleteAlertOk,
      onCancel: () => notify("Delete Machine", "Operation cancelled.", "error"),
    });
  };

  const onDeleteAlertOk = () => {
    if (!token) return;
    setIsLoading(true);
    deleteVehicle(token, item?.id.toString())
      .then((res) => {
        notify("Delete Machine", res.message, res.success ? "success" : "error");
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

  

  // Table rows showing less info



  return (
    <>
      
          
      
          

      {/* Modal showing full details */}
      
    </>
  );


};
