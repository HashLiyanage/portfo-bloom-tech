import React from "react";
import {
  Alert,
  Badge,
  Button,
  Card,
  Center,
  Group,
  PasswordInput,
  ScrollArea,
  Select,
  Stack,
  Table,
  Text,
  TextInput,
} from "@mantine/core";
import { useFormik } from "formik";
import * as yup from "yup";
import { Navigate } from "react-router-dom";
import { notify } from "@utility";
import { useAuthContext } from "@contexts";
import { routes } from "@routes";
import {
  createManagedUser,
  getManagedUsers,
  getUserTypes,
  type IManagedUser,
  type IUserTypeOption,
} from "@services";

const isSuperAdminRole = (name?: string) =>
  String(name || "")
    .trim()
    .toLowerCase() === "superadmin";

const validationSchema = yup.object().shape({
  name: yup.string().required("Name is required"),
  email: yup.string().email("Invalid email").required("Email is required"),
  password: yup
    .string()
    .min(6, "Password is too short")
    .required("Password is required"),
  user_type_id: yup.string().required("Role is required"),
});

const UserManagement: React.FC = () => {
  const {
    state: { token, isSuperAdmin },
  } = useAuthContext();
  const [isLoading, setIsLoading] = React.useState(false);
  const [userTypes, setUserTypes] = React.useState<IUserTypeOption[]>([]);
  const [users, setUsers] = React.useState<IManagedUser[]>([]);

  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      password: "",
      user_type_id: "",
    },
    validationSchema,
    onSubmit: async (values, helpers) => {
      if (!token) {
        notify("User Management", "Please login again.", "error");
        return;
      }

      const roleId = Number(values.user_type_id);
      if (!roleId || Number.isNaN(roleId)) {
        notify("User Management", "Please select a role.", "error");
        return;
      }

      setIsLoading(true);
      try {
        const response = await createManagedUser(token, {
          name: values.name.trim(),
          email: values.email.trim(),
          password: values.password,
          user_type_id: roleId,
        });

        notify(
          "User Management",
          response.message || "User created successfully",
          response.success ? "success" : "error",
        );

        if (response.success) {
          helpers.resetForm();
          await fetchUsers();
        }
      } catch (error: any) {
        console.error("Create managed user error:", error);
        notify(
          "User Management",
          error?.response?.data?.message ||
            error?.message ||
            "Failed to create user",
          "error",
        );
      } finally {
        setIsLoading(false);
      }
    },
  });

  const fetchUserTypes = React.useCallback(async () => {
    if (!token) return;

    try {
      const response = await getUserTypes(token);
      if (response.success && response.data?.rows) {
        const allowedTypes = response.data.rows.filter(
          (userType) => !isSuperAdminRole(userType.name),
        );
        setUserTypes(allowedTypes);
      }
    } catch (error) {
      console.error("Fetch user types error:", error);
    }
  }, [token]);

  const fetchUsers = React.useCallback(async () => {
    if (!token) return;

    try {
      const response = await getManagedUsers(token);
      if (response.success && response.data?.rows) {
        setUsers(response.data.rows);
      } else {
        setUsers([]);
      }
    } catch (error) {
      console.error("Fetch managed users error:", error);
      setUsers([]);
    }
  }, [token]);

  React.useEffect(() => {
    if (!isSuperAdmin) return;
    fetchUserTypes();
    fetchUsers();
  }, [fetchUserTypes, fetchUsers, isSuperAdmin]);

  if (!isSuperAdmin) {
    return <Navigate to={routes.settings.change_password} replace />;
  }

  const roleOptions = userTypes.map((userType) => ({
    value: String(userType.id),
    label: userType.name,
  }));

  const rows = users.map((user) => {
    const roleName = user.user_type?.name || user.UserType?.name || "N/A";
    return (
      <tr key={user.id}>
        <td>{user.name || "N/A"}</td>
        <td>{user.email || "N/A"}</td>
        <td>{roleName}</td>
        <td>
          <Badge color={user.is_active ? "green" : "red"}>
            {user.is_active ? "Active" : "Inactive"}
          </Badge>
        </td>
      </tr>
    );
  });

  return (
    <Card radius="md" shadow="md" p="lg" h="92vh">
      <Stack spacing="md" h="100%">
        <Stack spacing={4}>
          <Text fz={24} fw={700}>
            User Management
          </Text>
          <Text size="sm" c="dimmed">
            Create application users and assign their role. Superadmin is
            excluded from the role selector.
          </Text>
        </Stack>

        <Alert color="blue" variant="light">
          Only superadmin users can access this section.
        </Alert>

        <form onSubmit={formik.handleSubmit}>
          <Stack spacing="sm">
            <TextInput
              label="Name"
              name="name"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.name && formik.errors.name ?
                  formik.errors.name
                : null
              }
              placeholder="Enter full name"
              required
            />
            <TextInput
              label="Email"
              name="email"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.email && formik.errors.email ?
                  formik.errors.email
                : null
              }
              placeholder="user@example.com"
              required
            />
            <PasswordInput
              label="Password"
              name="password"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.password && formik.errors.password ?
                  formik.errors.password
                : null
              }
              placeholder="Create password"
              required
            />
            <Select
              label="Role"
              name="user_type_id"
              value={formik.values.user_type_id}
              onChange={(value) =>
                formik.setFieldValue("user_type_id", value || "")
              }
              onBlur={formik.handleBlur}
              error={
                formik.touched.user_type_id && formik.errors.user_type_id ?
                  String(formik.errors.user_type_id)
                : null
              }
              placeholder="Select a role"
              data={roleOptions}
              searchable
              nothingFound="No roles found"
              required
            />
            <Group position="apart" mt="xs">
              <Button variant="outline" onClick={() => formik.resetForm()}>
                Reset
              </Button>
              <Button type="submit" loading={isLoading}>
                Create User
              </Button>
            </Group>
          </Stack>
        </form>

        <ScrollArea h="100%" type="scroll">
          <Card withBorder radius="md" mt="sm">
            <Group position="apart" mb="sm">
              <Text fw={600}>Existing Users</Text>
              <Button
                size="xs"
                variant="light"
                onClick={fetchUsers}
                loading={isLoading}
              >
                Refresh
              </Button>
            </Group>
            {users.length > 0 ?
              <Table striped highlightOnHover withBorder verticalSpacing="sm">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>{rows}</tbody>
              </Table>
            : <Center py="xl">
                <Text c="dimmed">No users found.</Text>
              </Center>
            }
          </Card>
        </ScrollArea>
      </Stack>
    </Card>
  );
};

export default UserManagement;
