import React from "react";
import { useStyles } from "./styles";
import { Center, Flex, Grid, ScrollArea, Text, TextInput } from "@mantine/core";
import { Outlet, useNavigate } from "react-router-dom";
import { IconSearch } from "@tabler/icons-react";
import { colors } from "@theme";
import { _ServiceListCard } from "../components";
import { routes } from "@routes";
import { useAppSelector } from "@store";

interface OwnProps {}

const Services: React.FC<OwnProps> = () => {
  const { classes } = useStyles();
  // const {
  //   state: { token },
  // } = useAuthContext();
  const navigate = useNavigate();
  const {
    data: { rows: services },
  } = useAppSelector((state) => state.services);
  // const [services, setServices] = React.useState<IService[]>([]);
  const [searchedServices, setSearchedServices] = React.useState<IService[]>([]);
  const [searchQuery, setSearchQuery] = React.useState("");
  // const [visible, setVisible] = React.useState<boolean>(false);

  const onChangeSearch = (query: string) => {
    setSearchQuery(query);
    const fops = services.filter(
      (value) =>
        value.type_name?.includes(query.toLowerCase()) ||
        value.id.toString().includes(query.toLowerCase()) ||
        value.description.toLowerCase().includes(query.toLowerCase())
    );
    setSearchedServices(fops);
  };

  // const showFilterModal = () => {
  //   setVisible(true);
  // };
  // const hideFilterModal = () => setVisible(false);

  // const handleFilterData = (newValue: string) => {};

  // const fetchServices = React.useCallback(() => {
  //   getServices(token)
  //     .then((res) => {
  //       console.log(res);
  //       if (res.success) {
  //         setServices(res.data.rows);
  //       }
  //     })
  //     .catch((_err) => {
  //       console.log(_err?.message);
  //       notify("Services", "An error occurred", "error");
  //     });
  // }, [token]);

  React.useEffect(() => {
    if (!services) return;
    setSearchedServices(services);
  }, [services]);

  React.useEffect(() => {
    if (searchedServices.length !== 0) {
      navigate(routes.services.details_nav(searchedServices[0].id.toString()));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchedServices]);

  // React.useEffect(() => {
  //   if (!token) return;
  //   fetchServices();
  // }, [token, fetchServices]);

  const rows =
    searchedServices.length === 0 ? (
      <Center>
        <Text color={colors.titleText}>No Services</Text>
      </Center>
    ) : (
      <>
        {searchedServices.map((item) => (
          <_ServiceListCard item={item} key={item.id.toString()} />
        ))}
      </>
    );

  return (
    <Grid>
      <Grid.Col sm={12} md={5}>
        <Flex gap={"md"} className={classes.searchContainer}>
          <TextInput
            placeholder="Search by any field"
            color={colors.titleText}
            mb="md"
            radius={"md"}
            icon={<IconSearch size={14} color={colors.borderColor} />}
            // rightSection={
            //   <IconFilter size={14} color={colors.borderColor} onClick={showFilterModal} />
            // }
            value={searchQuery}
            onChange={(e) => onChangeSearch(e.target?.value)}
            className={classes.searchInput}
            styles={{
              input: {
                color: colors.titleText,
              },
              label: {
                color: colors.titleText,
              },
            }}
          />
          {/* <ActionIcon
            variant="filled"
            radius={"md"}
            size={"2.2rem"}
            color={theme.primaryColor}
            // onClick={() => fetchServices()}
          >
            <IconReload />
          </ActionIcon> */}
          {/* <ActionIcon
            variant="filled"
            radius={"md"}
            size={"2.2rem"}
            color={theme.primaryColor}
            //TODO - services create button.
            onClick={() => navigate(routes.services.list)}
          >
            <IconPlus size={18} />
          </ActionIcon> */}
        </Flex>
        <ScrollArea type="scroll" h={{ md: "98vh" }}>
          {rows}
        </ScrollArea>
      </Grid.Col>
      <Grid.Col sm={12} md={7}>
        <ScrollArea h={{ md: "98vh" }} type="scroll">
          <Outlet />
        </ScrollArea>
      </Grid.Col>
    </Grid>
  );
};

export { Services };
