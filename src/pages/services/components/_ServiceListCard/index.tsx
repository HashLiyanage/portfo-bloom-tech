import {
  ActionIcon,
  Avatar,
  Badge,
  Card,
  Flex,
  Menu,
  Modal,
  Radio,
  ScrollArea,
  Text,
} from "@mantine/core";
import React from "react";
import { useStyles } from "./styles";
import { BASE_URL } from "@api";
import { IconReload, IconTrash } from "@tabler/icons-react";
import { modalOverlayPropsHelper, openDeleteModalHelper } from "@helpers";
import { notify } from "@utility";
import { useNavigate } from "react-router";
import { deleteService, updateServiceStatus } from "@services";
import { routes } from "@routes";
import { DateTime } from "luxon";
import { BsThreeDots } from "react-icons/bs";
import { colors } from "@theme";
import { useAuthContext } from "@contexts";
import { serviceColors } from "@constants";
import { useAppDispatch, useAppSelector } from "@store";
import { fetchServices } from "@thunks";

interface OwnProps {
  item: IService;
}

const _ServiceListCard: React.FC<OwnProps> = ({ item }) => {
  const { classes, theme } = useStyles();
  const dispatch = useAppDispatch();
  const { data: serviceStatusList } = useAppSelector((state) => state.serviceStatusList);
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [menuOpened, setMenuOpened] = React.useState(false);
  const navigate = useNavigate();
  const {
    state: { token, isAdmin },
  } = useAuthContext();
  const [visible, setVisible] = React.useState<boolean>(false);
  const [selectedFilter, setSelectedFilter] = React.useState<string>(item.status_id.toString());

  const showUpdateStatusModal = () => {
    setVisible(true);
  };
  const hideUpdateStatusModal = () => setVisible(false);

  const handleDelete = (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    event.stopPropagation();
    openDeleteModalHelper({
      theme: theme,
      title: `Delete Service`,
      loading: isLoading,
      description: (
        <Text fw={"normal"} fs={"normal"} fz={"sm"} color={colors.titleText}>
          Are you sure you want to delete this Service? This action is destructive and you will have
          to contact support to restore data.
        </Text>
      ),
      cancelLabel: "Cancel",
      confirmLabel: "Delete Service",
      onConfirm: onDeleteAlertOk,
      onCancel: () => notify("Delete Service", "Operation canceled!", "error"),
    });
  };

  const updateStatus = async (statusId: string) => {
    updateServiceStatus(token, {
      id: item.id,
      status_id: parseInt(statusId, 10),
    })
      .then((res) => {
        console.log(res);
        notify("Service Status", res.message, res.success ? "success" : "error");
        dispatch(fetchServices(token));
      })
      .catch((_err) => {
        notify("Service Status", "An error occurred", "error");
      });
  };

  const onDeleteAlertOk = () => {
    if (!token) return;
    setIsLoading(true);
    deleteService(token, item.id)
      .then((res) => {
        notify("Delete Service", res?.message, res?.success ? "success" : "error");
        dispatch(fetchServices(token));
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
      radius={"md"}
      shadow="md"
      mb={"xs"}
      key={item.id.toString()}
      onClick={() =>
        navigate(routes.services.details_nav(item.id.toString()), {
          state: {
            service: item,
          },
        })
      }
    >
      <div>
        <Modal
          centered
          radius="md"
          opened={visible}
          onClose={hideUpdateStatusModal}
          title="User Type Filter"
          scrollAreaComponent={ScrollArea.Autosize}
          withinPortal
          withOverlay
          overlayProps={modalOverlayPropsHelper(theme)}
        >
          <Radio.Group
            value={selectedFilter}
            onChange={(value) => {
              // console.log(value);
              updateStatus(value);
              setSelectedFilter(value);
              hideUpdateStatusModal();
            }}
            name="userFilter"
            defaultValue="7"
          >
            <div className={classes.radioContainer}>
              {serviceStatusList.map((value) => {
                return <Radio value={value.id.toString()} label={value.status_name} />;
              })}
            </div>
          </Radio.Group>
        </Modal>
        <Flex direction={"row"} sx={{ flex: 1 }}>
          <Flex direction="column" sx={{ flex: 1 }}>
            {item?.pictures && item.pictures?.length > 0 ? (
              <Avatar size={50} src={`${BASE_URL}${item?.pictures[0]}`} radius={30} />
            ) : (
              <Avatar size={50} src={"/user.png"} radius={30} />
            )}
            <div>
              <Text className={classes.lead} mt={8}>
                {item?.id}
              </Text>
              <Text fz="sm" fw={400} c={"dimmed"}>
                {item?.createdAt
                  ? DateTime.fromISO(item.createdAt)
                      .toUTC()
                      .toLocaleString(DateTime.DATETIME_MED_WITH_WEEKDAY)
                  : "N/A"}
              </Text>
            </div>
            <Text fz="sm" c="dimmed">
              Type: {item.type_name}
            </Text>
            <Text fz="sm" fw={400} c={"dimmed"}>
              Description: {item.description}
            </Text>
          </Flex>
          <Flex direction={"column"} justify={"flex-start"} align={"flex-end"} sx={{ flex: 1 }}>
            {isAdmin && (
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
                    color={colors.titleText}
                    icon={<IconReload size={18} stroke={1.3} />}
                    component="button"
                    onClick={(event) => {
                      event?.stopPropagation();
                      showUpdateStatusModal();
                    }}
                  >
                    <Text fw={"normal"} fs={"normal"} fz={"sm"}>
                      Update Status
                    </Text>
                  </Menu.Item>
                  <Menu.Item
                    color="red"
                    icon={<IconTrash size={18} stroke={1.3} />}
                    component="button"
                    onClick={(event) => {
                      event?.stopPropagation();
                      handleDelete(event);
                    }}
                  >
                    <Text fw={"normal"} fs={"normal"} fz={"sm"}>
                      Delete
                    </Text>
                  </Menu.Item>
                </Menu.Dropdown>
              </Menu>
              // <ActionIcon variant="transparent" onClick={handleDelete}>
              //   <IconTrash size={18} stroke={1.2}/>
              // </ActionIcon>
            )}
            <Badge
              // mt={rem(93)}
              color={serviceColors[item.status]}
              variant={theme.colorScheme === "dark" ? "light" : "outline"}
            >
              {item.status}
            </Badge>
          </Flex>
        </Flex>
      </div>
    </Card>
  );
};

export { _ServiceListCard };
