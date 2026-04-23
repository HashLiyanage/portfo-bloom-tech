import React from "react";
import { useStyles } from "./styles";
import {
  ActionIcon,
  Card,
  Center,
  Flex,
  Grid,
  Loader,
  rem,
  ScrollArea,
  Stack,
  Text,
  TextInput,
  Divider,
} from "@mantine/core";
import { Navigate, Outlet, useNavigate } from "react-router-dom";
import { useDisclosure, useToggle } from "@mantine/hooks";
import {
  IconLayoutGrid,
  IconColumns2,
  IconPlus,
  IconSearch,
  IconReload,
  IconMapPin,
} from "@tabler/icons-react";
import { useAuthContext } from "@contexts";
import {
  _AddVehicleModal,
  _VehicleListCard,
  _ServiceRequestList,
} from "../components";
import { colors } from "@theme";
import { routes } from "@routes";
import { getVehicleDashboardStats, getVehicleList } from "@services";
import { notify } from "@utility";
import { PoiTypesColor } from "@constants";

interface OwnProps {}

const VehiclesList: React.FC<OwnProps> = () => {
  const { classes, theme } = useStyles();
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
  const listRef = React.useRef<HTMLDivElement>(null);
  const views = [
    { icon: <IconColumns2 size={18} />, value: "two-column" },
    { icon: <IconLayoutGrid size={18} />, value: "grid" },
  ];
  const navigate = useNavigate();
  const [value, toggle] = useToggle(views);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [vehicles, setVehicles] = React.useState<IVehicle[]>([]);
  const [searchedVehicles, setSearchedVehicles] = React.useState<
    IVehicleWithDevice[]
  >([]);
  const [isFetching, setIsFetching] = React.useState(false);
  const [vehicleStats, setVehicleStats] = React.useState({
    ready: 0,
    not_ready: 0,
    total: 0,
  });
  const [scrollIndex, setScrollIndex] = React.useState(0);
  const [opened, { close, open }] = useDisclosure();

  const onChangeSearch = (query: string) => {
    setSearchQuery(query);
    const fops = vehicles.filter(
      (value) =>
        value.model?.toString().includes(query.toLowerCase()) ||
        value.make?.toLowerCase().includes(query.toLowerCase()) ||
        value.year?.toString().includes(query.toLowerCase()) ||
        value.reg_no.toLowerCase().includes(query.toLowerCase()) ||
        value.fuel_type_name.toLowerCase().includes(query.toLowerCase()),
    );
    setSearchedVehicles(fops);
  };

  const fetchVehicles = async () => {
    console.log("fetching Trucks");
    setIsFetching(true);
    getVehicleList(token)
      .then((res) => {
        console.log("fetchVehicles", res);
        if (res.success) {
          const data = res.data.rows;
          setVehicles(data);
        }
      })
      .catch((_err) => {
        console.log(_err);
        notify("Trucks", "An error occurred", "error");
      })
      .finally(() => {
        setIsFetching(false);
      });
  };

  const fetchVehicleStats = async () => {
    if (!token) return;

    getVehicleDashboardStats(token)
      .then((res) => {
        if (res.success && res.data) {
          setVehicleStats({
            ready: Number(res.data.ready || 0),
            not_ready: Number(res.data.not_ready || 0),
            total: Number(res.data.total || 0),
          });
          return;
        }

        notify(
          "Trucks",
          res.message || "Failed to fetch vehicle dashboard stats",
          "error",
        );
      })
      .catch((_err) => {
        notify("Trucks", "Failed to fetch vehicle dashboard stats", "error");
      });
  };

  const handleGoToBirdEyeView = () => {
    navigate(routes.vehicles.bird_eye_view_nav("0"));
  };

  const handleAddVehicle = () => {
    open();
  };

  const handleLayoutToggle = () => {
    toggle();
  };

  const handleFetchVehicles = () => {
    fetchVehicles();
    fetchVehicleStats();
  };

  React.useEffect(() => {
    fetchVehicles();
    fetchVehicleStats();
  }, []);

  React.useEffect(() => {
    if (vehicles.length < 1) return;
    setSearchedVehicles(vehicles);
    navigate(routes.vehicles.details_nav(vehicles[0].id.toString()));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vehicles]);

  if (isCustomerServiceUser) {
    return <Navigate to={routes.dashboard.home} replace />;
  }

  const renderedVehicles =
    isFetching ?
      <Center>
        <Loader variant="dots" />
      </Center>
    : <>
        <Grid.Col sm={12} md={12}>
          <Card shadow="sm" mb={"xs"} px={"xl"} py={"xs"} radius={"md"}>
            <Flex direction={"row"} justify={"space-between"}>
              <Stack align="center" spacing={"xs"}>
                <Text fw={"bold"} fz={rem(32)} color={colors.titleText}>
                  {vehicleStats.ready}
                </Text>
                <Text color={PoiTypesColor.private}>Ready</Text>
              </Stack>
              <Stack align="center" spacing={"xs"}>
                <Text fw={"bold"} fz={rem(32)} color={colors.titleText}>
                  {vehicleStats.not_ready}
                </Text>
                <Text color={PoiTypesColor.business}>Not Ready</Text>
              </Stack>
              <Stack align="center" spacing={"xs"}>
                <Text fw={"bold"} fz={rem(32)} color={colors.titleText}>
                  {vehicleStats.total}
                </Text>
                <Text color={PoiTypesColor.total}>Total</Text>
              </Stack>
            </Flex>
          </Card>
        </Grid.Col>
        {searchedVehicles.length === 0 ?
          <Center>
            <Text color={colors.titleText}>No Vehicle</Text>
          </Center>
        : <>
            {searchedVehicles.map((vehicle, index) => {
              return (
                <_VehicleListCard
                  key={vehicle.id}
                  item={vehicle}
                  index={index}
                  displayIndex={scrollIndex}
                  setScrollIndex={setScrollIndex}
                  toggleLayout={() => {}}
                  onClick={(e) => {
                    e.stopPropagation();
                    console.log("card");
                    navigate(
                      routes.vehicles.details_nav(vehicle.id.toString()),
                    );
                  }}
                />
              );
            })}
          </>
        }
      </>;

  return (
    <Stack spacing="md" h="100%">
      {/* Top Action Bar */}
      <Flex gap={"xs"} className={classes.searchContainer}>
        <TextInput
          placeholder="Search trucks..."
          radius={"md"}
          icon={<IconSearch size="0.9rem" stroke={1.5} />}
          value={searchQuery}
          onChange={(e) => onChangeSearch(e.target?.value)}
          className={classes.searchInput}
          style={{ flex: 1 }}
        />
        <ActionIcon
          variant="filled"
          radius={"md"}
          size={"2.2rem"}
          color={theme.primaryColor}
          onClick={handleGoToBirdEyeView}
          title="Bird's Eye View"
        >
          <IconMapPin size={18} />
        </ActionIcon>
        <ActionIcon
          variant="filled"
          radius={"md"}
          size={"2.2rem"}
          color={theme.primaryColor}
          onClick={handleAddVehicle}
          title="Add Truck"
        >
          <IconPlus size={18} />
        </ActionIcon>
        <ActionIcon
          variant="filled"
          radius={"md"}
          size={"2.2rem"}
          color={theme.primaryColor}
          onClick={handleLayoutToggle}
          title="Toggle Layout"
        >
          {value.icon}
        </ActionIcon>
        <ActionIcon
          variant="filled"
          radius={"md"}
          size={"2.2rem"}
          color={theme.primaryColor}
          onClick={handleFetchVehicles}
          title="Refresh"
        >
          <IconReload size={18} />
        </ActionIcon>
      </Flex>

      <_AddVehicleModal
        opened={opened}
        mode="add"
        title="Add Truck"
        onClose={close}
      />

      {/* Three Column Layout: Vehicle List | Vehicle Details | Service Requests */}
      {
        value.value === "two-column" ?
          <Grid gutter="md" style={{ height: "calc(100vh - 120px)" }}>
            {/* Left Section: Vehicle List */}
            <Grid.Col sm={12} md={4}>
              <Card shadow="sm" padding="md" radius="md" withBorder h="100%">
                <Text fw={600} fz="lg" color={colors.titleText} mb="xs">
                  Trucks
                </Text>
                <Divider mb="md" />
                <ScrollArea h="calc(100vh - 220px)" type="scroll">
                  <div ref={listRef}>{renderedVehicles}</div>
                </ScrollArea>
              </Card>
            </Grid.Col>

            {/* Middle Section: Vehicle Details */}
            <Grid.Col sm={12} md={4}>
              <Card shadow="sm" padding="md" radius="md" withBorder h="100%">
                <Text fw={600} fz="lg" color={colors.titleText} mb="xs">
                  Truck Details
                </Text>
                <Divider mb="md" />
                <ScrollArea h="calc(100vh - 220px)" type="scroll">
                  <Outlet />
                </ScrollArea>
              </Card>
            </Grid.Col>

            {/* Right Section: Service Requests */}
            <Grid.Col sm={12} md={4}>
              <Card shadow="sm" padding="md" radius="md" withBorder h="100%">
                <_ServiceRequestList />
              </Card>
            </Grid.Col>
          </Grid>
          // Grid View: Show vehicles in grid, service requests below or in separate view
        : <Grid gutter="md">
            <Grid.Col sm={12} md={8}>
              <Card shadow="sm" padding="md" radius="md" withBorder>
                <Text fw={600} fz="lg" color={colors.titleText} mb="md">
                  Trucks
                </Text>
                <Grid>
                  {searchedVehicles.map((vehicle, index) => {
                    return (
                      <Grid.Col
                        sm={12}
                        md={6}
                        lg={4}
                        key={vehicle.id.toString()}
                      >
                        <_VehicleListCard
                          item={vehicle}
                          index={index}
                          displayIndex={index}
                          setScrollIndex={setScrollIndex}
                          toggleLayout={() =>
                            toggle({
                              icon: <IconColumns2 size={18} />,
                              value: "two-column",
                            })
                          }
                          onClick={() => {
                            toggle({
                              icon: <IconColumns2 size={18} />,
                              value: "two-column",
                            });
                            console.log("card");
                            navigate(
                              routes.vehicles.details_nav(
                                vehicle.id.toString(),
                              ),
                            );
                            setScrollIndex(index);
                          }}
                        />
                      </Grid.Col>
                    );
                  })}
                </Grid>
              </Card>
            </Grid.Col>
            <Grid.Col sm={12} md={4}>
              <Card shadow="sm" padding="md" radius="md" withBorder>
                <_ServiceRequestList />
              </Card>
            </Grid.Col>
          </Grid>

      }
    </Stack>
  );
};

export { VehiclesList as Vehicles };
