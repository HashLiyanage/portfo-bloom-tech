import {
  ActionIcon,
  Avatar,
  Badge,
  Card,
  Flex,
  Menu,
  Text,
} from "@mantine/core";
import React from "react";
import { useStyles } from "./styles";
import { BASE_URL } from "@api";
import { IconActivity, IconPencil, IconTrash } from "@tabler/icons-react";
import { openDeleteModalHelper } from "../../../../helpers";
import { notify } from "../../../../utils/notifications";
import { useNavigate } from "react-router";
import { deleteDriver } from "@services";
import { routes } from "@routes";
import { BsThreeDots } from "react-icons/bs";
import { colors } from "@theme";
import { useAuthContext } from "@contexts";

interface OwnProps {
  item: IDriver;
}

const _DriverListCard: React.FC = ({ item }) => {
  const { classes, theme } = useStyles();
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [menuOpened, setMenuOpened] = React.useState(false);
  const navigate = useNavigate();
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
  const canManageDriver = !isCustomerServiceUser;
  const driverPicture =
    item?.picture ?
      /^https?:\/\//i.test(item.picture) ? item.picture
      : `${BASE_URL}${item.picture.startsWith("/") ? item.picture : `/${item.picture}`}`
    : "/user.png";

  const handleDelete = (
    event: React.MouseEvent<HTMLButtonElement, MouseEvent>,
  ) => {
    event.stopPropagation();
    openDeleteModalHelper({
      theme: theme,
      title: `Delete Account`,
      loading: isLoading,
      description: (
        <Text fw={"normal"} fs={"normal"} fz={"sm"} color={colors.titleText}>
          Are you sure you want to delete this account? This action is
          destructive and you will have to contact support to restore your data.
        </Text>
      ),
      cancelLabel: "Cancel",
      confirmLabel: "Delete Account",
      onConfirm: onDeleteAlertOk,
      onCancel: () => notify("Delete Account", "Operation canceled!", "error"),
    });
  };

  const onDeleteAlertOk = () => {
    if (!token) return;
    setIsLoading(true);
    deleteDriver(token, item.id.toString())
      .then((res) => {
        if (res.success) {
          notify("Delete Driver", res.message, "success");
        } else {
          notify("Delete Driver", "Unsuccessful", "error");
        }
      })
      .catch((_err) => {
        console.log(_err?.message);
        notify("Delete Driver", "An error occurred", "error");
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  return (
    <Card
      mb={"xs"}
      radius={"md"}
      shadow="md"
      key={item.id.toString()}
      onClick={() => navigate(routes.drivers.details_nav(item.id.toString()))}
    >
      <div>
        <Flex direction={"row"} sx={{ flex: 1 }}>
          <Flex direction={"column"} sx={{ flex: 1 }}>
            <Flex direction="column" align="flex-start">
              <Avatar
                size={50}
                src={driverPicture}
                radius={30}
              />
              <div>
                <Text className={classes.lead}>{item.name}</Text>
                <Text fz="sm" fw={400} c={"dimmed"}>
                  {item.email}
                </Text>
              </div>
            </Flex>
            <Text fz="sm" c="dimmed">
              Phone: {item?.mobile_number || "N/A"}
            </Text>
          </Flex>
          <Flex
            direction={"column"}
            justify={"flex-start"}
            align={"flex-end"}
            sx={{ flex: 1 }}
          >
            {canManageDriver && (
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
                      <IconActivity
                        size={18}
                        stroke={1.3}
                        color={colors.titleText}
                      />
                    }
                    component="button"
                    onClick={(event) => {
                      event?.stopPropagation();
                      navigate(routes.drivers.activity_nav(item.id.toString()));
                    }}
                  >
                    <Text
                      fw={"normal"}
                      fs={"normal"}
                      fz={"sm"}
                      color={colors.titleText}
                    >
                      Activity
                    </Text>
                  </Menu.Item>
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
                      navigate(routes.drivers.edit_nav(item.id.toString()));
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
              // <ActionIcon variant="transparent" onClick={handleDelete}>
              //   <IconTrash size={18} />
              // </ActionIcon>
            )}
            <Badge
              color={item.available_status ? "green" : "red"}
              variant={theme.colorScheme === "dark" ? "light" : "outline"}
            >
              {item.available_status ? "Available" : "Unavailable"}
            </Badge>
          </Flex>
        </Flex>
        {/* <Group spacing="sm">
          <Avatar
            size={50}
            src={item?.image ? `${baseURL}${item?.image}` : "/user.png"}
            radius={30}
          />
          <div>
            <Text className={classes.lead}>{item.name}</Text>
            <Text fz="sm" fw={400} c={"dimmed"}>
              {item.email}
            </Text>
          </div>
        </Group> */}
      </div>
      {/* <td>
        <Text fz="sm" fw={400} c={"dimmed"}>
          Department: {item?.department || "N/A"}
        </Text>
      </td>
      <td>
        <Text fz="sm" c="dimmed">
          Phone {item?.mobile_number || "N/A"}
        </Text>
      </td> */}
      {/* <td>
        <Badge
          color={jobColors[item.userType.toString()]}
          variant={theme.colorScheme === "dark" ? "light" : "outline"}
        >
          {UserTypes[`${item?.userType}`]}
        </Badge>
      </td> */}
      {/* {isAdmin && (
        <td> */}
      {/* <ActionIcon
          variant="transparent"
          onClick={() =>
            navigate(routes.user.details, {
              state: {
                user: item,
              },
            })
          }
        >
          <IconInfoSquareRounded size={18} />
        </ActionIcon> */}
      {/* <ActionIcon variant="transparent" onClick={handleDelete}>
            <IconTrash size={18} />
          </ActionIcon> */}
      {/* <Menu
          shadow="md"
          radius="md"
          width={200}
          withinPortal
          withArrow
          opened={menuOpened}
          onChange={setMenuOpened}
        >
          <Menu.Target>
            <ActionIcon>
              <IconDotsVertical size="1rem" stroke={1.5} />
            </ActionIcon>
          </Menu.Target>

          <Menu.Dropdown>
            <Menu.Label>User Actions</Menu.Label> */}
      {/* // TODO - Restore _AddUserModal for updating the users. */}
      {/* <Menu.Item
              icon={<IconPencil size={14} />}
              component="button"
              onClick={() =>
                navigate(routes.user.create, {
                  state: {
                    screenData: {
                      mode: "update",
                      user: item,
                    },
                  },
                })
              }
            >
              Edit
            </Menu.Item> */}
      {/* <Menu.Item
              icon={<IconInfoSquareRounded size={14} />}
              component="button"
              onClick={() =>
                navigate(routes.user.details, {
                  state: {
                    user: item,
                  },
                })
              }
            >
              Details
            </Menu.Item>
            <Menu.Divider />
            <Menu.Label>Danger zone</Menu.Label>
            <Menu.Item
              color="red"
              icon={<IconTrash size={14} />}
              component="button"
              onClick={handleDelete}
            >
              Delete account
            </Menu.Item>
          </Menu.Dropdown>
        </Menu> */}
      {/* <Group spacing={0} position="right">
          <ActionIcon>
            <IconPencil size="1rem" stroke={1.5} />
          </ActionIcon>
          <ActionIcon color="red" onClick={handleDelete}>
            <IconTrash size="1rem" stroke={1.5} />
          </ActionIcon>
        </Group> */}
      {/* </td>
      )} */}
    </Card>
  );
};

export { _DriverListCard };
