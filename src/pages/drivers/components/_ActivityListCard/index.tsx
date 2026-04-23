import { Card, Flex, Stack, Text } from "@mantine/core";
import React from "react";
import { useStyles } from "./styles";
import { useNavigate } from "react-router";
import { routes } from "@routes";
import { DateTime } from "luxon";
import { DAY_MM_DD_YYYY } from "@constants";

interface OwnProps {
  item: IDriverActivity;
}

const _ActivityListCard: React.FC<OwnProps> = ({ item }) => {
  const { classes } = useStyles();
  // const [isLoading, setIsLoading] = React.useState<boolean>(false);
  // const [menuOpened, setMenuOpened] = React.useState(false);
  const navigate = useNavigate();

  // const handleDelete = (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
  //   event.stopPropagation();
  //   openDeleteModalHelper({
  //     theme: theme,
  //     title: `Delete Account`,
  //     loading: isLoading,
  //     description: (
  //       <Text fw={"normal"} fs={"normal"} fz={"sm"} color={colors.titleText}>
  //         Are you sure you want to delete this account? This action is destructive and you will have
  //         to contact support to restore your data.
  //       </Text>
  //     ),
  //     cancelLabel: "Cancel",
  //     confirmLabel: "Delete Account",
  //     onConfirm: onDeleteAlertOk,
  //     onCancel: () => notify("Delete Account", "Operation canceled!", "error"),
  //   });
  // };

  // const onDeleteAlertOk = () => {
  //   if (!token) return;
  //   setIsLoading(true);
  //   deleteDriver(token, item.id.toString())
  //     .then((res) => {
  //       if (res.success) {
  //         notify("Delete Driver", res.message, "success");
  //       } else {
  //         notify("Delete Driver", "Unsuccessful", "error");
  //       }
  //     })
  //     .catch((_err) => {
  //       console.log(_err?.message);
  //       notify("Delete Driver", "An error occurred", "error");
  //     })
  //     .finally(() => {
  //       setIsLoading(false);
  //     });
  // };

  return (
    <Card
      mb={"xs"}
      radius={"md"}
      shadow="md"
      key={item.id.toString()}
      onClick={() => navigate(routes.drivers.details_nav(item.id.toString()))}
    >
      <Stack>
        <Flex direction={"row"} justify={"space-between"} align={"center"}>
          <Text className={classes.headerText}>Event Type</Text>
          <Text className={classes.descText}>{item?.EventType.name || "N/A"}</Text>
        </Flex>
        <Flex direction={"row"} justify={"space-between"} align={"center"}>
          <Text className={classes.headerText}>Date/Time</Text>
          <Text className={classes.descText}>
            {DateTime.fromISO(item?.behavior_date, { zone: "utc" }).toFormat(DAY_MM_DD_YYYY) ||
              "N/A"}
          </Text>
        </Flex>
        <Flex direction={"row"} justify={"space-between"} align={"center"}>
          <Text className={classes.headerText}>Description</Text>
          <Text className={classes.descText}>{item?.description || "N/A"}</Text>
        </Flex>
      </Stack>
    </Card>
  );
};

export { _ActivityListCard };
