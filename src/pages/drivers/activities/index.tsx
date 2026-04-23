import React from "react";
import { useStyles } from "./styles";
import {
  Stack,
  Flex,
  TextInput,
  ScrollArea,
  Center,
  Text,
  Loader,
  Modal,
  Radio,
  ActionIcon,
} from "@mantine/core";
import { IconSearch, IconFilter, IconReload } from "@tabler/icons-react";
import { colors } from "@theme";
import { useParams } from "react-router-dom";
import { useAuthContext } from "@contexts";
import { ActivityFilters } from "@constants";
import { getDriverBehaviorByDriverId } from "@services";
import { notify } from "@utility";
import { _ActivityListCard } from "../components";
import { modalOverlayPropsHelper } from "@helpers";

interface OwnProps {}

const Activities: React.FC<OwnProps> = () => {
  const { classes, theme } = useStyles();
  const { driverId } = useParams();
  // const navigate = useNavigate();
  const {
    state: { token },
  } = useAuthContext();
  const [isFetching, setIsFetching] = React.useState<boolean>(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [activities, setActivities] = React.useState<IDriverActivity[]>([]);
  const [searchedActivities, setSearchedActivities] = React.useState<IDriverActivity[]>([]);

  const [visible, setVisible] = React.useState<boolean>(false);
  const [selectedFilter, setSelectedFilter] = React.useState<string>(
    ActivityFilters.ALL.toString()
  );

  const showFilterModal = () => {
    setVisible(true);
  };
  const hideFilterModal = () => setVisible(false);

  const onChangeSearch = (query: string) => {
    setSearchQuery(query);
    const fops = activities.filter(
      (value) =>
        value.EventType.name?.toLowerCase().includes(query.toLowerCase()) ||
        value.description.toLowerCase().includes(query.toLowerCase())
    );
    setSearchedActivities(fops);
  };

  const handleFilterData = (newValue: string) => {
    console.log("newValue", newValue);
    if (newValue === "1") {
      setSearchedActivities(activities);
      return;
    }
  };

  const fetchDriverBehavior = React.useCallback(
    (withLoader = true, id: string) => {
      setIsFetching(withLoader);
      getDriverBehaviorByDriverId(token, id)
        .then((res) => {
          if (res.success) {
            setActivities(res.data.rows);
          }
        })
        .catch((_err) => {
          console.log(_err?.message);
          notify("Activity", "An error occurred", "error");
        })
        .finally(() => {
          setIsFetching(false);
        });
    },
    [token]
  );

  React.useEffect(() => {
    if (!activities) {
      return;
    }
    setSearchedActivities(activities);
  }, [activities]);

  React.useEffect(() => {
    if (!driverId) {
      return;
    }
    fetchDriverBehavior(true, driverId);
  }, [fetchDriverBehavior, driverId]);

  const rows =
    searchedActivities.length === 0 ? (
      <Center>
        <Text color={colors.titleText}>No Activity</Text>
      </Center>
    ) : (
      <>
        {searchedActivities.map((activity) => {
          return <_ActivityListCard item={activity} key={activity.id.toString()} />;
        })}
      </>
    );

  return (
    <Stack>
      <Modal
        centered
        radius="md"
        opened={visible}
        onClose={hideFilterModal}
        title="Activity Filters"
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
          defaultValue={ActivityFilters.ALL.toString()}
        >
          <div className={classes.radioContainer}>
            <Radio value={ActivityFilters.ALL.toString()} label="All" />
          </div>
        </Radio.Group>
      </Modal>
      <Flex gap={"md"} className={classes.searchContainer}>
        <TextInput
          placeholder="Search by any field"
          color={colors.titleText}
          mb="md"
          radius={"md"}
          icon={<IconSearch size={14} color={colors.borderColor} />}
          rightSection={
            <IconFilter size={14} color={colors.borderColor} onClick={showFilterModal} />
          }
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
        <ActionIcon
          variant="filled"
          radius={"md"}
          size={"2.2rem"}
          color={theme.primaryColor}
          onClick={() => fetchDriverBehavior(true, driverId || "")}
        >
          <IconReload />
        </ActionIcon>
        {/* <ActionIcon
          variant="filled"
          radius={"md"}
          size={"2.2rem"}
          color={theme.primaryColor}
          //TODO - services create button.
          onClick={() => navigate(routes.drivers.create)}
        >
          <IconPlus size={18} />
        </ActionIcon> */}
      </Flex>

      <React.Fragment>
        {isFetching ? (
          <Stack>
            <Center>
              <Loader variant="dots" />
            </Center>
          </Stack>
        ) : (
          <ScrollArea type="scroll" h={{ md: "98vh" }}>
            {rows}
          </ScrollArea>
        )}
      </React.Fragment>
    </Stack>
  );
};

export default Activities;
