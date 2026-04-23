import React, { useEffect } from "react";
import { useStyles } from "./styles";
import { useAuthContext } from "@contexts";
import {
  getDashCounts,
  getMostMileage,
  getRepeatedAlarms,
  getRepeatedMaintenance,
  getServiceCounts,
} from "@services";
import { colors } from "@theme";
import { notify } from "@utility";
import { Card, Flex, Grid, Select, Text, rem } from "@mantine/core";
import { Chart, GoogleChartOptions } from "react-google-charts";
import { DateTime } from "luxon";
import { BirdEyeView } from "../vehicles";
import { useNavigate } from "react-router-dom";
import { routes } from "@routes";

interface OwnProps {}
interface ChartData {
  data: (string | number)[][];
  total: number;
}

const Dashboard: React.FC<OwnProps> = () => {

  const navigate = useNavigate();

  // const { classes, theme } = useStyles();
  // const {
  //   state: { token },
  // } = useAuthContext();
  // // const [isFetching, setIsFetching] = React.useState(false);
  // const [serviceCounts, setServiceCounts] = React.useState<ChartData>();
  // const [forkliftCounts, setForkliftCounts] = React.useState<ChartData>();
  // const [driverCounts, setDriverCounts] = React.useState<ChartData>();
  // // const [alarms, setAlarms] = React.useState<ChartData>();
  // // const [line, setLine] = React.useState<ChartData>();
  // // const [collisionLine, setCollisionLine] = React.useState<ChartData>();
  // // const [driverActivityLine, setDriverActivityLine] = React.useState<ChartData>();
  // const [mostRepeatedAlarm, setMostRepeatedAlarm] = React.useState<ChartData>();
  // const [alarmRange, setAlarmRange] = React.useState<string>("month");
  // const [maintenanceRange, setMaintenanceRange] = React.useState<string>("month");
  // const [mileageRange, setMileageRange] = React.useState<string>("month");
  // const [mostRepeatedMaintenance, setMostRepeatedMaintenance] = React.useState<ChartData>();
  // const [mostMileage, setMostMileage] = React.useState<ChartData>();

  // const options: GoogleChartOptions = {
  //   title: "",
  //   is3D: false,
  //   height: 300,
  //   pieHole: 0.25,
  //   backgroundColor: colors.white,
  //   curveType: "function",
  //   sliceVisibilityThreshold: 0,
  //   pieSliceTextStyle: {
  //     color: colors.white,
  //   },
  //   vAxis: {
  //     titleTextStyle: {
  //       color: colors.titleText,
  //     },
  //     textStyle: {
  //       color: colors.titleText,
  //     },
  //   },
  //   hAxis: {
  //     titleTextStyle: {
  //       color: colors.titleText,
  //     },
  //     textStyle: {
  //       color: colors.titleText,
  //     },
  //   },
  //   titleTextStyle: {
  //     color: colors.titleText,
  //     fontSize: 18,
  //   },
  //   chartArea: {
  //     width: "100%",
  //     height: "80%",
  //     left: theme.spacing.md,
  //     right: theme.spacing.md,
  //   },
  //   fontSize: 16,
  //   colors: [
  //     theme.colors.green[5],
  //     theme.colors.cyan[5],
  //     theme.colors.indigo[5],
  //     theme.colors.red[5],
  //     theme.colors.blue[5],
  //     theme.colors.yellow[5],
  //     theme.colors.violet[5],
  //     theme.colors.grape[5],
  //     theme.colors.teal[5],
  //   ],
  //   legend: {
  //     textStyle: {
  //       color: colors.titleText,
  //       fontSize: 14,
  //     },
  //   },
  //   tooltip: {
  //     textStyle: {
  //       color: colors.titleText,
  //       fontSize: 16,
  //     },
  //   },
  // };

  // const calculateDates = React.useCallback((range: string) => {
  //   let startDate, endDate;
  //   const today = DateTime.now();
  //   switch (range) {
  //     case "today":
  //       startDate = today.toFormat("yyyy-MM-dd");
  //       endDate = today.toFormat("yyyy-MM-dd");
  //       break;
  //     case "month":
  //       startDate = today.startOf("month").toFormat("yyyy-MM-dd");
  //       endDate = today.toFormat("yyyy-MM-dd");
  //       break;
  //     case "90":
  //       startDate = today.minus({ days: 90 }).toFormat("yyyy-MM-dd");
  //       endDate = today.toFormat("yyyy-MM-dd");
  //       break;
  //     default:
  //       throw new Error("Invalid alarmRange value");
  //   }

  //   return { startDate, endDate };
  // }, []);

  // const fetchServiceCounts = React.useCallback(() => {
  //   getServiceCounts(token)
  //     .then((res) => {
  //       if (res.success) {
  //         const total = res.data.Completed + res.data["In Process"] + res.data.Pending;
  //         const legends = [
  //           ["Service Status", "Counts"],
  //           [`Pending (${res.data.Pending || 0})`, res.data.Pending],
  //           [`Completed (${res.data.Completed || 0})`, res.data.Completed],
  //           [`In Process (${res.data["In Process"] || 0})`, res.data["In Process"]],
  //         ];
  //         setServiceCounts({
  //           data: legends,
  //           total,
  //         });
  //       }
  //     })
  //     .catch((_err) => {
  //       notify("Service Counts", "An error occurred", "error");
  //     });
  // }, [token]);

  // const fetchDashCounts = React.useCallback(() => {
  //   getDashCounts(token)
  //     .then((res) => {
  //       if (res.success) {
  //         const {
  //           online,
  //           offline,
  //           driver_available,
  //           driver_unavailable,
  //           total_driver,
  //         } = res.data;
  //         const reporting = online;
  //         const not_reporting = offline;
  //         const vehicleLegends = [
  //           ["Vehicle Status", "Counts"],
  //           [`Reporting (${reporting || 0})`, reporting || 0],
  //           [`Not Reporting (${not_reporting || 0})`, not_reporting || 0],
  //         ];
  //         setForkliftCounts({
  //           data: vehicleLegends,
  //           total: online + offline,
  //         });
  //         //------driver counts------
  //         const unavailable = driver_unavailable < 0 ? 0 : driver_unavailable;
  //         const driverLegends = [
  //           ["Driver Status", "Counts"],
  //           [`Available (${driver_available || 0})`, driver_available],
  //           [`Unavailable (${unavailable || 0})`, unavailable],
  //         ];
  //         setDriverCounts({
  //           data: driverLegends,
  //           total: total_driver,
  //         });
  //       }
  //     })
  //     .catch((err) => {
  //       notify("Dash Counts", "An error occurred", "error");
  //       console.log(err?.message);
  //     });
  // }, [token]);

  // const fetchRepeatedMaintenance = React.useCallback(() => {
  //   const { startDate, endDate } = calculateDates(maintenanceRange);
  //   console.log("maintenance", startDate, endDate);
  //   getRepeatedMaintenance(token, startDate, endDate)
  //     .then((res) => {
  //       if (res.success) {
  //         let total = 0;
  //         const maintenanceLegends: (string | number)[][] = [["Maintenance", "Counts"]];
  //         res.result.forEach((value) => {
  //           maintenanceLegends.push([value.type_name, value.total]);
  //           total += value.total;
  //         });
  //         setMostRepeatedMaintenance({
  //           data: maintenanceLegends,
  //           total: total,
  //         });
  //       }
  //     })
  //     .catch((err) => {
  //       notify("Repeated Maintenance", "An error occurred", "error");
  //       console.log(err?.message);
  //     });
  // }, [token, calculateDates, maintenanceRange]);

  // const fetchRepeatedAlarm = React.useCallback(() => {
  //   const { startDate, endDate } = calculateDates(alarmRange);
  //   console.log(startDate, endDate);
  //   getRepeatedAlarms(token, startDate, endDate)
  //     .then((res) => {
  //       if (res.success) {
  //         let total = 0;
  //         const alarmLegends: (string | number)[][] = [["Alarms", "Counts"]];
  //         res.result.forEach((value) => {
  //           console.log(value);
  //           alarmLegends.push([value.alarm_name, value.total_alarm]);
  //           total += value.total_alarm;
  //         });
  //         setMostRepeatedAlarm({
  //           data: alarmLegends,
  //           total: total,
  //         });
  //       }
  //     })
  //     .catch((err) => {
  //       notify("Repeated Alarms", "An error occurred", "error");
  //       console.log(err?.message);
  //     });
  // }, [token, calculateDates, alarmRange]);

  // const fetchMostMileageCount = React.useCallback(() => {
  //   const { startDate, endDate } = calculateDates(mileageRange);
  //   getMostMileage(token, startDate, endDate).then((res) => {
  //     if (res.success) {
  //       let total = 0;
  //       const mileageLegends: (string | number)[][] = [["Mileage", "Counts"]];
  //       res.result.forEach((value) => {
  //         mileageLegends.push([value.name, value.mileage]);
  //         total += value.mileage;
  //       });

  //       setMostMileage({
  //         data: mileageLegends,
  //         total,
  //       });
  //     }
  //   });
  // }, [token, calculateDates, mileageRange]);

  // React.useEffect(() => {
  //   fetchDashCounts();
  //   fetchServiceCounts();
  // }, [fetchServiceCounts, fetchDashCounts]);

  // React.useEffect(() => {
  //   fetchRepeatedMaintenance();
  // }, [fetchRepeatedMaintenance]);

  // React.useEffect(() => {
  //   fetchRepeatedAlarm();
  // }, [fetchRepeatedAlarm]);

  // React.useEffect(() => {
  //   fetchMostMileageCount();
  // }, [fetchMostMileageCount]);

  // React.useEffect(() => {
  //   const alarmsData = [
  //     ["Month", "MOTOR_ALERT", "COLLISION_ALERT", "OVER_SPEEDING_ALERT"],
  //     ["May", 47, 43, 56],
  //     ["June", 84, 23, 12],
  //     ["July", 12, 4, 75],
  //     ["Aug", 45, 36, 34],
  //   ];
  //   setAlarms((_prev) => ({ data: alarmsData, total: 0 }));

  //   const lineData = [
  //     ["Day", "PT-01", "PT-02", "PT-03"],
  //     [1, 37.8, 80.8, 41.8],
  //     [2, 30.9, 69.5, 32.4],
  //     [3, 25.4, 57, 25.7],
  //     [4, 11.7, 18.8, 10.5],
  //     [5, 11.9, 17.6, 10.4],
  //     [6, 8.8, 13.6, 7.7],
  //     [7, 7.6, 12.3, 9.6],
  //     [8, 12.3, 29.2, 10.6],
  //     [9, 16.9, 42.9, 14.8],
  //     [10, 12.8, 30.9, 11.6],
  //   ];
  //   setLine((_prev) => ({ data: lineData, total: 0 }));
  // }, []);

  // React.useEffect(() => {
  //   const currentDate = DateTime.local();
  //   const last7Days = [];
  //   for (let i = 0; i < 7; i++) {
  //     const date = currentDate.minus({ days: i });
  //     last7Days.push(date.toFormat(DAY_MM_DD_YYYY));
  //   }
  //   const collisionData = [
  //     ["Day", "PT-01", "PT-02", "PT-03", "PT-04", "PT-05", "PT-06", "PT-07"],
  //     [last7Days[0], 37.8, 80.8, 41.8, 12.8, 30.9, 11.6, 45.2],
  //     [last7Days[1], 30.9, 69.5, 32.4, 16.9, 42.9, 14.8, 32],
  //     [last7Days[2], 25.4, 57, 25.7, 12.3, 29.2, 10.6, 89],
  //     [last7Days[3], 11.7, 18.8, 10.5, 7.6, 12.3, 9.6, 23],
  //     [last7Days[4], 11.9, 17.6, 10.4, 8.8, 13.6, 7.7, 56],
  //     [last7Days[5], 8.8, 13.6, 7.7, 11.9, 17.6, 10.4, 87],
  //     [last7Days[6], 7.6, 12.3, 9.6, 11.7, 18.8, 10.5, 90],
  //     // [8, 12.3, 29.2, 10.6, 25.4, 57, 25.7, 12],
  //     // [9, 16.9, 42.9, 14.8, 30.9, 69.5, 32.4, 23],
  //     // [10, 12.8, 30.9, 11.6, 37.8, 80.8, 41.8, 45],
  //   ];
  //   setCollisionLine((_prev) => ({ data: collisionData, total: 58 }));
  // }, []);

  // React.useEffect(() => {
  //   const currentDate = DateTime.local();
  //   const last7Days = [];
  //   for (let i = 0; i < 3; i++) {
  //     const date = currentDate.minus({ days: i });
  //     last7Days.push(date.toFormat(DAY_MM_DD_YYYY));
  //   }
  //   const driverActivity = [
  //     ["Day", "Driver-01", "Driver-02", "Driver-03"],
  //     [last7Days[0], 37.8, 80.8, 41.8],
  //     [last7Days[1], 30.9, 69.5, 32.4],
  //     [last7Days[2], 25.4, 57, 25.7],
  //     // [last7Days[3], 11.7, 18.8, 10.5],
  //     // [last7Days[4], 11.9, 17.6, 10.4],
  //     // [last7Days[5], 8.8, 13.6, 7.7],
  //     // [last7Days[6], 7.6, 12.3, 9.6],
  //   ];
  //   setDriverActivityLine((_prev) => ({ data: driverActivity, total: 77 }));
  // }, []);

  useEffect(()=>{
    navigate(routes.vehicles.bird_eye_view_nav("0"));
  }, []);

  return (
    <>
    {/* <BirdEyeView /> */}
    </>
    
  );
};

export { Dashboard };
