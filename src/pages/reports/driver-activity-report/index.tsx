import React from "react";
import { useStyles } from "./styles";
import {
  Avatar,
  Button,
  Card,
  Center,
  Flex,
  Group,
  Loader,
  ScrollArea,
  Select,
  Stack,
  Table,
  Text,
  rem,
} from "@mantine/core";
import { DatePickerInput, DateValue } from "@mantine/dates";
import { IconCalendar, IconFileExport } from "@tabler/icons-react";
import { colors } from "../../../theme";
import { DateTime } from "luxon";
import { DATE_FORMAT_YYYY_MM_DD } from "@helpers";
import { useParams } from "react-router-dom";
import { notify } from "../../../utils/notifications";
import { useAuthContext } from "@contexts";
import { getActivityReportHTML } from "@utility";
import { getDrivers, getUtilizationReport } from "@services";
//@ts-expect-error types missing
import html2pdf from "html2pdf.js";
import { DAY_MM_DD_YYYY_HH_MM_SS_A } from "@constants";
import { BASE_URL } from "@api";
import { selectVehiclesWithDevices, useAppSelector } from "@store";

interface OwnProps {}

const DriverActivityReport: React.FC<OwnProps> = () => {
  const { classes } = useStyles();
  const {
    state: { token, user },
  } = useAuthContext();
  const { data: vehicles } = useAppSelector(selectVehiclesWithDevices);
  const [startDate, setStartDate] = React.useState(new Date());
  const [endDate, setEndDate] = React.useState(new Date());
  const [records, setRecords] = React.useState<IUtilizationReport[]>([]);
  const { vehicleId } = useParams();
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [vehicle, setVehicle] = React.useState<IVehicle | undefined>(undefined);
  const [driversDropdownList, setDriversDropdownList] = React.useState<IDriverDropDown[]>([]);
  const [driverUserId, setDriverUserId] = React.useState("");

  const handleSearch = () => {
    if (!vehicleId) {
      notify("Error", "Invalid vehicle Id", "error");
      return;
    }
    fetchProductionReports(startDate, endDate, vehicleId);
  };

  const fetchProductionReports = React.useCallback(
    (start: Date, end: Date, id: string) => {
      setIsLoading(true);
      getUtilizationReport(token, {
        startDate: DateTime.fromJSDate(start).toFormat("yyyy-MM-dd"),
        endDate: DateTime.fromJSDate(end).toFormat("yyyy-MM-dd"),
        vehicleId: id,
      })
        .then((res) => {
          if (res.success) {
            const rec = res.result.filter((item) => item.user_id.toString() === driverUserId);
            setRecords(rec);
          }
        })
        .catch((_err) => {
          notify("Error", "An error occurred.", "error");
        })
        .finally(() => {
          setIsLoading(false);
        });
    },
    [token, driverUserId]
  );

  React.useEffect(() => {
    if (!vehicleId) return;
    fetchProductionReports(startDate, endDate, vehicleId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchProductionReports]);

  React.useEffect(() => {
    console.log("service => useLayoutEffect");
    if (!vehicleId) return;
    const vehicle = vehicles.find((item) => item.id.toString() === vehicleId);
    if (vehicle) {
      setVehicle(vehicle);
    }
  }, [vehicleId, vehicles]);

  React.useEffect(() => {
    if (!token) {
      return;
    }
    getDrivers(token).then((res) => {
      if (res.success) {
        const dropdown: IDriverDropDown[] = res.data.rows.map((driver) => ({
          image: driver.picture,
          label: driver.name,
          value: driver.user_id.toString(),
          description: driver.email,
        }));
        setDriversDropdownList(dropdown);
      }
    });
  }, [token]);

  const handleChangeStartDate = (value: DateValue) => {
    if (!value) return;
    setStartDate(value);
  };

  const handleChangeEndDate = (value: DateValue) => {
    if (!value) return;
    setEndDate(value);
  };

  const handleExportPDF = async () => {
    const stDate = startDate ? startDate : new Date();
    const enDate = endDate ? endDate : new Date();
    if (records.length === 0) {
      notify("Export PDF", "No data to export", "error");
      return;
    }
    notify("Export PDF", "Please wait...", "success");
    const html = getActivityReportHTML(
      "Driver Activity Report",
      records,
      vehicle?.reg_no || "N/A",
      vehicle?.fuel_type_name || "N/A",
      vehicle?.serial_number || "N/A",
      user?.email || "N/A",
      DATE_FORMAT_YYYY_MM_DD(stDate),
      DATE_FORMAT_YYYY_MM_DD(enDate)
    );
    const element = document.createElement("prod-report");
    element.innerHTML = html;
    const opt = {
      margin: 0.2,
      filename: `Driver-Activity-Report-${stDate.getFullYear()}-${
        stDate.getMonth() + 1
      }-${stDate.getDate()}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "in", format: "A4", orientation: "portrait" },
    };
    html2pdf().set(opt).from(element).toPdf().save();
  };

  const rows =
    records.length === 0 ? (
      <tr>
        <td colSpan={5}>
          <Center>
            <Text color={colors.titleText}>No data to display</Text>
          </Center>
        </td>
      </tr>
    ) : (
      <>
        {records.map((item, index) => (
          <tr key={index}>
            <td>{vehicle?.reg_no}</td>
            <td>{item?.driver_name}</td>
            <td>{DateTime.fromISO(item.start_time).toFormat(DAY_MM_DD_YYYY_HH_MM_SS_A)}</td>
            <td>{DateTime.fromISO(item.end_time).toFormat(DAY_MM_DD_YYYY_HH_MM_SS_A)}</td>
            <td>
              <Flex wrap={"wrap"}>{item.checklist}</Flex>
            </td>
          </tr>
        ))}
      </>
    );

  return (
    <Stack spacing={rem(5)}>
      <Text fz={rem(25)} color={colors.titleText}>
        Driver Activity Report
      </Text>
      <Card radius={"md"} shadow="md" sx={{ minHeight: "94vh" }}>
        <Group grow>
          <Select
            radius="md"
            withinPortal
            label="Driver"
            placeholder="Select driver"
            itemComponent={SelectItem}
            data={driversDropdownList}
            searchable
            value={driverUserId}
            maxDropdownHeight={300}
            defaultValue={"None"}
            nothingFound="Nothing found"
            error={!driverUserId ? "Select Driver" : null}
            onChange={(value) => {
              if (!value) return;
              setDriverUserId(value);
            }}
            filter={(value, item) => item.value.toLowerCase().includes(value.toLowerCase().trim())}
          />
        </Group>
        <div className={classes.controlsContainer}>
          <Group>
            <DatePickerInput
              radius={"md"}
              label="Start Date"
              placeholder="Pick Date"
              value={startDate}
              onChange={handleChangeStartDate}
              required
              withAsterisk={false}
              icon={<IconCalendar size="1.2rem" stroke={1.5} color={colors.titleText} />}
              styles={{
                input: {
                  width: 200,
                },
              }}
            />
            <DatePickerInput
              radius={"md"}
              label="End Date"
              placeholder="Pick Date"
              value={endDate}
              onChange={handleChangeEndDate}
              required
              withAsterisk={false}
              icon={<IconCalendar size="1.2rem" stroke={1.5} color={colors.titleText} />}
              styles={{
                input: {
                  width: 200,
                },
              }}
            />
          </Group>
          <Group>
            <Button
              variant="filled"
              radius={"md"}
              leftIcon={<IconFileExport size="1.2rem" stroke={2} />}
              size="sm"
              onClick={handleSearch}
            >
              Search
            </Button>
            <Button
              variant="filled"
              radius={"md"}
              leftIcon={<IconFileExport size="1.2rem" stroke={2} />}
              size="sm"
              onClick={handleExportPDF}
            >
              Export PDF
            </Button>
          </Group>
        </div>
        {isLoading ? (
          <Center mt={"xs"}>
            <Loader size={"lg"} variant="dots" />
          </Center>
        ) : (
          <ScrollArea>
            <Table sx={{ minWidth: "800px" }} verticalSpacing="sm">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Driver</th>
                  <th>Start Date/Time</th>
                  <th>End Date/Time</th>
                  <th>Checklist</th>
                </tr>
              </thead>
              <tbody>{rows}</tbody>
            </Table>
          </ScrollArea>
        )}
      </Card>
    </Stack>
  );
};

export default DriverActivityReport;

interface ItemProps extends React.ComponentPropsWithoutRef<"div"> {
  image: string;
  label: string;
  description: string;
}

const SelectItem = React.forwardRef<HTMLDivElement, ItemProps>(
  ({ image, label, description, ...others }: ItemProps, ref) => (
    <div ref={ref} {...others}>
      <Group noWrap>
        <Avatar src={image ? `${BASE_URL}${image}` : "/user.png"} />
        <div>
          <Text size="sm">{label}</Text>
          <Text size="xs" opacity={0.65}>
            {description}
          </Text>
        </div>
      </Group>
    </div>
  )
);
