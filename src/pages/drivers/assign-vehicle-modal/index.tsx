import React from "react";
import { useStyles } from "./styles";
import { Modal, Group, Input, Text, Loader, ActionIcon, ScrollArea } from "@mantine/core";
import { useAuthContext } from "@contexts";
import { IconChecks, IconSearch } from "@tabler/icons-react";
import { assignVehicles, getAssignedVehicles, getVehicleList } from "@services";
import { notify } from "@utility";
import { _CheckboxMachineCard } from "../components";
import { modalOverlayPropsHelper } from "@helpers";

interface OwnProps {
  opened: boolean;
  onClose: () => void;
  title: string;
  driver: IDriver | undefined;
  setUser: React.Dispatch<React.SetStateAction<IDriver | undefined>>;
}

export const _AssignMachinesModal: React.FC<OwnProps> = ({
  onClose,
  opened,
  title,
  driver,
}) => {
  const { classes, theme } = useStyles();
  const {
    state: { token },
  } = useAuthContext();
  const [spinnerLoading, setSpinnerLoading] = React.useState(false);
  const [isFetching, setIsFetching] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [vehicles, setVehicles] = React.useState<IVehicle[]>([]);
  const [searchedVehicles, setSearchedVehicles] = React.useState<IVehicle[]>([]);
  const [assignedVehicles, setAssignedVehicles] = React.useState<number[]>([]);

  const onChangeSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    const fDevs = vehicles.filter(
      (value) => value?.model?.includes(e.target.value) || value?.reg_no?.includes(e.target.value)
    );
    setSearchedVehicles(fDevs);
  };

  const assignVehicle = React.useCallback((vehicleId: number, contains: boolean) => {
    setAssignedVehicles((prev) => {
      if (contains) {
        const arr = [...prev];
        const index = arr.findIndex((value) => value === vehicleId);
        arr.splice(index, 1);
        return arr;
      } else {
        const arr = [...prev, vehicleId];
        console.log("assign machine function", arr);
        return arr;
      }
    });
  }, []);

  const fetchVehicles = React.useCallback(
    (withLoader = true) => {
      setIsFetching(withLoader);
      getVehicleList(token)
        .then((res) => {
          if (res.success) {
            setVehicles(res.data.rows);
          }
        })
        .catch((_err) => {
          console.log(_err?.message);
          notify("Vehicles", "An error occurred", "error");
        })
        .finally(() => {
          setIsFetching(false);
        });
    },
    [token]
  );
  React.useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  React.useEffect(() => {
    if (!vehicles) return;
    setSearchedVehicles(vehicles);
    // console.log("devices ctx to list", devices.length);
    return () => {};
  }, [vehicles]);

  React.useEffect(() => {
    if (!driver || !token) {
      return;
    }
    setIsFetching(true);
    getAssignedVehicles(token, driver?.id.toString())
      .then((res) => {
        if (res.success) {
          const unique = res.data.map((value) => value.vehicle_id);
          setAssignedVehicles(unique);
        }
      })
      .catch((_err) => {
        console.log(_err?.message);
        notify("Error", "An error occurred", "error");
      })
      .finally(() => {
        setIsFetching(false);
      });
  }, [driver, token]);

  const handleConfirmAssignedVehicles = () => {
    setSpinnerLoading(true);
    assignVehicles(token, {
      driver_id: driver?.id || 0,
      vehicle_ids: assignedVehicles,
    })
      .then((res) => {
        notify("Assign Vehicles", res?.message, res?.success ? "success" : "error");
        if (res.success) {
          onClose();
        }
      })
      .catch((err) => {
        console.log(err?.message);
        notify("Error", "An error occurred", "error");
      })
      .finally(() => {
        setSpinnerLoading(false);
      });
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Text fw={"bold"} fz={"lg"} align="center">
          {title}
        </Text>
      }
      radius={"md"}
      size={"md"}
      // overlayProps={{
      //   color:
      //     theme.colorScheme === "dark"
      //       ? theme.colors.dark[9]
      //       : theme.colors.gray[2],
      //   opacity: 0.55,
      //   blur: 3,
      // }}
      overlayProps={modalOverlayPropsHelper(theme)}
      scrollAreaComponent={ScrollArea.Autosize}
    >
      <Group position="left" spacing={"sm"} className={classes.searchContainer}>
        <Input
          radius={"md"}
          icon={<IconSearch />}
          value={searchQuery}
          onChange={onChangeSearch}
          className={classes.searchInput}
        />
        <ActionIcon
          loading={spinnerLoading}
          variant="filled"
          radius={"md"}
          size={"2.2rem"}
          color={theme.primaryColor}
          onClick={handleConfirmAssignedVehicles}
        >
          <IconChecks size="1.3rem" />
        </ActionIcon>
      </Group>
      <>
        {isFetching ? (
          <Loader variant="dots" />
        ) : (
          <>
            {searchedVehicles ? (
              searchedVehicles.map((item) => {
                const isAssigned = assignedVehicles.includes(item.id);
                return (
                  <_CheckboxMachineCard
                    key={item.id.toString()}
                    checked={isAssigned}
                    assignVehicle={assignVehicle}
                    vehicle={item}
                  />
                );
              })
            ) : (
              <Text>No Machines!</Text>
            )}
          </>
        )}
      </>
    </Modal>
  );
};
