import React, { useState, useEffect } from "react";
import {
  Container,
  Paper,
  Title,
  Text,
  Button,
  Stack,
  Table,
  Badge,
  Group,
  Center,
  Image,
  rem,
  Modal,
  ActionIcon,
  TextInput,
} from "@mantine/core";
import { getMyTasks, updateTaskStatusAuthenticated } from "@services";
import { notify } from "@utility";
import { useNavigate } from "react-router-dom";
import { routes } from "@routes";
import { IconRefresh } from "@tabler/icons-react";
import { useAuthContext } from "@contexts";
import type { ITask, IUpdateTaskStatusRequest } from "@services/tasks/types";

const PublicMyTasks: React.FC = () => {
  const navigate = useNavigate();
  const {
    state: { token },
  } = useAuthContext();
  const [isLoading, setIsLoading] = useState(false);
  const [tasks, setTasks] = useState<ITask[]>([]);
  const [searchEmail, setSearchEmail] = useState("");
  const [confirmModal, setConfirmModal] = useState<{
    opened: boolean;
    taskId: number | null;
    action: "pickup" | "dropoff" | null;
  }>({
    opened: false,
    taskId: null,
    action: null,
  });

  const fetchTasks = async () => {
    if (!token) {
      setTasks([]);
      return;
    }

    setIsLoading(true);
    try {
      const response = await getMyTasks(token);
      if (response.success && response.data) {
        setTasks(response.data.rows || []);
      } else {
        notify("Error", response.message || "Failed to fetch tasks.", "error");
        setTasks([]);
      }
    } catch (error: any) {
      console.error("Error fetching tasks:", error);
      notify(
        "Error",
        error?.message || "An error occurred. Please try again.",
        "error",
      );
      setTasks([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [token]);

  const handleUpdateStatus = async (
    taskId: number,
    action: "pickup" | "dropoff",
  ) => {
    setIsLoading(true);
    try {
      const updateData: IUpdateTaskStatusRequest = {
        task_id: taskId,
      };

      // Update the appropriate status based on action
      if (action === "pickup") {
        // Mark as ready for pickup - set pickup_status to "accepted" to indicate customer is ready
        updateData.pickup_status = "accepted";
      } else if (action === "dropoff") {
        // Mark as ready for dropoff - set dropoff_status to "accepted" to indicate customer is ready
        updateData.dropoff_status = "accepted";
      }

      if (!token) {
        notify("Error", "Please login again.", "error");
        return;
      }

      const response = await updateTaskStatusAuthenticated(token, updateData);
      if (response.success) {
        notify(
          "Success",
          response.message || "Task status updated successfully!",
          "success",
        );
        // Refresh tasks
        fetchTasks();
      } else {
        notify(
          "Error",
          response.message || "Failed to update task status.",
          "error",
        );
      }
    } catch (error: any) {
      console.error("Error updating task status:", error);
      notify(
        "Error",
        error?.message || "An error occurred. Please try again.",
        "error",
      );
    } finally {
      setIsLoading(false);
      setConfirmModal({ opened: false, taskId: null, action: null });
    }
  };

  const openConfirmModal = (taskId: number, action: "pickup" | "dropoff") => {
    setConfirmModal({ opened: true, taskId, action });
  };

  const formatDate = (dateString: string | null | undefined): string => {
    if (!dateString) return "N/A";
    try {
      return new Date(dateString).toLocaleString();
    } catch {
      return "N/A";
    }
  };

  const getStatusBadge = (status: string) => {
    const statusLower = status?.toLowerCase() || "";
    if (
      statusLower === "completed" ||
      statusLower === "pickup_completed" ||
      statusLower === "dropoff_completed"
    ) {
      return <Badge color="green">Completed</Badge>;
    }
    if (statusLower === "pending") {
      return <Badge color="yellow">Pending</Badge>;
    }
    if (statusLower === "accepted") {
      return <Badge color="blue">Accepted</Badge>;
    }
    if (statusLower === "rejected") {
      return <Badge color="red">Rejected</Badge>;
    }
    return <Badge color="gray">{status}</Badge>;
  };

  // Filter tasks by email if search is provided
  const filteredTasks =
    searchEmail.trim() ?
      tasks.filter((task) =>
        task.customer?.email?.toLowerCase().includes(searchEmail.toLowerCase()),
      )
    : tasks;

  const rows = filteredTasks.map((task) => (
    <tr key={task.id}>
      <td>{task.job_number || "N/A"}</td>
      <td>{task.rot_number || "N/A"}</td>
      <td>{task.customer?.company || "N/A"}</td>
      <td>{task.customer?.email || "N/A"}</td>
      <td>
        <Badge
          color={
            task.job_type === "pickup" ? "blue"
            : task.job_type === "dropoff" ?
              "orange"
            : "violet"
          }
        >
          {task.job_type}
        </Badge>
      </td>
      <td>{task.container_number || "N/A"}</td>
      <td>{formatDate(task.pickup_suggested_datetime)}</td>
      <td>{formatDate(task.dropoff_suggested_datetime)}</td>
      <td>{getStatusBadge(task.task_status)}</td>
      <td>
        {task.rejection_reason ?
          <Text size="sm" c="red" fw={500}>
            {task.rejection_reason}
          </Text>
        : <Text size="sm" c="dimmed">
            N/A
          </Text>
        }
      </td>
      <td>
        <Group spacing="xs">
          {/* Pending pickup should be informational only */}
          {task.pickup_status?.toLowerCase() === "pending" && (
            <Badge color="yellow" size="lg">
              Waiting for pickup Ready
            </Badge>
          )}
          {/* Show badge when pickup status is not pending (accepted, picked_up_and_onway, etc.) */}
          {task.pickup_status &&
            task.pickup_status.toLowerCase() !== "pending" && (
              <Badge color="green" size="lg">
                Ready for Pickup
              </Badge>
            )}
          {/* Ready for Dropoff - Show button when dropoff is pending and pickup is completed */}
          {task.dropoff_status?.toLowerCase() === "pending" &&
            (task.pickup_status?.toLowerCase() === "completed" ||
              task.pickup_status?.toLowerCase() === "picked_up_and_onway" ||
              task.pickup_status?.toLowerCase() === "dropped_off") && (
              <Button
                size="xs"
                color="orange"
                onClick={() => openConfirmModal(task.id, "dropoff")}
                disabled={isLoading}
              >
                Ready for Dropoff
              </Button>
            )}
          {/* Show badge when dropoff status is not pending */}
          {task.dropoff_status &&
            task.dropoff_status.toLowerCase() !== "pending" && (
              <Badge color="green" size="lg">
                Ready for Dropoff
              </Badge>
            )}
        </Group>
      </td>
    </tr>
  ));

  return (
    <Container size="xl" py={rem(40)}>
      <Paper shadow="md" p={rem(30)} radius="md">
        <Stack spacing="lg">
          <Center>
            <Image
              src={"https://faisalimtiaz.com/truckimages/greenlogo1.png"}
              height={120}
              width={200}
              fit="contain"
            />
          </Center>
          <Title order={2} align="center">
            My Tasks
          </Title>
          <Text size="sm" color="dimmed" align="center">
            View only tasks created by your account and manage your orders
          </Text>

          <Group align="flex-end" spacing="md" mt="md">
            <TextInput
              label="Filter by Email (Optional)"
              placeholder="Enter email to filter tasks"
              style={{ flex: 1 }}
              value={searchEmail}
              onChange={(e) => setSearchEmail(e.currentTarget.value)}
            />
            <ActionIcon
              size="lg"
              variant="light"
              onClick={fetchTasks}
              loading={isLoading}
              title="Refresh"
            >
              <IconRefresh size={18} />
            </ActionIcon>
          </Group>

          {filteredTasks.length > 0 && (
            <Paper shadow="sm" p="md" mt="md">
              <Title order={4} mb="md">
                My Tasks ({filteredTasks.length})
              </Title>
              <Table striped highlightOnHover>
                <thead>
                  <tr>
                    <th>Job Number</th>
                    <th>ROT Number</th>
                    <th>Company</th>
                    <th>Email</th>
                    <th>Job Type</th>
                    <th>Container</th>
                    <th>Pickup Date</th>
                    <th>Dropoff Date</th>
                    <th>Status</th>
                    <th>Remark</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.length > 0 ?
                    rows
                  : <tr>
                      <td colSpan={11}>
                        <Center py="md">
                          <Text color="dimmed">
                            {searchEmail.trim() ?
                              "No tasks found for this email"
                            : "No tasks found"}
                          </Text>
                        </Center>
                      </td>
                    </tr>
                  }
                </tbody>
              </Table>
            </Paper>
          )}

          {filteredTasks.length === 0 && !isLoading && (
            <Paper shadow="sm" p="md" mt="md">
              <Center py="md">
                <Text color="dimmed">
                  {searchEmail.trim() ?
                    "No tasks found for this email"
                  : "No tasks available"}
                </Text>
              </Center>
            </Paper>
          )}

          <Group position="center" mt="md">
            <Button
              variant="outline"
              onClick={() => navigate(routes.public.order)}
            >
              Create New Order
            </Button>
          </Group>
        </Stack>
      </Paper>

      <Modal
        opened={confirmModal.opened}
        onClose={() =>
          setConfirmModal({ opened: false, taskId: null, action: null })
        }
        title="Confirm Action"
      >
        <Stack>
          <Text>
            Are you sure you want to mark this task as{" "}
            <strong>
              {confirmModal.action === "pickup" ?
                "Ready for Pickup"
              : "Ready for Dropoff"}
            </strong>
            ?
          </Text>
          <Group position="right">
            <Button
              variant="outline"
              onClick={() =>
                setConfirmModal({ opened: false, taskId: null, action: null })
              }
            >
              Cancel
            </Button>
            <Button
              color={confirmModal.action === "pickup" ? "blue" : "orange"}
              onClick={() => {
                if (confirmModal.taskId && confirmModal.action) {
                  handleUpdateStatus(confirmModal.taskId, confirmModal.action);
                }
              }}
              loading={isLoading}
            >
              Confirm
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Container>
  );
};

export default PublicMyTasks;
