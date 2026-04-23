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
import { getVehicleChecklistReport } from "@services";
//@ts-expect-error types missing
import html2pdf from "html2pdf.js";
import { DAY_MM_DD_YYYY_HH_MM_SS_A } from "@constants";
import { selectVehiclesWithDevices, useAppSelector } from "@store";

interface OwnProps {}

const VehicleChecklistReport: React.FC<OwnProps> = () => {
  const { classes } = useStyles();
  const {
    state: { token, user },
  } = useAuthContext();
  const { data: vehicles } = useAppSelector(selectVehiclesWithDevices);
  const [startDate, setStartDate] = React.useState(new Date());
  const [endDate, setEndDate] = React.useState(new Date());
  const [records, setRecords] = React.useState<IVehicleChecklistReport[]>([]);
  const { vehicleId } = useParams();
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [vehicle, setVehicle] = React.useState<IVehicle | undefined>(undefined);

  const fetchVehicleChecklistReport = React.useCallback(
    (start: Date, end: Date, id: string) => {
      setIsLoading(true);
      getVehicleChecklistReport(token, {
        startDate: DateTime.fromJSDate(start).toFormat("yyyy-MM-dd"),
        endDate: DateTime.fromJSDate(end).toFormat("yyyy-MM-dd"),
        vehicleId: id,
      })
        .then((res) => {
          if (res.success) {
            setRecords(res.result || []);
          }
        })
        .catch((_err) => {
          notify("Error", "Something went wrong", "error");
        })
        .finally(() => {
          setIsLoading(false);
        });
    },
    [token],
  );

  const handleSearch = () => {
    if (!vehicleId) {
      notify("Error", "Invalid vehicle Id", "error");
      return;
    }

    fetchVehicleChecklistReport(startDate, endDate, vehicleId);
  };

  React.useEffect(() => {
    if (!vehicleId) {
      return;
    }

    fetchVehicleChecklistReport(startDate, endDate, vehicleId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchVehicleChecklistReport, vehicleId]);

  React.useEffect(() => {
    if (!vehicleId) return;
    const selectedVehicle = vehicles?.find(
      (item) => item.id.toString() === vehicleId,
    );
    if (selectedVehicle) {
      setVehicle(selectedVehicle);
    }
  }, [vehicleId, vehicles]);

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

    const rows = records
      .map((item, index) => {
        const bgColor = index % 2 === 0 ? "#eeeeee" : "white";
        return `
                    <tr style="background-color: ${bgColor};">
                        <td style="font-family: Arial, Helvetica, sans-serif;text-align: center;">${
                          item.vehicle_reg_no || vehicle?.reg_no || "N/A"
                        }</td>
                        <td style="font-family: Arial, Helvetica, sans-serif;text-align: center;">${
                          item.driver_name || "N/A"
                        }</td>
                        <td style="font-family: Arial, Helvetica, sans-serif;text-align: center;">${DateTime.fromISO(
                          item.submitted_at,
                        ).toFormat(DAY_MM_DD_YYYY_HH_MM_SS_A)}</td>
                        <td style="font-family: Arial, Helvetica, sans-serif;text-align: center;">${
                          item.task_id ?? "-"
                        }</td>
                        <td style="font-family: Arial, Helvetica, sans-serif;text-align: center;">${
                          item.checklist_items.length > 0 ?
                            item.checklist_items.join(", ")
                          : "-"
                        }</td>
                    </tr>
                `;
      })
      .join("");

    const html = `
            <html>
                <body>
                    <h3 style="font-family: Helvetica, sans-serif;text-align: center;">Vehicle Checklist Report</h3>
                    <h3 style="font-family: Helvetica, sans-serif;text-align: center;">${
                      vehicle?.reg_no || "N/A"
                    }</h3>
                    <h4 style="font-family: Helvetica, sans-serif;text-align: center;">Serial No. ${
                      vehicle?.serial_number || "N/A"
                    } Type: ${vehicle?.fuel_type_name || "N/A"}</h4>
                    <h4 style="font-family: Helvetica, sans-serif;text-align: center;">Start Date: ${DATE_FORMAT_YYYY_MM_DD(
                      stDate,
                    )} End Date: ${DATE_FORMAT_YYYY_MM_DD(enDate)}</h4>
                    <table style="width: 100%;border-collapse: collapse;">
                        <tr style="background-color: #4caf50; color: white;font-family: Arial, Helvetica, sans-serif;">
                            <td style="font-family: Arial, Helvetica, sans-serif;text-align: center;">Vehicle</td>
                            <td style="font-family: Arial, Helvetica, sans-serif;text-align: center;">Driver</td>
                            <td style="font-family: Arial, Helvetica, sans-serif;text-align: center;">Submitted At</td>
                            <td style="font-family: Arial, Helvetica, sans-serif;text-align: center;">Task</td>
                            <td style="font-family: Arial, Helvetica, sans-serif;text-align: center;">Checklist Items</td>
                        </tr>
                        ${rows}
                    </table>
                    <footer style="display: flex; flex-direction: row; justify-content: space-between;">
                        <p style="font-family: Arial, Helvetica, sans-serif;text-align: center;">Printed by ${
                          user?.email || "N/A"
                        }</p>
                        <p style="font-family: Arial, Helvetica, sans-serif;text-align: center;">Printed on ${new Date().toDateString()} ${new Date().toLocaleTimeString()}</p>
                    </footer>
                </body>
            </html>
        `;

    const element = document.createElement("prod-report");
    element.innerHTML = html;

    const opt = {
      margin: 0.2,
      filename: `Vehicle-Checklist-Report-${stDate.getFullYear()}-${
        stDate.getMonth() + 1
      }-${stDate.getDate()}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "in", format: "A4", orientation: "portrait" },
    };

    html2pdf().set(opt).from(element).toPdf().save();
  };

  const rows =
    records.length === 0 ?
      <tr>
        <td colSpan={6}>
          <Center>
            <Text color={colors.titleText}>No data to display</Text>
          </Center>
        </td>
      </tr>
    : <>
        {records.map((item) => (
          <tr key={item.id}>
            <td>{item.vehicle_reg_no || vehicle?.reg_no || "N/A"}</td>
            <td>{item.driver_name || "N/A"}</td>
            <td>
              {DateTime.fromISO(item.submitted_at).toFormat(
                DAY_MM_DD_YYYY_HH_MM_SS_A,
              )}
            </td>
            <td>{item.task_id ?? "-"}</td>
            <td>{item.source || "-"}</td>
            <td>
              {item.checklist_items.length > 0 ?
                item.checklist_items.join(", ")
              : "-"}
            </td>
          </tr>
        ))}
      </>;

  return (
    <Stack spacing={rem(5)}>
      <Text fz={rem(25)} color={colors.titleText}>
        Vehicle Checklist Report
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
              icon={
                <IconCalendar
                  size="1.2rem"
                  stroke={1.5}
                  color={colors.titleText}
                />
              }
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
              icon={
                <IconCalendar
                  size="1.2rem"
                  stroke={1.5}
                  color={colors.titleText}
                />
              }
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
        {isLoading ?
          <Center mt={"xs"}>
            <Loader size={"lg"} variant="dots" />
          </Center>
        : <ScrollArea>
            <Table sx={{ minWidth: "1000px" }} verticalSpacing="sm">
              <thead>
                <tr>
                  <th>Vehicle</th>
                  <th>Driver</th>
                  <th>Submitted At</th>
                  <th>Task ID</th>
                  <th>Source</th>
                  <th>Checklist Items</th>
                </tr>
              </thead>
              <tbody>{rows}</tbody>
            </Table>
          </ScrollArea>
        }
      </Card>
    </Stack>
  );
};

export default VehicleChecklistReport;
