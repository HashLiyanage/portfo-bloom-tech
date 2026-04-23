import React from "react";
import { useStyles } from "./styles";
import {
  ActionIcon,
  Badge,
  Card,
  Flex,
  Group,
  Image,
  Menu,
  Text,
  rem,
} from "@mantine/core";
import { images } from "@markers";
import { deletePoi } from "@services";
import { notify } from "@utility";
import { useAuthContext } from "@contexts";
import { openDeleteModalHelper } from "@helpers";
import { colors, theme as appTheme } from "@theme";
import { IconHome, IconMapPin, IconPencil, IconPlus, IconTrash } from "@tabler/icons-react";
import { BsThreeDots } from "react-icons/bs";

interface OwnProps {
  poi: IPOI;
  goToPoi: (lat: number, lng: number) => void;
  fetchPois: () => void;
  onEdit?: (poi: IPOI) => void;
  onCreate?: () => void;
}

const _PoiListCard: React.FC<OwnProps> = ({ poi, goToPoi, fetchPois, onEdit, onCreate }) => {
  const { classes, theme } = useStyles();
  const {
    state: { token },
  } = useAuthContext();
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [menuOpened, setMenuOpened] = React.useState(false);

  const handleDelete = (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    event.stopPropagation();
    openDeleteModalHelper({
      theme: theme,
      title: `Delete Poi`,
      loading: isLoading,
      description: (
        <Text fw={"normal"} fs={"normal"} fz={"sm"} color={colors.titleText}>
          Are you sure you want to delete this Poi?
        </Text>
      ),
      cancelLabel: "Cancel",
      confirmLabel: "Delete Poi",
      onConfirm: onDeleteAlertOk,
      onCancel: () => notify("Delete Poi", "Operation canceled!", "error"),
    });
  };

  const onDeleteAlertOk = () => {
    setIsLoading(true);
    deletePoi(token, poi.id.toString())
      .then((res) => {
        notify("Poi", res?.message || "", res?.success ? "success" : "error");
      })
      .catch((_err) => {
        notify("Poi", "An error occurred", "error");
      })
      .finally(() => {
        fetchPois();
        setIsLoading(false);
      });
  };

  const formatLatLng = (value: string): string => {
    const parsedValue = parseFloat(value);
    if (isNaN(parsedValue)) {
      return value;
    }
    return parsedValue.toFixed(6);
  };

  return (
    <Card
      shadow="sm"
      mb={"xs"}
      px={"sm"}
      py={"sm"}
      radius={"md"}
      onClick={() => {
        const lat = parseFloat(poi.latitude);
        const lng = parseFloat(poi.longitude);
        goToPoi(lat, lng);
      }}
    >
      <Flex direction={"column"} align={"flex-start"} columnGap={"sm"}>
        <Flex direction={"row"} justify={"space-between"} w={"100%"}>
          <Image
            src={images[`${poi.marker_shape}-${poi.color}`]}
            alt={poi.poi_name}
            width={appTheme.img.size.sm.width}
            height={appTheme.img.size.sm.height}
          />
          <Flex direction={"column"} justify={"flex-start"} align={"flex-end"}>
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
                  {onCreate && (
                    <Menu.Item
                      icon={<IconPlus size={18} stroke={1.3} color={colors.titleText} />}
                      component="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        onCreate();
                      }}
                    >
                      <Text fw={"normal"} fs={"normal"} fz={"sm"} color={colors.titleText}>
                        Create POI
                      </Text>
                    </Menu.Item>
                  )}
                  {onEdit && (
                    <Menu.Item
                      icon={<IconPencil size={18} stroke={1.3} color={colors.titleText} />}
                      component="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        onEdit(poi);
                      }}
                    >
                      <Text fw={"normal"} fs={"normal"} fz={"sm"} color={colors.titleText}>
                        Edit
                      </Text>
                    </Menu.Item>
                  )}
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
            <Badge color={poi.poi_type === 1 ? "red" : "green"} variant="outline">
              {poi.poi_type === 1 ? "private" : "business"}
            </Badge>
          </Flex>
        </Flex>

        <Flex direction={"column"} w={"100%"} rowGap={rem(6)}>
          <Flex direction={"row"} justify={"space-between"}>
            <Text className={classes.lead} fz={rem(18)}>
              {poi.poi_name}
            </Text>
          </Flex>
          <Flex direction={"row"} align={"center"}>
            <IconMapPin size={18} color={colors.titleText} stroke={1.4} />
            <Text className={classes.descText} ml={"xs"}>
              {formatLatLng(poi.latitude) || "N/A"}, {formatLatLng(poi.longitude) || "N/A"}
            </Text>
          </Flex>
          <Flex>
            <IconHome size={18} color={colors.titleText} stroke={1.4} />
            <Text className={classes.descText} ml={"xs"}>
              {poi.address || "N/A"}
            </Text>
          </Flex>
        </Flex>
      </Flex>
    </Card>
  );
};

export { _PoiListCard };
