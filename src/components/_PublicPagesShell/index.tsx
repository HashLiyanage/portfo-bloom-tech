import React from "react";
import {
  AppShell,
  Avatar,
  Button,
  Group,
  Header,
  Image,
  Text,
} from "@mantine/core";
import { IconLogout } from "@tabler/icons-react";
import { NavLink } from "react-router-dom";
import { routes } from "@routes";
import { Navigate } from "react-router-dom";
import { useAuthContext } from "@contexts";
import { getLandingRouteForUserType, isCustomerUserType } from "@routes";

interface OwnProps {
  page: React.ReactNode;
}

const linkBaseStyle: React.CSSProperties = {
  textDecoration: "none",
  padding: "8px 14px",
  borderRadius: 8,
  fontWeight: 600,
  color: "#1f2937",
  border: "1px solid transparent",
};

const _PublicPagesShell: React.FC<OwnProps> = ({ page }) => {
  const {
    state: { user },
    logout,
  } = useAuthContext();

  if (!isCustomerUserType(user?.user_type_id)) {
    return (
      <Navigate to={getLandingRouteForUserType(user?.user_type_id)} replace />
    );
  }

  return (
    <AppShell
      fixed
      padding="md"
      header={
        <Header height={70} px="md">
          <Group position="apart" h="100%" noWrap>
            <Group noWrap>
              <Image
                src={"https://faisalimtiaz.com/truckimages/logo1.png"}
                width={140}
                fit="contain"
              />
            </Group>

            <Group spacing="xs" noWrap>
              <NavLink
                to={routes.public.order}
                style={({ isActive }) => ({
                  ...linkBaseStyle,
                  backgroundColor: isActive ? "#e8f5e9" : "transparent",
                  borderColor: isActive ? "#2e7d32" : "transparent",
                  color: isActive ? "#1b5e20" : "#1f2937",
                })}
              >
                Create Orders
              </NavLink>
              <NavLink
                to={routes.public.myTasks}
                style={({ isActive }) => ({
                  ...linkBaseStyle,
                  backgroundColor: isActive ? "#e8f5e9" : "transparent",
                  borderColor: isActive ? "#2e7d32" : "transparent",
                  color: isActive ? "#1b5e20" : "#1f2937",
                })}
              >
                My Tasks
              </NavLink>
            </Group>

            <Group spacing="sm" noWrap>
              <Avatar src={"/profile.png"} alt={user?.name} radius="xl" />
              <div>
                <Text size="sm" fw={700} lh={1.2}>
                  {user?.name || "User"}
                </Text>
                <Text size="xs" c="dimmed" lh={1.2}>
                  {user?.email || "-"}
                </Text>
              </div>
              <Button
                variant="subtle"
                color="red"
                leftIcon={<IconLogout size={16} />}
                onClick={logout}
              >
                Logout
              </Button>
            </Group>
          </Group>
        </Header>
      }
      styles={{
        main: {
          backgroundColor: "#f3f5f7",
        },
      }}
    >
      {page}
    </AppShell>
  );
};

export { _PublicPagesShell };
