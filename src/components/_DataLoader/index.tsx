import { _SocketWrapper } from "@components";
import { useAuthContext } from "@contexts";
import { useAppDispatch } from "@store";
import { fetchDevices, fetchServiceStatus, fetchServices, fetchVehicles } from "@thunks";
import React from "react";

export const _DataLoader: React.FC<React.PropsWithChildren> = ({ children }) => {
  const {
    state: { token },
  } = useAuthContext();
  const dispatch = useAppDispatch();

  React.useEffect(() => {
    if (!token) {
      return;
    }
    dispatch(fetchVehicles(token));
    dispatch(fetchDevices(token));
    dispatch(fetchServices(token));
    dispatch(fetchServiceStatus(token));
  }, [dispatch, token]);

  return (
    <React.Fragment>
      <_SocketWrapper>{children}</_SocketWrapper>
    </React.Fragment>
  );
};
