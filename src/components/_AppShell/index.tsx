import { AppShell } from "@mantine/core";
import { _Navbar, _Header } from "..";
import { useDisclosure } from "@mantine/hooks";
import { Navigate } from "react-router-dom";
import { useAuthContext } from "@contexts";
import { getLandingRouteForUserType, isCustomerUserType } from "@routes";
import { useStyles } from "./styles";
import { colors } from "../../theme";

interface OwnProps {
  page: React.ReactNode;
}
const _AppShell: React.FC<OwnProps> = ({ page }) => {
  const { classes } = useStyles();
  const {
    state: { user },
  } = useAuthContext();
  // console.log('classes is', classes);
  const [opened, { close: _close, toggle: toggleNavbar }] = useDisclosure(true);

  if (isCustomerUserType(user?.user_type_id)) {
    return (
      <Navigate to={getLandingRouteForUserType(user?.user_type_id)} replace />
    );
  }

  return (
    <AppShell
      fixed
      padding={"xs"}
      className={classes.main}
      navbarOffsetBreakpoint="sm"
      asideOffsetBreakpoint="sm"
      // navbar={<_Navbar opened={opened} close={close} />}
      header={<_Header toggleNavbar={toggleNavbar} opened={opened} />}
      styles={{
        main: {
          backgroundColor: colors.lightGray,
        },
      }}
    >
      {page}
    </AppShell>
  );
};

export { _AppShell };
