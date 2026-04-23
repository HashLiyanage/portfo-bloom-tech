import React from "react";
import { ActionIcon, Grid, ScrollArea, Stack, rem } from "@mantine/core";
import { colors } from "../../../theme";
import { routes } from "@routes";
import { Outlet, useNavigate, useParams } from "react-router-dom";
import { Error404 } from "@pages";
import { IconArrowLeft } from "@tabler/icons-react";
import { _ReportCard } from "../components";
import { _SelectedVehicleInfoCard } from "../../vehicles/components";
import { selectVehiclesWithDevices, useAppSelector } from "@store";

interface OwnProps { }

const Reports: React.FC<OwnProps> = () => {
  const { vehicleId } = useParams();
  const navigate = useNavigate();
  const { data: vehicles } = useAppSelector(selectVehiclesWithDevices);
  const [vehicle, setVehicle] = React.useState<IVehicleWithDevice | undefined>(undefined);

  React.useEffect(() => {
    if (!vehicleId) return;
    navigate(routes.reports.collision_report_nav(vehicleId));
    const item = vehicles.find((vehicle) => vehicle.id.toString() === vehicleId);
    setVehicle(item);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vehicleId]);

  if (!vehicleId) {
    return <Error404 />;
  } else {
    return (
      <Grid>
        <Grid.Col sm={12} md={4}>
          <ScrollArea h={"92vh"} type="scroll">
            <Stack spacing={rem(8)} mt={rem(8)}>
              <ActionIcon variant="subtle" onClick={() => navigate(routes.vehicles.list)}>
                <IconArrowLeft size="1rem" color={colors.titleText} />
              </ActionIcon>
              {/* <_SelectedVehicleInfoCard item={vehicle} onClick={() => { }} /> */}

              <_ReportCard
                title="Truck List"
                onClick={() => {
                  navigate(routes.reports.forklift_utilization_report_nav(vehicleId));
                }}
              />
              <_ReportCard
                title="Drivers List"
                onClick={() => {
                  navigate(routes.reports.driver_performance_report_nav(vehicleId));
                }}
              />
              <_ReportCard
                title="Drivers leave report"
                onClick={() => {
                  navigate(routes.reports.collision_report_nav(vehicleId));
                }}
              />
              <_ReportCard
                title="Truck maintenance report"
                onClick={() => {
                  navigate(routes.reports.idling_report_nav(vehicleId));
                }}
              />
              <_ReportCard
                title="Tasks reports"
                onClick={() => {
                  navigate(routes.reports.checklist_report_nav(vehicleId));
                }}
              />
              <_ReportCard
                title="Customers list and tasks report"
                onClick={() => {
                  navigate(routes.reports.over_speeding_report_nav(vehicleId));
                }}
              />


              {/* <_ReportCard
                title="Checklist Report"
                onClick={() => {
                  navigate(routes.reports.checklist_report_nav(vehicleId));
                }}
              />
              <_ReportCard
                title="Collision Report"
                onClick={() => {
                  navigate(routes.reports.collision_report_nav(vehicleId));
                }}
              />
              <_ReportCard
                title="Fleet Utilization Report"
                onClick={() => navigate(routes.reports.forklift_utilization_report_nav(vehicleId))}
              />
              <_ReportCard
                title="Fleet Breakdown Report"
                onClick={() => {
                  navigate(routes.reports.forklift_breakdown_report_nav(vehicleId));
                }}
              />
              <_ReportCard
                title="Over Speeding Report"
                onClick={() => {
                  navigate(routes.reports.over_speeding_report_nav(vehicleId));
                }}
              />
              <_ReportCard
                title="Driver Performance Report"
                onClick={() => {
                  navigate(routes.reports.driver_performance_report_nav(vehicleId));
                }}
              />
              <_ReportCard
                title="Fleet Maintenance Report"
                onClick={() => {
                  navigate(routes.reports.forklift_maintenance_report_nav(vehicleId));
                }}
              />
              <_ReportCard
                title="Idling Report"
                onClick={() => {
                  navigate(routes.reports.idling_report_nav(vehicleId));
                }}
              />
              <_ReportCard
                title="Ignition Report"
                onClick={() => {
                  navigate(routes.reports.ignition_report_nav(vehicleId));
                }}
              />
              <_ReportCard
                title="History Report"
                onClick={() => {
                  navigate(routes.reports.history_report_nav(vehicleId));
                }}
              />
              <_ReportCard
                title="Driver Activity Report"
                onClick={() => {
                  navigate(routes.reports.driver_activity_report);
                }}
              /> */}
            </Stack>
          </ScrollArea>
        </Grid.Col>
        <Grid.Col sm={12} md={8}>
          <ScrollArea h={"94vh"} type="scroll">
            <Outlet />
          </ScrollArea>
        </Grid.Col>
      </Grid>
    );
  }
};

export default Reports;
