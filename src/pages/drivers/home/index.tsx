import React from "react";
import { useStyles } from "./styles";
import {
  ActionIcon,
  Card,
  Center,
  Flex,
  Grid,
  Menu,
  Modal,
  Radio,
  rem,
  ScrollArea,
  Stack,
  Text,
  TextInput,
  Divider,
} from "@mantine/core";
import { Navigate, Outlet, useNavigate } from "react-router-dom";
import {
  IconSearch,
  IconPlus,
  IconFilter,
  IconActivity,
  IconUserPlus,
  IconReload,
} from "@tabler/icons-react";
import { colors } from "@theme";
import { routes } from "@routes";
import { getDriversUnfiltered, getDriverStatistics } from "@services";
import { useAuthContext } from "@contexts";
import { notify } from "@utility";
import { _DriverListCard, _DriverLeaveList } from "../components";
import { modalOverlayPropsHelper } from "@helpers";
import { DriverFilters, PoiTypesColor } from "@constants";

interface OwnProps {}

const Drivers: React.FC<OwnProps> = () => {
  const { classes, theme } = useStyles();
  const navigate = useNavigate();
  const {
    state: { token, user },
  } = useAuthContext();
  const isCustomerServiceUser =
    String(user?.user_type || "")
      .trim()
      .toLowerCase() === "services" ||
    String(user?.user_type || "")
      .trim()
      .toLowerCase() === "customer service" ||
    Number(user?.user_type_id) === 4;
  const [searchQuery, setSearchQuery] = React.useState("");
  const [drivers, setDrivers] = React.useState<IDriver[]>([]);
  const [searchedDrivers, setSearchedDrivers] = React.useState<IDriver[]>([]);
  const [driverStats, setDriverStats] = React.useState({
    available: 0,
    unavailable: 0,
    onLeave: 0,
    total: 0,
  });
  const [isLoadingStats, setIsLoadingStats] = React.useState(false);

  const [visible, setVisible] = React.useState<boolean>(false);
  const [menuOpened, setMenuOpened] = React.useState(false);
  const [selectedFilter, setSelectedFilter] = React.useState<string>(
    DriverFilters.ALL.toString(),
  );

  const showFilterModal = () => {
    setVisible(true);
  };
  const hideFilterModal = () => setVisible(false);

  const onChangeSearch = (query: string) => {
    setSearchQuery(query);
    const fops = drivers.filter(
      (value) =>
        value.name?.includes(query.toLowerCase()) ||
        value.id.toString().includes(query.toLowerCase()) ||
        value.department.toLowerCase().includes(query.toLowerCase()) ||
        value.email.toLowerCase().includes(query.toLowerCase()),
    );
    setSearchedDrivers(fops);
  };

  const handleFilterData = (newValue: string) => {
    console.log("newValue", newValue);
    if (newValue === "1") {
      setSearchedDrivers(drivers);
      return;
    } else if (newValue === "2") {
      //assigned
      const filtered = drivers.filter((value) => value.assign === true);
      setSearchedDrivers((_prev) => filtered);
      return;
    } else if (newValue === "3") {
      //unassigned
      const filtered = drivers.filter((value) => value.assign === false);
      setSearchedDrivers((_prev) => filtered);
      return;
    }
  };
  const fetchDrivers = React.useCallback(() => {
    getDriversUnfiltered(token)
      .then((res) => {
        if (res.success) {
          setDrivers(res.data.rows);
        }
      })
      .catch((_err) => {
        console.log(_err?.message);
        notify("Drivers", "An error occurred", "error");
      });
  }, [token]);

  const fetchDriverStats = React.useCallback(async () => {
    if (!token) return;
    setIsLoadingStats(true);
    try {
      const response = await getDriverStatistics(token);
      console.log("Driver Statistics Response:", response);

      if (response.success && response.data) {
        setDriverStats({
          available: response.data.available ?? 0,
          unavailable: response.data.unavailable ?? 0,
          onLeave: response.data.onLeave ?? 0,
          total: response.data.total ?? 0,
        });
        console.log("Driver Stats Updated:", {
          available: response.data.available,
          unavailable: response.data.unavailable,
          onLeave: response.data.onLeave,
          total: response.data.total,
        });
      } else {
        console.error("Driver Statistics API Error:", response);
        notify(
          "Driver Stats",
          response.message || "Failed to fetch statistics",
          "error",
        );
        // Fallback: calculate from drivers list if API fails
        if (drivers.length > 0) {
          const available = drivers.filter(
            (d) => d.available_status === true,
          ).length;
          const unavailable = drivers.filter(
            (d) => d.available_status === false,
          ).length;
          setDriverStats({
            available,
            unavailable,
            onLeave: 0,
            total: drivers.length,
          });
        }
      }
    } catch (error: any) {
      console.error("Error fetching driver statistics:", error);
      console.error("Error details:", error?.response?.data || error?.message);
      notify(
        "Driver Stats",
        "An error occurred while fetching statistics",
        "error",
      );
      // Fallback: calculate from drivers list if API fails
      if (drivers.length > 0) {
        const available = drivers.filter(
          (d) => d.available_status === true,
        ).length;
        const unavailable = drivers.filter(
          (d) => d.available_status === false,
        ).length;
        setDriverStats({
          available,
          unavailable,
          onLeave: 0,
          total: drivers.length,
        });
      }
    } finally {
      setIsLoadingStats(false);
    }
  }, [token, drivers]);

  React.useEffect(() => {
    fetchDrivers();
  }, [fetchDrivers]);

  React.useEffect(() => {
    fetchDriverStats();
  }, [fetchDriverStats]);

  // Refresh stats when drivers list changes (e.g., after status update)
  React.useEffect(() => {
    if (drivers.length > 0) {
      // Small delay to ensure backend has updated
      const timer = setTimeout(() => {
        fetchDriverStats();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [drivers.length, fetchDriverStats]);

  React.useEffect(() => {
    if (!drivers) return;
    setSearchedDrivers(drivers);
  }, [drivers]);

  React.useEffect(() => {
    if (searchedDrivers.length !== 0) {
      navigate(routes.drivers.details_nav(searchedDrivers[0].id.toString()));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchedDrivers]);

  const rows =
    searchedDrivers.length === 0 ?
      <Center>
        <Text color={colors.titleText}>No Drivers</Text>
      </Center>
    : <>
        {searchedDrivers.map((driver) => {
          return <_DriverListCard item={driver} key={driver.id.toString()} />;
        })}
      </>;

  if (isCustomerServiceUser) {
    return <Navigate to={routes.dashboard.home} replace />;
  }

  return (
    <Stack spacing="md" h="100%">
      {/* Top Action Bar */}
      <Flex gap={"md"} className={classes.searchContainer}>
        <TextInput
          placeholder="Search drivers..."
          color={colors.titleText}
          radius={"md"}
          icon={<IconSearch size={14} color={colors.borderColor} />}
          rightSection={
            <IconFilter
              size={14}
              color={colors.borderColor}
              onClick={showFilterModal}
            />
          }
          value={searchQuery}
          onChange={(e) => onChangeSearch(e.target?.value)}
          className={classes.searchInput}
          style={{ flex: 1 }}
          styles={{
            input: {
              color: colors.titleText,
            },
            label: {
              color: colors.titleText,
            },
          }}
        />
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
            <ActionIcon
              variant="filled"
              radius={"md"}
              size={"2.2rem"}
              color={theme.primaryColor}
            >
              <IconPlus size={18} />
            </ActionIcon>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Label>Actions</Menu.Label>
            <Menu.Item
              icon={
                <IconUserPlus size={18} stroke={1.3} color={colors.titleText} />
              }
              component="button"
              onClick={(event) => {
                event?.stopPropagation();
                navigate(routes.drivers.create);
              }}
            >
              <Text
                fw={"normal"}
                fs={"normal"}
                fz={"sm"}
                color={colors.titleText}
              >
                Driver
              </Text>
            </Menu.Item>
            <Menu.Item
              icon={
                <IconActivity size={18} stroke={1.3} color={colors.titleText} />
              }
              component="button"
              onClick={(event) => {
                event?.stopPropagation();
                navigate(routes.drivers.create_activity);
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
          </Menu.Dropdown>
        </Menu>
        <ActionIcon
          variant="filled"
          radius={"md"}
          size={"2.2rem"}
          color={theme.primaryColor}
          onClick={() => fetchDrivers()}
        >
          <IconReload />
        </ActionIcon>
      </Flex>

      {/* Filter Modal */}
      <Modal
        centered
        radius="md"
        opened={visible}
        onClose={hideFilterModal}
        title="Driver Filter"
        scrollAreaComponent={ScrollArea.Autosize}
        withinPortal
        withOverlay
        overlayProps={modalOverlayPropsHelper(theme)}
      >
        <Radio.Group
          value={selectedFilter}
          onChange={(value) => {
            setSelectedFilter(value);
            handleFilterData(value);
            hideFilterModal();
          }}
          name="userFilter"
          defaultValue={DriverFilters.ALL.toString()}
        >
          <div className={classes.radioContainer}>
            <Radio value={DriverFilters.ALL.toString()} label="All" />
            <Radio value={DriverFilters.ASSIGNED.toString()} label="Assigned" />
            <Radio
              value={DriverFilters.UNASSIGNED.toString()}
              label="Unassigned"
            />
          </div>
        </Radio.Group>
      </Modal>

      {/* Three Column Layout: Driver List | Driver Details | Leave Requests */}
      <Grid gutter="md" style={{ height: "calc(100vh - 120px)" }}>
        {/* Left Section: Driver List */}
        <Grid.Col sm={12} md={4}>
          <Card shadow="sm" padding="md" radius="md" withBorder h="100%">
            <Stack spacing="md">
              {/* Stats Card */}
              <Card shadow="sm" px={"xl"} py={"xs"} radius={"md"}>
                {isLoadingStats ?
                  <Center py="md">
                    <Text color="dimmed" fz="sm">
                      Loading stats...
                    </Text>
                  </Center>
                : <Flex direction={"row"} justify={"space-between"}>
                    <Stack align="center" spacing={"xs"}>
                      <Text fw={"bold"} fz={rem(32)} color={colors.titleText}>
                        {driverStats.available}
                      </Text>
                      <Text color={PoiTypesColor.business}>Available</Text>
                    </Stack>
                    <Stack align="center" spacing={"xs"}>
                      <Text fw={"bold"} fz={rem(32)} color={colors.titleText}>
                        {driverStats.unavailable}
                      </Text>
                      <Text color={PoiTypesColor.private}>Unavailable</Text>
                    </Stack>
                    <Stack align="center" spacing={"xs"}>
                      <Text fw={"bold"} fz={rem(32)} color={colors.titleText}>
                        {driverStats.onLeave}
                      </Text>
                      <Text color={PoiTypesColor.private}>On Leave</Text>
                    </Stack>
                    <Stack align="center" spacing={"xs"}>
                      <Text fw={"bold"} fz={rem(32)} color={colors.titleText}>
                        {driverStats.total}
                      </Text>
                      <Text color={PoiTypesColor.business}>Total</Text>
                    </Stack>
                  </Flex>
                }
              </Card>

              <Divider />

              <Text fw={600} fz="lg" color={colors.titleText}>
                Drivers
              </Text>

              <ScrollArea h="calc(100vh - 320px)" type="scroll">
                {rows}
              </ScrollArea>
            </Stack>
          </Card>
        </Grid.Col>

        {/* Middle Section: Driver Details */}
        <Grid.Col sm={12} md={4}>
          <Card shadow="sm" padding="md" radius="md" withBorder h="100%">
            <Text fw={600} fz="lg" color={colors.titleText} mb="xs">
              Driver Details
            </Text>
            <Divider mb="md" />
            <ScrollArea h="calc(100vh - 220px)" type="scroll">
              <Outlet />
            </ScrollArea>
          </Card>
        </Grid.Col>

        {/* Right Section: Leave Requests */}
        <Grid.Col sm={12} md={4}>
          <Card shadow="sm" padding="md" radius="md" withBorder h="100%">
            <_DriverLeaveList onStatusUpdate={fetchDriverStats} />
          </Card>
        </Grid.Col>
      </Grid>
    </Stack>
  );
};

export { Drivers };
