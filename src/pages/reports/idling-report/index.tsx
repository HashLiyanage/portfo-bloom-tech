import React from "react";
import { useStyles } from "./styles";
import {
  Button,
  Card,
  Center,
  Group,
  Loader,
  ScrollArea,
  Stack,
  Table,
  Text,
  rem,
} from "@mantine/core";
import { DatePickerInput, DateValue } from "@mantine/dates";
import { IconCalendar, IconFileExport } from "@tabler/icons-react";
import { colors } from "../../../theme";
import { DateTime, Duration } from "luxon";
import { DATE_FORMAT_YYYY_MM_DD } from "@helpers";
import { useParams } from "react-router-dom";
import { notify } from "../../../utils/notifications";
import { useAuthContext } from "@contexts";
import { getIdlingReportHTML } from "@utility";
import { getIdlingReport } from "@services";
//@ts-expect-error types missing
import html2pdf from "html2pdf.js";
import { DAY_MM_DD_YYYY_HH_MM_SS_A } from "@constants";
import { selectVehiclesWithDevices, useAppSelector } from "@store";

interface OwnProps {}

const CollisionReport: React.FC<OwnProps> = () => {
  const { classes } = useStyles();
  const {
    state: { token, user },
  } = useAuthContext();
  const { data: vehicles } = useAppSelector(selectVehiclesWithDevices);
  const [startDate, setStartDate] = React.useState(new Date());
  const [endDate, setEndDate] = React.useState(new Date());
  const [records, setRecords] = React.useState<IIdlingReport[]>([]);
  const { vehicleId } = useParams();
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [vehicle, setVehicle] = React.useState<IVehicleWithDevice | undefined>(undefined);

  const handleSearch = () => {
    if (!vehicle?.device?.IMEI) {
      notify("Alerts", "No such device found", "error");
      return;
    }
    fetchIdlingReport(startDate, endDate, vehicle?.device?.IMEI);
  };

  const fetchIdlingReport = React.useCallback(
    (start: Date, end: Date, IMEI: string) => {
      setIsLoading(true);
      getIdlingReport(token, {
        IMEI,
        startDate: DateTime.fromJSDate(start).toFormat("yyyy-MM-dd"),
        endDate: DateTime.fromJSDate(end).toFormat("yyyy-MM-dd"),
      })
        .then((res) => {
          if (res?.success) {
            setRecords(res.result);
          }
        })
        .catch((_err) => {
          notify("Alerts", "An error occurred.", "error");
        })
        .finally(() => {
          setIsLoading(false);
        });
    },
    [token]
  );

  React.useEffect(() => {
    if (!vehicle?.device?.IMEI) return;
    fetchIdlingReport(startDate, endDate, vehicle?.device?.IMEI);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchIdlingReport, vehicle]);

  React.useEffect(() => {
    console.log("service => useLayoutEffect");
    if (!vehicleId) return;
    const vehicle = vehicles?.find((item) => item.id.toString() === vehicleId);
    if (vehicle) {
      setVehicle(vehicle);
    }
  }, [vehicles, vehicleId]);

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
    const html = getIdlingReportHTML(
      "Idling Report",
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
      filename: `Idling-Report-${stDate.getFullYear()}-${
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
        {records.map((item) => (
          <tr key={item._id}>
            <td>{vehicle?.reg_no}</td>
            <td>{DateTime.fromISO(item.start_time).toFormat(DAY_MM_DD_YYYY_HH_MM_SS_A)}</td>
            <td>
              {item.start_latitude},{item.start_longitude}
            </td>
            <td>{DateTime.fromISO(item.end_time).toFormat(DAY_MM_DD_YYYY_HH_MM_SS_A)}</td>
            <td>
              {item.end_latitude},{item.end_longitude}
            </td>
            <td>{Duration.fromMillis(item.duration * 1000).toFormat("hh:mm:ss")}</td>
          </tr>
        ))}
      </>
    );

  return (
    <Stack spacing={rem(5)}>
      <Text fz={rem(25)} color={colors.titleText}>
        Truck Maintenance Report
      </Text>
      <Card radius={"md"} shadow="md" sx={{ minHeight: "94vh" }}>
        {/* <Flex direction={"column"} align={"center"} justify={"flex-start"}>
          <Text color={colors.titleText}>{vehicle?.reg_no}</Text>
          <Text color={colors.titleText}>{vehicle?.serial_number}</Text>
          <Text color={colors.titleText}>{vehicle?.fuel_type_name}</Text>
        </Flex> */}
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
                  <th>Idling On Date/Time</th>
                  <th>Idling On Location</th>
                  <th>Idling Off Date/Time</th>
                  <th>Idling Off Location</th>
                  <th>
                    Idling Duration <br /> (hh:mm:ss)
                  </th>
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

export default CollisionReport;
