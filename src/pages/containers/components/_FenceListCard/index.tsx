import React from "react";
import { useStyles } from "./styles";
import { ActionIcon, Card, Flex, Group, Menu, Text, rem } from "@mantine/core";
import { IconCircle, IconTrash } from "@tabler/icons-react";
import { colors } from "@theme";
import { BsThreeDots } from "react-icons/bs";
import { openDeleteModalHelper } from "@helpers";
import { notify } from "@utility";
import { deleteGeoFence } from "@services";
import { useAuthContext } from "@contexts";

interface OwnProps {
  circle: ICircle;
  fetchGeoFences: () => void;
  editFence: (fenceId: number, name: string) => void;
  handleGoToFence: (lat: number, lng: number) => void;
}

const _FenceListCard: React.FC<OwnProps> = ({
  circle,
  fetchGeoFences,
  handleGoToFence,
}) => {
  const { theme } = useStyles();
  const {
    state: { token },
  } = useAuthContext();
  const [menuOpened, setMenuOpened] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);

  const handleDelete = (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    event.stopPropagation();
    openDeleteModalHelper({
      theme: theme,
      title: `Delete Fence`,
      loading: isLoading,
      description: (
        <Text fw={"normal"} fs={"normal"} fz={"sm"} color={colors.titleText}>
          Are you sure you want to delete this Fence?
        </Text>
      ),
      cancelLabel: "Cancel",
      confirmLabel: "Delete Fence",
      onConfirm: onDeleteAlertOk,
      onCancel: () => notify("Delete Fence", "Operation canceled!", "error"),
    });
  };

  const onDeleteAlertOk = () => {
    if (!token) return;
    setIsLoading(true);
    deleteGeoFence(token, circle.id.toString())
      .then((res) => {
        notify("Fences", res?.message || "", res.success ? "success" : "error");
        if (res.success) {
          fetchGeoFences();
        }
      })
      .catch((_err) => {
        console.log(_err?.message);
        notify("Error", "An error occurred", "error");
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  return (
    <Card
      shadow="sm"
      mb={"xs"}
      px={"sm"}
      py={"xs"}
      key={circle.id.toString()}
      radius={"md"}
      onClick={() => handleGoToFence(circle.center.latitude, circle.center.longitude)}
    >
      <Flex direction={"row"} columnGap={theme.spacing.xs} justify={"space-between"}>
        <Group position="left">
          <IconCircle size={rem(22)} stroke={1.3} color={colors.titleText} />
          <Text fw={600} fs={"normal"} fz={"sm"} color={colors.titleText}>
            {circle?.name}
          </Text>
        </Group>
        <Group position="right" align="flex-start" spacing={0} m={0} p={0}>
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
              {/* <Menu.Item
                icon={<IconPencil size={18} stroke={1.3} color={colors.titleText} />}
                component="button"
                onClick={(event) => {
                  event?.stopPropagation();
                  editFence(circle.id, circle.name);
                }}
              >
                <Text fw={"normal"} fs={"normal"} fz={"sm"} color={colors.titleText}>
                  Edit
                </Text>
              </Menu.Item> */}
              <Menu.Item
                color="red"
                icon={<IconTrash size={18} stroke={1.3} />}
                component="button"
                onClick={handleDelete}
              >
                <Text fw={"normal"} fs={"normal"} fz={"sm"}>
                  Delete
                </Text>
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </Group>
      </Flex>
    </Card>
  );
};

export { _FenceListCard };
