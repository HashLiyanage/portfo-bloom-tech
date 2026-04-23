import { routes } from "./routes";

export const CUSTOMER_USER_TYPE_ID = 5;

export const isCustomerUserType = (userTypeId?: number | null) =>
  Number(userTypeId) === CUSTOMER_USER_TYPE_ID;

export const getLandingRouteForUserType = (userTypeId?: number | null) => {
  if (isCustomerUserType(userTypeId)) {
    return routes.public.myTasks;
  }

  return routes.dashboard.home;
};
