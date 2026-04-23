import {
  _AppShell,
  _PublicPagesShell,
  _RequireAuth,
  _SocketWrapper,
} from "@components";
import {
  Dashboard,
  Error404,
  ForgotPassword,
  Login,
  Register,
  _VerifyOTP,
  Settings,
  Vehicles,
  Containers,
  Drivers,
  Services,
  Pois,
  Reports,
  PublicOrder,
  PublicMyTasks,
} from "@pages";
import { routes } from "./routes";
import { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import TopBarProgress from "react-topbar-progress-indicator";
import React from "react";

interface OwnProps {}
const MainApp: React.FC<OwnProps> = () => {
  //vehicles
  const _RequestService = lazy(() => import("../pages/vehicles/req-service"));
  const _VehicleDetails = lazy(() => import("../pages/vehicles/details"));
  const _UpdateVehicles = lazy(() => import("../pages/vehicles/update"));
  const _ViewOnMap = lazy(() => import("../pages/vehicles/on-map"));
  const _BirdEyeView = lazy(() => import("../pages/vehicles/bird-eye-view"));
  const _Fences = lazy(() => import("../pages/vehicles/fences"));
  const _Trips = lazy(() => import("../pages/vehicles/trips"));

  //container
  const _CRequestService = lazy(
    () => import("../pages/containers/req-service"),
  );
  const _CVehicleDetails = lazy(() => import("../pages/containers/details"));
  const _CUpdateVehicles = lazy(() => import("../pages/containers/update"));
  const _CViewOnMap = lazy(() => import("../pages/containers/on-map"));
  const _CBirdEyeView = lazy(() => import("../pages/containers/bird-eye-view"));
  const _CFences = lazy(() => import("../pages/containers/fences"));
  const _CTrips = lazy(() => import("../pages/containers/trips"));

  //reports
  const _CollisionReport = lazy(
    () => import("../pages/reports/collision-report"),
  );
  const _DriverPerformanceReport = lazy(
    () => import("../pages/reports/driver-performance-report"),
  );
  const _ForkliftBreakdownReport = lazy(
    () => import("../pages/reports/fleet-breakdown-report"),
  );
  const _ForkliftMaintenanceReport = lazy(
    () => import("../pages/reports/fleet-maintenance-report"),
  );
  const _ForkliftUtilizationReport = lazy(
    () => import("../pages/reports/fleet-utilization-report"),
  );
  const _VehicleChecklistReport = lazy(
    () => import("../pages/reports/vehicle-checklist"),
  );
  const _HistoryReport = lazy(() => import("../pages/reports/history-report"));
  const _IdlingReport = lazy(() => import("../pages/reports/idling-report"));
  const _IgnitionReport = lazy(
    () => import("../pages/reports/ignition-report"),
  );
  const _OverSpeedingReport = lazy(
    () => import("../pages/reports/over-speeding-report"),
  );
  const _DriverActivityReport = lazy(
    () => import("../pages/reports/driver-activity-report"),
  );
  //service
  const _ServiceDetails = lazy(() => import("../pages/services/details"));
  //drivers
  const _DriverDetails = lazy(() => import("../pages/drivers/details"));
  const _AddDriver = lazy(() => import("../pages/drivers/create"));
  const _UpdateDriver = lazy(() => import("../pages/drivers/update"));
  const _Activities = lazy(() => import("../pages/drivers/activities"));
  const _AddActivity = lazy(() => import("../pages/drivers/add-activity"));
  //settings
  const _ChangePassword = lazy(
    () => import("../pages/settings/change-password"),
  );
  const _AppTheme = lazy(() => import("../pages/settings/app-theme"));
  const _VehicleIcons = lazy(() => import("../pages/settings/vehicle-icons"));
  const _ChecklistManagement = lazy(
    () => import("../pages/settings/checklist-management"),
  );
  const _BannerManagement = lazy(
    () => import("../pages/settings/banner-management"),
  );
  const _UserManagement = lazy(
    () => import("../pages/settings/user-management"),
  );
  //notifications
  const _Notification = lazy(() => import("../pages/notification"));
  //help
  const _Help = lazy(() => import("../pages/help"));
  //about
  const _About = lazy(() => import("../pages/about"));

  //dashboard
  const _JobDetail = lazy(() => import("../pages/dashboard/job-detail"));

  return (
    <Routes>
      <Route path="/" element={<Navigate to={routes.dashboard.home} />} />
      <Route path={routes.auth.login} element={<Login />} />
      <Route path={routes.auth.register} element={<Register />} />
      <Route path={routes.auth.forget_password} element={<ForgotPassword />} />
      <Route path={routes.auth.verify_otp} element={<_VerifyOTP />} />
      <Route
        path="/containers"
        element={<Navigate to={routes.containers.list} replace />}
      />
      <Route
        path={routes.public.order}
        element={
          <_RequireAuth>
            <_PublicPagesShell
              page={<SuspendedView children={<PublicOrder />} />}
            />
          </_RequireAuth>
        }
      />
      <Route
        path={routes.public.myTasks}
        element={
          <_RequireAuth>
            <_PublicPagesShell
              page={<SuspendedView children={<PublicMyTasks />} />}
            />
          </_RequireAuth>
        }
      />
      <Route
        path={routes.dashboard.home}
        element={
          <_RequireAuth
            children={
              <_AppShell page={<SuspendedView children={<Dashboard />} />} />
            }
          />
        }
      />
      <Route
        path={routes.dashboard.jobDetail}
        element={
          <_RequireAuth
            children={
              <_AppShell page={<SuspendedView children={<_JobDetail />} />} />
            }
          />
        }
      />

      {/* vehicles */}
      <Route
        path={routes.vehicles.fences}
        element={
          <_RequireAuth
            children={
              <_AppShell page={<SuspendedView children={<_Fences />} />} />
            }
          />
        }
      />
      <Route
        path={routes.vehicles.trips}
        element={
          <_RequireAuth
            children={
              <_AppShell page={<SuspendedView children={<_Trips />} />} />
            }
          />
        }
      />
      {/* bird-eye-view */}
      <Route
        path={routes.vehicles.bird_eye_view}
        element={
          <_RequireAuth
            children={
              <_AppShell page={<SuspendedView children={<_BirdEyeView />} />} />
            }
          />
        }
      />
      {/* nested routes */}
      <Route
        path={routes.vehicles.list}
        element={<_RequireAuth children={<_AppShell page={<Vehicles />} />} />}
      >
        <Route
          path={routes.vehicles.add}
          element={<SuspendedView children={<Error404 />} />}
        />
        <Route
          path={routes.vehicles.edit}
          element={<SuspendedView children={<_UpdateVehicles />} />}
        />
        <Route
          path={routes.vehicles.details}
          element={<SuspendedView children={<_VehicleDetails />} />}
        />
        <Route
          path={routes.vehicles.on_map}
          element={<SuspendedView children={<_ViewOnMap />} />}
        />
        <Route
          path={routes.vehicles.req_service}
          element={<SuspendedView children={<_RequestService />} />}
        />
      </Route>

      <Route
        path={routes.containers.list}
        element={
          <_RequireAuth children={<_AppShell page={<Containers />} />} />
        }
      >
        <Route
          path={routes.containers.add}
          element={<SuspendedView children={<Error404 />} />}
        />
        <Route
          path={routes.containers.edit}
          element={<SuspendedView children={<_CUpdateVehicles />} />}
        />
        <Route
          path={routes.containers.details}
          element={<SuspendedView children={<_CVehicleDetails />} />}
        />
        <Route
          path={routes.containers.on_map}
          element={<SuspendedView children={<_CViewOnMap />} />}
        />
        <Route
          path={routes.containers.req_service}
          element={<SuspendedView children={<_CRequestService />} />}
        />
      </Route>

      {/* reports */}
      <Route
        path={routes.reports.reports}
        element={<_RequireAuth children={<_AppShell page={<Reports />} />} />}
      >
        <Route
          path={routes.reports.checklist_report}
          element={<SuspendedView children={<_VehicleChecklistReport />} />}
        />
        <Route
          path={routes.reports.collision_report}
          element={<SuspendedView children={<_CollisionReport />} />}
        />
        <Route
          path={routes.reports.forklift_utilization_report}
          element={<SuspendedView children={<_ForkliftUtilizationReport />} />}
        />
        <Route
          path={routes.reports.forklift_breakdown_report}
          element={<SuspendedView children={<_ForkliftBreakdownReport />} />}
        />
        <Route
          path={routes.reports.over_speeding_report}
          element={<SuspendedView children={<_OverSpeedingReport />} />}
        />
        <Route
          path={routes.reports.driver_performance_report}
          element={<SuspendedView children={<_DriverPerformanceReport />} />}
        />
        <Route
          path={routes.reports.forklift_maintenance_report}
          element={<SuspendedView children={<_ForkliftMaintenanceReport />} />}
        />
        <Route
          path={routes.reports.idling_report}
          element={<SuspendedView children={<_IdlingReport />} />}
        />
        <Route
          path={routes.reports.ignition_report}
          element={<SuspendedView children={<_IgnitionReport />} />}
        />
        <Route
          path={routes.reports.history_report}
          element={<SuspendedView children={<_HistoryReport />} />}
        />
        <Route
          path={routes.reports.driver_activity_report}
          element={<SuspendedView children={<_DriverActivityReport />} />}
        />
      </Route>

      {/* services */}
      {/* <Route
        path={routes.services.list}
        element={<_RequireAuth children={<_AppShell page={<Services />} />} />}
      >
        <Route
          path={routes.services.details}
          element={<SuspendedView children={<_ServiceDetails />} />}
        />
      </Route> */}

      {/* drivers */}
      <Route
        path={routes.drivers.list}
        element={<_RequireAuth children={<_AppShell page={<Drivers />} />} />}
      >
        <Route
          path={routes.drivers.details}
          element={<SuspendedView children={<_DriverDetails />} />}
        />
        <Route
          path={routes.drivers.create}
          element={<SuspendedView children={<_AddDriver />} />}
        />
        <Route
          path={routes.drivers.activity}
          element={<SuspendedView children={<_Activities />} />}
        />
        <Route
          path={routes.drivers.create_activity}
          element={<SuspendedView children={<_AddActivity />} />}
        />
        <Route
          path={routes.drivers.edit}
          element={<SuspendedView children={<_UpdateDriver />} />}
        />
      </Route>

      {/* notification */}
      <Route
        path={routes.notification.list}
        element={
          <SuspendedView
            children={
              <_RequireAuth children={<_AppShell page={<_Notification />} />} />
            }
          />
        }
      />

      {/* pio */}
      <Route
        path={routes.poi.list}
        element={<_RequireAuth children={<_AppShell page={<Pois />} />} />}
      >
        {/* <Route
          path={routes.settings.vehicle_icons}
          element={<SuspendedView children={<_VehicleIcons />} />}
        /> */}
      </Route>

      {/* settings */}
      <Route
        path={routes.settings.home}
        element={<_RequireAuth children={<_AppShell page={<Settings />} />} />}
      >
        <Route
          path={routes.settings.change_password}
          element={<SuspendedView children={<_ChangePassword />} />}
        />
        <Route
          path={routes.settings.vehicle_icons}
          element={<SuspendedView children={<_VehicleIcons />} />}
        />
        <Route
          path={routes.settings.checklist_management}
          element={<SuspendedView children={<_ChecklistManagement />} />}
        />
        <Route
          path={routes.settings.banner_management}
          element={<SuspendedView children={<_BannerManagement />} />}
        />
        <Route
          path={routes.settings.app_theme}
          element={<SuspendedView children={<_AppTheme />} />}
        />
        <Route
          path={routes.settings.user_management}
          element={<SuspendedView children={<_UserManagement />} />}
        />
      </Route>

      {/* help */}
      <Route
        path={routes.help.home}
        element={
          <_RequireAuth
            children={
              <_AppShell page={<SuspendedView children={<_Help />} />} />
            }
          />
        }
      />
      {/* home */}
      <Route
        path={routes.about.home}
        element={
          <_RequireAuth
            children={
              <_AppShell page={<SuspendedView children={<_About />} />} />
            }
          />
        }
      />
      {/* error */}
      <Route
        path="*"
        element={
          <_RequireAuth>
            <Error404 />
          </_RequireAuth>
        }
      />
    </Routes>
  );
};

const SuspendedView: React.FC<React.PropsWithChildren> = ({ children }) => {
  TopBarProgress.config({
    barThickness: 2,
    shadowBlur: 5,
  });

  return <Suspense fallback={<TopBarProgress />}>{children}</Suspense>;
};

export { MainApp };
