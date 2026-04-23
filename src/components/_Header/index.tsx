import React, { useState } from "react";
import {
  Avatar,
  UnstyledButton,
  Group,
  Text,
  Menu,
  Burger,
  rem,
  Header,
  MediaQuery,
  Image,
  Flex,
  Tooltip,
  Popover,
  Stack,
  Center,
  Loader,
  Card,
  Divider,
  ScrollArea,
} from "@mantine/core";
import {
  IconLogout,
  IconChevronDown,
  IconTrash,
  IconBellFilled,
  IconSettings,
  IconDashboard,
  IconUserCircle,
  IconSettingsExclamation,
  IconHelpCircle,
  IconInfoCircle,
  IconMapPins,
  IconForklift,
} from "@tabler/icons-react";
import type { TablerIconsProps } from "@tabler/icons-react";
import { useAuthContext } from "@contexts";
import { useStyles } from "./styles";
import { deleteAccount, getOperationsNotificationsList } from "@services";
import { notify } from "@utility";
import { openDeleteModalHelper } from "@helpers";
import { colors } from "@theme";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { routes } from "@routes";
import { DateTime } from "luxon";
import { DAY_MM_DD_YYYY_HH_MM_SS_A } from "@constants";

type ActivePage =
  | "Dashboard"
  | "Fleet"
  | "Drivers"
  | "Services"
  | "Pois"
  | "Settings"
  | "Help"
  | "About";
interface NavbarButtons {
  link: string;
  label: ActivePage;
  icon: (props: TablerIconsProps) => JSX.Element;
  adminOnly: boolean;
}

const data: NavbarButtons[] = [
  {
    link: routes.dashboard.home,
    label: "Dashboard",
    icon: IconDashboard,
    adminOnly: false,
  },
  {
    link: routes.vehicles.list,
    label: "Trucks",
    icon: IconForklift,
    adminOnly: false,
  },
  {
    link: routes.containers.list,
    label: "Trailers",
    icon: IconForklift,
    adminOnly: false,
  },
  {
    link: routes.drivers.list,
    label: "Drivers",
    icon: IconUserCircle,
    adminOnly: false,
  },
  // {
  //   link: routes.services.list,
  //   label: "Services",
  //   icon: IconSettingsExclamation,
  //   adminOnly: false,
  // },
  {
    link: routes.poi.list,
    label: "Pois",
    icon: IconMapPins,
    adminOnly: false,
  },
  {
    link: routes.settings.home,
    label: "Settings",
    icon: IconSettings,
    adminOnly: true,
  },
  {
    link: routes.reports.reports,
    label: "Reports",
    icon: IconSettings,
    adminOnly: true,
  },
  // {
  //   link: routes.help.home,
  //   label: "Help",
  //   icon: IconHelpCircle,
  //   adminOnly: false,
  // },
  // {
  //   link: routes.about.home,
  //   label: "About",
  //   icon: IconInfoCircle,
  //   adminOnly: false,
  // },
  // { link: "", label: "Databases", icon: IconDatabaseImport },
  // { link: "", label: "Authentication", icon: Icon2fa },
  // { link: "", label: "Other Settings", icon: IconSettings },
];

interface _HeaderProps {
  toggleNavbar: () => void;
  opened: boolean;
}

const _Header = ({ toggleNavbar, opened }: _HeaderProps) => {
  const { classes, theme, cx } = useStyles();
  const [notificationOpened, setNotificationOpened] = useState(false);
  const {
    state: { token, user },
    logout,
  } = useAuthContext();
  const [notifications, setNotifications] = React.useState<
    IOperationsNotification[]
  >([]);
  const [searchedNotifications, setSearchedNotifications] = React.useState<
    IOperationsNotification[]
  >([]);
  const [isFetching, setIsFetching] = React.useState(false);
  const navigate = useNavigate();
  //copies over
  const location = useLocation();
  const [active, setActive] = useState<ActivePage>("Dashboard");
  // const [isProfileOpened, { toggle }] = useDisclosure(false);
  const [userMenuOpened, setUserMenuOpened] = useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const normalizedUserType = String(user?.user_type || "")
    .trim()
    .toLowerCase();
  const isAdminUser =
    normalizedUserType === "admin" || Number(user?.user_type_id) === 1;
  const isSuperAdminUser =
    normalizedUserType === "superadmin" ||
    normalizedUserType === "super admin" ||
    Number(user?.user_type_id) === 6;
  const isCustomerServiceUser =
    normalizedUserType === "services" ||
    normalizedUserType === "customer service" ||
    Number(user?.user_type_id) === 4;
  const isOperationsUser =
    normalizedUserType === "operations" ||
    normalizedUserType === "warehouse" ||
    Number(user?.user_type_id) === 3;
  const canSeeAdminOnlyLinks = isAdminUser || isSuperAdminUser;

  const fetchNotifications = React.useCallback(() => {
    if (!token || !isOperationsUser) {
      setNotifications([]);
      return;
    }

    setIsFetching(true);
    getOperationsNotificationsList(token, 1, 50)
      .then((res) => {
        if (res.success) {
          setNotifications(res.data?.rows || []);
        }
      })
      .catch((_err) => {
        notify("Notification", _err.message || "", "error");
      })
      .finally(() => {
        setIsFetching(false);
      });
  }, [token, isOperationsUser]);

  React.useEffect(() => {
    if (!notifications) {
      return;
    }
    setSearchedNotifications(notifications);
  }, [notifications]);

  React.useEffect(() => {
    // addInfo();
    fetchNotifications();
  }, [fetchNotifications]);

  const handleDelete = () => {
    openDeleteModalHelper({
      theme: theme,
      title: `Delete Account`,
      loading: isLoading,
      description: (
        <Text fw={"normal"} fs={"normal"} fz={"sm"} color={colors.titleText}>
          Are you sure you want to delete this Account? This action is
          destructive and you will have to contact support to restore data.
        </Text>
      ),
      cancelLabel: "Cancel",
      confirmLabel: "Delete Account",
      onConfirm: onDeleteAlertOk,
      onCancel: () => notify("Delete Account", "Operation canceled!", "error"),
    });
  };

  const onDeleteAlertOk = () => {
    setIsLoading(true);
    deleteAccount(token)
      .then((res) => {
        notify(
          "Delete Account",
          res?.message,
          res.success ? "success" : "error",
        );
        if (res.success) {
          logout();
        }
      })
      .catch((_err) => {
        notify("Delete Account", "Error!", "error");
        console.log(_err?.message);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  React.useEffect(() => {
    console.log(active);
    if (location.pathname === "/notifications") {
      navigate(routes.notification.list);
      return;
    }
    if (active === "Dashboard") {
      navigate(routes.dashboard.home);
    } else if (active == "Fleet") {
      navigate(routes.vehicles.list);
    } else if (active === "Services") {
      navigate(routes.services.list);
    } else if (active === "Drivers") {
      navigate(routes.drivers.list);
    } else if (active === "Pois") {
      navigate(routes.poi.list);
    } else if (active === "Settings") {
      navigate(routes.settings.home);
    } else if (active === "About") {
      navigate(routes.about.home);
    } else if (active === "Help") {
      navigate(routes.help.home);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const links = data
    .filter((item) => {
      if (item.adminOnly && !canSeeAdminOnlyLinks) return false;
      if (
        isCustomerServiceUser &&
        ["Trucks", "Trailers", "Drivers"].includes(item.label)
      ) {
        return false;
      }
      return true;
    })
    .map((item) => {
      // we need to make change to the api need to inform yahya about them.
      return (
        <Tooltip
          label={item.label}
          withinPortal
          position="bottom"
          arrowPosition="center"
          withArrow
          key={item.label}
        >
          <NavLink
            className={cx(classes.link, {
              [classes.linkActive]: item.label === active,
              [classes.iconCentered]: !opened,
            })}
            to={item.link}
            onClick={(_event) => {
              setActive(item.label);
            }}
          >
            <item.icon className={classes.linkIcon} stroke={1.5} />
            {opened && <span>{item.label}</span>}
          </NavLink>
        </Tooltip>
      );
    });

  const rows =
    isFetching ?
      <Stack>
        <Center>
          <Loader variant="dots" />
        </Center>
      </Stack>
    : <React.Fragment>
        {searchedNotifications.length === 0 ?
          <Stack>
            <Center>
              <Text color={colors.titleText}>No Notifications</Text>
            </Center>
          </Stack>
        : <>
            {searchedNotifications.map((notification) => (
              <Card
                shadow="sm"
                mb={"xs"}
                px={"sm"}
                py={"xs"}
                radius={"md"}
                key={notification.id}
              >
                <Stack spacing={"xs"}>
                  <Text className={classes.headerText} fz={rem(24)}>
                    {notification.title}
                  </Text>
                  <Divider />
                  <Flex
                    direction={"row"}
                    justify={"space-between"}
                    align={"flex-start"}
                  >
                    <Text className={classes.headerText}>Task</Text>
                    <Text className={classes.descText}>
                      {notification.task_id ?
                        `#${notification.task_id}`
                      : "N/A"}
                    </Text>
                  </Flex>
                  <Flex
                    direction={"row"}
                    justify={"space-between"}
                    align={"flex-start"}
                  >
                    <Text className={classes.headerText}>Date/Time</Text>
                    <Text className={classes.descText}>
                      {DateTime.fromISO(notification.createdAt, {
                        zone: "utc",
                      }).toFormat(DAY_MM_DD_YYYY_HH_MM_SS_A) || "N/A"}
                    </Text>
                  </Flex>
                  <Flex
                    direction={"row"}
                    justify={"space-between"}
                    align={"flex-start"}
                  >
                    <Text className={classes.headerText}>Description</Text>
                    <Text className={classes.descText}>
                      {notification.message || "N/A"}
                    </Text>
                  </Flex>
                  {notification.assigned_trailer_id && (
                    <Flex
                      direction={"row"}
                      justify={"space-between"}
                      align={"flex-start"}
                    >
                      <Text className={classes.headerText}>Trailer</Text>
                      <Text className={classes.descText}>
                        {notification.assigned_trailer_id}
                      </Text>
                    </Flex>
                  )}
                </Stack>
              </Card>
            ))}
          </>
        }
      </React.Fragment>;

  return (
    <Header height={{ base: 65 }} zIndex={20}>
      <div className={classes.header}>
        <Flex direction={"row"} justify={"center"} align={"center"}>
          <MediaQuery largerThan="sm" styles={{ display: "none" }}>
            <Burger
              opened={opened}
              onClick={toggleNavbar}
              size="sm"
              color={theme.white}
              mr="xl"
            />
          </MediaQuery>
          <MediaQuery smallerThan={"sm"} styles={{ display: "none" }}>
            <Flex direction={"row"}>
              {/* <UnstyledButton className={classes.sideBar} onClick={toggleNavbar}>
                <IconMenu2 stroke={1.5} color="white" />
              </UnstyledButton> */}
              <Image
                src={"https://faisalimtiaz.com/truckimages/logo1.png"}
                // height={200}
                width={160}
                fit="contain"
                styles={{
                  root: {
                    borderRadius: theme.radius.md,
                  },
                }}
              />
            </Flex>
          </MediaQuery>
        </Flex>

        <Flex gap={"xs"}>{links}</Flex>
        <Group>
          {isOperationsUser && (
            <Popover
              opened={notificationOpened}
              onChange={setNotificationOpened}
              width={400}
              withArrow
              withinPortal
            >
              <Popover.Target>
                <UnstyledButton
                  className={classes.sideBar}
                  onClick={() => {
                    setNotificationOpened(true);
                    fetchNotifications();
                  }}
                >
                  <IconBellFilled stroke={1.5} color="white" />
                </UnstyledButton>
              </Popover.Target>

              <Popover.Dropdown p={"xs"} bg={colors.thinGray}>
                <ScrollArea h={rem(500)}>{rows}</ScrollArea>
              </Popover.Dropdown>
            </Popover>
          )}

          <Menu
            width={250}
            radius="md"
            withinPortal
            position="bottom-end"
            transitionProps={{ transition: "pop-top-right" }}
            onClose={() => setUserMenuOpened(false)}
            onOpen={() => setUserMenuOpened(true)}
          >
            <Menu.Target>
              <UnstyledButton
                className={cx(classes.user, {
                  [classes.userActive]: userMenuOpened,
                })}
              >
                <Group spacing={7}>
                  <Avatar
                    src="/profile.png"
                    alt={user?.name}
                    radius="xl"
                    size={35}
                  />
                  <div>
                    <Text weight={700} size="sm" sx={{ lineHeight: 1 }} mr={3}>
                      {user?.name} ({user?.user_type})
                    </Text>
                    <Text weight={400} size="sm" sx={{ lineHeight: 1 }} mr={3}>
                      {user?.email}
                    </Text>
                    {/* <Text weight={400} size="sm" sx={{ lineHeight: 1 }} mr={3}>
                    Last Login:{" "}
                    {DateTime.fromISO(user?.lastLogin || "")
                      .toUTC()
                      .toLocaleString(DateTime.DATETIME_MED_WITH_SECONDS)}
                  </Text> */}
                  </div>
                  <IconChevronDown size={rem(12)} stroke={1.5} />
                </Group>
              </UnstyledButton>
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.Label>Settings</Menu.Label>
              {/* <Menu.Item icon={<IconSettings size="0.9rem" stroke={1.5} />}>
              Account settings
            </Menu.Item> */}
              <Menu.Item
                color="red"
                icon={<IconTrash size="0.9rem" stroke={1.5} />}
                onClick={() => handleDelete()}
              >
                Delete Account
              </Menu.Item>
              <Menu.Item
                icon={<IconLogout size="0.9rem" stroke={1.5} />}
                onClick={() => logout()}
              >
                Logout
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </Group>
      </div>
    </Header>
  );
};

export default _Header;
