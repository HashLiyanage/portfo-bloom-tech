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
import { DateTime } from "luxon";
import { DATE_FORMAT_YYYY_MM_DD } from "@helpers";
import { useParams } from "react-router-dom";
import { notify } from "../../../utils/notifications";
import { useAuthContext } from "@contexts";
import { getIgnitionReportHTML } from "@utility";
import { getIgnitionReport, getVehicleById } from "@services";
//@ts-expect-error types missing
import html2pdf from "html2pdf.js";
import { DAY_MM_DD_YYYY_HH_MM_SS_A } from "@constants";
import { useAppSelector } from "@store";

interface OwnProps {}

const CollisionReport: React.FC<OwnProps> = () => {
  const { classes } = useStyles();
  const {
    state: { token, user },
  } = useAuthContext();
  const [startDate, setStartDate] = React.useState(new Date());
  const [endDate, setEndDate] = React.useState(new Date());
  const [records, setRecords] = React.useState<IIgnitionReport[]>([]);
  const { vehicleId } = useParams();
  const { data } = useAppSelector((state) => state.devices);
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [vehicle, setVehicle] = React.useState<IVehicle | undefined>(undefined);
  const [device, setDevice] = React.useState<IDevice | undefined>(undefined);

  const handleSearch = () => {
    if (!device) {
      notify("Ignition Report", "Device not found", "error");
      return;
    }
    fetchIgnitionReport(startDate, endDate, device?.IMEI);
  };

  const getVehicle = React.useCallback(
    (id: string) => {
      getVehicleById(token, id)
        .then((res) => {
          if (res.success) {
            setVehicle(res.data);
          }
        })
        .catch((_err) => {
          console.log(_err?.message);
        });
    },
    [token]
  );

  const fetchIgnitionReport = React.useCallback(
    (startDate: Date, endDate: Date, IMEI: string, date = new Date()) => {
      setIsLoading(true);
      const startDateString = startDate
        ? DATE_FORMAT_YYYY_MM_DD(startDate)
        : DATE_FORMAT_YYYY_MM_DD(date);
      const endDateString = endDate
        ? DATE_FORMAT_YYYY_MM_DD(endDate)
        : DATE_FORMAT_YYYY_MM_DD(date);
      const dateString = date ? DATE_FORMAT_YYYY_MM_DD(date) : DATE_FORMAT_YYYY_MM_DD(startDate);
      console.log(dateString);
      getIgnitionReport(token, {
        IMEI,
        startDate: startDateString,
        endDate: endDateString,
      })
        .then((res) => {
          if (res.success) {
            setRecords(res.result);
          }
        })
        .catch((err) => {
          console.log(err?.message);
          notify("Ignition Report", "An error occurred", "error");
        })
        .finally(() => {
          setIsLoading(false);
        });
    },
    [token]
  );

  React.useEffect(() => {
    if (!vehicle) {
      return;
    }
    const index = data.rows.findIndex((item) => item.id === vehicle.device_id);
    if (index === -1) {
      notify("Ignition Report", "Device not found", "error");
      return;
    }
    const device = data.rows[index];
    setDevice(device);
    fetchIgnitionReport(startDate, endDate, device.IMEI);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchIgnitionReport, vehicle]);

  React.useEffect(() => {
    console.log("service => useLayoutEffect");
    if (!vehicleId) return;
    getVehicle(vehicleId);
  }, [getVehicle, vehicleId]);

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
    const html = getIgnitionReportHTML(
      "Ignition Report",
      records,
      vehicle?.reg_no || "N/A",
      vehicle?.fuel_type_name || "N/A",
      vehicle?.serial_number || "N/A",
      user?.email || "N/A",
      DATE_FORMAT_YYYY_MM_DD(stDate),
      DATE_FORMAT_YYYY_MM_DD(enDate)
    );
    const element = document.createElement("ignition-report");
    element.innerHTML = html;
    const opt = {
      margin: 0.2,
      filename: `Ignition-Report-${stDate.getFullYear()}-${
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
            <td>
              {DateTime.fromISO(item.start_time, { zone: "utc" })
                .toLocal()
                .toFormat(DAY_MM_DD_YYYY_HH_MM_SS_A)}
            </td>
            <td>
              {item.start_latitude}, {item.start_longitude}
            </td>
            <td>
              {DateTime.fromISO(item.end_time, { zone: "utc" })
                .toLocal()
                .toFormat(DAY_MM_DD_YYYY_HH_MM_SS_A)}
            </td>
            <td>
              {item.end_latitude}, {item.end_longitude}
            </td>
          </tr>
        ))}
      </>
    );

  return (
    <Stack spacing={rem(5)}>
      <Text fz={rem(25)} color={colors.titleText}>
        Ignition Report
      </Text>
      <Card radius={"md"} shadow="md" sx={{ minHeight: "94vh" }}>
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
                  <th>Ignition ON Date/Time</th>
                  <th>Ignition ON Location</th>
                  <th>Ignition OFF Date/Time</th>
                  <th>Ignition OFF Location</th>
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
