import React, { useEffect, useMemo, useState } from "react";
import {
  Badge,
  Table,
  TextInput,
  Select,
  UnstyledButton,
  Group,
  Text,
  Center,
  Loader,
  ActionIcon,
  Button,
  Checkbox,
  Menu,
  Stack,
} from "@mantine/core";
import {
  IconSelector,
  IconChevronUp,
  IconChevronDown,
  IconSearch,
  IconRefresh,
  IconColumns,
  IconBellFilled,
} from "@tabler/icons-react";
import { useNavigate } from "react-router-dom";
import { routes } from "@routes";
import type { ITask } from "../../../services/tasks/types";

export type TaskTableColumnKey =
  | "customer"
  | "pickup_datetime"
  | "dropoff_datetime"
  | "container_number"
  | "truck_number"
  | "driver"
  | "port_name"
  | "pickup_status"
  | "dropoff_status"
  | "task_status";

type TaskTableColumnConfig = {
  key: TaskTableColumnKey;
  label: string;
  sortField?: string;
};

const TASK_TABLE_COLUMNS: TaskTableColumnConfig[] = [
  { key: "customer", label: "Customer", sortField: "customer_id" },
  { key: "pickup_datetime", label: "Pickup Date/Time" },
  { key: "dropoff_datetime", label: "Dropoff Date/Time" },
  {
    key: "container_number",
    label: "Container #",
    sortField: "container_number",
  },
  { key: "truck_number", label: "Truck #", sortField: "assigned_truck_id" },
  { key: "driver", label: "Driver", sortField: "assigned_driver_id" },
  { key: "port_name", label: "Port Name" },
  { key: "pickup_status", label: "Pickup Status", sortField: "pickup_status" },
  {
    key: "dropoff_status",
    label: "Dropoff Status",
    sortField: "dropoff_status",
  },
  { key: "task_status", label: "Task Status", sortField: "task_status" },
];

export const DEFAULT_TASK_TABLE_COLUMNS: TaskTableColumnKey[] =
  TASK_TABLE_COLUMNS.map((column) => column.key);

interface TableRecordsProps {
  tasks: ITask[];
  isLoading: boolean;
  notificationMap?: Record<number, IOperationsNotification[]>;
  enableNotifications?: boolean;
  onNotificationClick?: (
    notification: IOperationsNotification,
    task: ITask,
  ) => void;
  setZoomTo?: React.Dispatch<
    React.SetStateAction<{
      lat: number | string;
      lng: number | string;
    } | null>
  >;
  onRefresh?: () => void;
  visibleColumns?: TaskTableColumnKey[];
  isLoadingVisibleColumns?: boolean;
  isSavingVisibleColumns?: boolean;
  onApplyVisibleColumns?: (
    columns: TaskTableColumnKey[],
  ) => Promise<void> | void;
  columnFilters?: Partial<Record<TaskTableColumnKey | "rot_number" | "job_number" | "job_type", string>>;
  onColumnFiltersChange?: (
    filters: Partial<
      Record<TaskTableColumnKey | "rot_number" | "job_number" | "job_type", string>
    >,
  ) => void;
}

const TableRecords: React.FC<TableRecordsProps> = ({
  tasks,
  isLoading,
  notificationMap,
  enableNotifications = false,
  onNotificationClick,
  onRefresh,
  visibleColumns,
  isLoadingVisibleColumns,
  isSavingVisibleColumns,
  onApplyVisibleColumns,
  columnFilters,
  onColumnFiltersChange,
}) => {
  const [search, setSearch] = useState("");
  const [taskTypeFilter, setTaskTypeFilter] = useState("all");
  const [taskStatusFilter, setTaskStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState<string | null>(null);
  const [reverseSort, setReverseSort] = useState(false);
  const [columnsMenuOpened, setColumnsMenuOpened] = useState(false);
  const [localVisibleColumns, setLocalVisibleColumns] = useState<
    TaskTableColumnKey[]
  >(visibleColumns || DEFAULT_TASK_TABLE_COLUMNS);
  const [draftVisibleColumns, setDraftVisibleColumns] = useState<
    TaskTableColumnKey[]
  >(visibleColumns || DEFAULT_TASK_TABLE_COLUMNS);
  const navigate = useNavigate();
  const [localColumnFilters, setLocalColumnFilters] = useState<
    Partial<
      Record<TaskTableColumnKey | "rot_number" | "job_number" | "job_type", string>
    >
  >(columnFilters || {});

  useEffect(() => {
    if (!visibleColumns) return;
    setLocalVisibleColumns(visibleColumns);
    setDraftVisibleColumns(visibleColumns);
  }, [visibleColumns]);

  useEffect(() => {
    if (!columnFilters) return;
    setLocalColumnFilters(columnFilters);
  }, [columnFilters]);

  const effectiveVisibleColumns = visibleColumns || localVisibleColumns;

  const updateColumnFilter = (
    key: TaskTableColumnKey | "rot_number" | "job_number" | "job_type",
    value: string,
  ) => {
    setLocalColumnFilters((prev) => {
      const next = { ...prev, [key]: value };
      if (onColumnFiltersChange) {
        onColumnFiltersChange(next);
      }
      return next;
    });
  };

  const getColumnTextForFilter = (
    task: ITask,
    column: TaskTableColumnKey | "rot_number" | "job_number" | "job_type",
  ) => {
    switch (column) {
      case "rot_number":
        return String(task.rot_number || "");
      case "job_number":
        return String(task.job_number || "");
      case "job_type":
        return String(task.job_type || (task as any).task_type || "");
      case "customer":
        return String(task.customer?.company || "");
      case "pickup_datetime":
        return String(task.pickup_suggested_datetime || "");
      case "dropoff_datetime":
        return String(task.dropoff_suggested_datetime || "");
      case "container_number":
        return String(task.container_number || "");
      case "truck_number":
        return String(task.assignedTruck?.reg_no || "");
      case "driver":
        return String(task.assignedDriver?.name || "");
      case "port_name":
        return String(
          (task.pickupCompanyPort?.name ||
            task.dropoffCompanyPort?.name ||
            (task as any).pickup_company_port_name ||
            (task as any).dropoff_company_port_name ||
            "") as string,
        );
      case "pickup_status":
        return String(task.pickup_status || "");
      case "dropoff_status":
        return String(task.dropoff_status || "");
      case "task_status":
        return String(task.task_status || "");
      default:
        return "";
    }
  };

  const taskTypeOptions = useMemo(() => {
    const uniqueTypes = new Set<string>();

    tasks.forEach((task) => {
      const rawType = String(task.job_type || (task as any).task_type || "")
        .trim()
        .toLowerCase();
      if (rawType) {
        uniqueTypes.add(rawType);
      }
    });

    const options = [{ value: "all", label: "All Task Types" }];
    Array.from(uniqueTypes)
      .sort((a, b) => a.localeCompare(b))
      .forEach((value) => {
        options.push({
          value,
          label: value
            .split("_")
            .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
            .join(" "),
        });
      });

    return options;
  }, [tasks]);

  const taskStatusOptions = useMemo(() => {
    const knownStatuses = [
      "pending",
      "accepted",
      "on_hold",
      "ready_to_pickup",
      "started",
      "in_progress",
      "in_transit",
      "pickup_completed",
      "dropoff_completed",
      "completed",
      "rejected",
      "cancelled",
      "available",
    ];

    const uniqueStatuses = new Set<string>(knownStatuses);

    tasks.forEach((task) => {
      const status = String(task.task_status || "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "_");
      if (status) {
        uniqueStatuses.add(status);
      }
    });

    const options = [{ value: "all", label: "All Task Statuses" }];
    Array.from(uniqueStatuses)
      .sort((a, b) => a.localeCompare(b))
      .forEach((value) => {
        options.push({
          value,
          label: value
            .split("_")
            .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
            .join(" "),
        });
      });

    return options;
  }, [tasks]);

  const compareValues = (
    aValue: string | number | null | undefined,
    bValue: string | number | null | undefined,
  ) => {
    const aText = aValue?.toString().toLowerCase() || "";
    const bText = bValue?.toString().toLowerCase() || "";
    return aText.localeCompare(bText, undefined, {
      numeric: true,
      sensitivity: "base",
    });
  };

  const handleSort = (field: string) => {
    const reversed = field === sortBy ? !reverseSort : false;
    setReverseSort(reversed);
    setSortBy(field);
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const searchMatch = Object.values({
        rot_number: task.rot_number,
        job_number: task.job_number,
        customer: task.customer?.company || "",
        container_number: task.container_number,
      })
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const normalizedTaskType = String(
        task.job_type || (task as any).task_type || "",
      )
        .trim()
        .toLowerCase();
      const taskTypeMatch =
        taskTypeFilter === "all" || normalizedTaskType === taskTypeFilter;
      const normalizedTaskStatus = String(task.task_status || "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "_");
      const taskStatusMatch =
        taskStatusFilter === "all" || normalizedTaskStatus === taskStatusFilter;

      const activeColumnFilters = Object.entries(localColumnFilters).filter(
        ([, value]) => String(value || "").trim() !== "",
      ) as Array<
        [
          TaskTableColumnKey | "rot_number" | "job_number" | "job_type",
          string,
        ]
      >;

      const columnFiltersMatch = activeColumnFilters.every(([key, value]) => {
        const haystack = getColumnTextForFilter(task, key).toLowerCase();
        const needle = String(value || "").trim().toLowerCase();
        if (!needle) return true;
        return haystack.includes(needle);
      });

      return searchMatch && taskTypeMatch && taskStatusMatch && columnFiltersMatch;
    });
  }, [tasks, search, taskTypeFilter, taskStatusFilter, localColumnFilters]);

  const sortedTasks = useMemo(() => {
    const sorted = [...filteredTasks].sort((a, b) => {
      const rotComparison = compareValues(a.rot_number, b.rot_number);
      if (rotComparison !== 0) {
        return reverseSort && sortBy === "rot_number" ?
            -rotComparison
          : rotComparison;
      }

      if (sortBy && sortBy !== "rot_number") {
        const aValue = a[sortBy as keyof ITask];
        const bValue = b[sortBy as keyof ITask];
        const valueComparison = compareValues(
          aValue as string | number | null | undefined,
          bValue as string | number | null | undefined,
        );
        if (valueComparison !== 0) {
          return reverseSort ? -valueComparison : valueComparison;
        }
      }

      return compareValues(a.job_number, b.job_number);
    });

    return sorted;
  }, [filteredTasks, reverseSort, sortBy]);

  const groupedTasks = useMemo(() => {
    const groups = new Map<string, { count: number; startIndex: number }>();

    sortedTasks.forEach((task, index) => {
      const rotNumber = task.rot_number || "N/A";
      const group = groups.get(rotNumber);
      if (group) {
        group.count += 1;
      } else {
        groups.set(rotNumber, { count: 1, startIndex: index });
      }
    });

    return sortedTasks.map((task, index) => {
      const rotNumber = task.rot_number || "N/A";
      const group = groups.get(rotNumber);
      const isFirstInGroup = group?.startIndex === index;
      return {
        task,
        isFirstInGroup,
        rowSpan: isFirstInGroup ? group?.count || 1 : 0,
      };
    });
  }, [sortedTasks]);

  const getSortIcon = (field: string) => {
    if (sortBy !== field) return <IconSelector size={14} />;
    return reverseSort ?
        <IconChevronUp size={14} />
      : <IconChevronDown size={14} />;
  };

  const renderPickupStatus = (task: ITask) => {
    const status = (task.pickup_status || "").toLowerCase();
    if (status === "pending") return <Text>Pending</Text>;
    if (status === "accepted")
      return <Badge color="orange">ALLOWED TO PICKUP</Badge>;
    if (status === "picked_up_and_onway")
      return <Badge color="green">Picked Up</Badge>;
    if (status === "dropped_off")
      return <Badge color="blue">Dropped Off</Badge>;
    if (status === "completed") return <Badge color="green">Completed</Badge>;
    return <Text>{task.pickup_status || "N/A"}</Text>;
  };

  const renderDropoffStatus = (task: ITask) => {
    const status = (task.dropoff_status || "").toLowerCase();
    if (status === "pending") return <Text>Pending</Text>;
    if (status === "accepted")
      return <Badge color="orange">ALLOWED TO DROPOFF</Badge>;
    if (status === "dropped_off")
      return <Badge color="blue">Dropped Off</Badge>;
    if (status === "picked_up_and_onway")
      return <Badge color="green">Picked Up</Badge>;
    if (status === "completed") return <Badge color="green">Completed</Badge>;
    return <Text>{task.dropoff_status || "N/A"}</Text>;
  };

  const renderTaskStatus = (task: ITask) => {
    const status = (task.task_status || "").toLowerCase();
    if (status === "pending") return <Text>Pending</Text>;
    if (status === "accepted") return <Badge color="green">ACCEPTED</Badge>;
    if (status === "completed") return <Badge color="green">Completed</Badge>;
    if (status === "in_progress" || status === "in progress") {
      return <Badge color="blue">In Progress</Badge>;
    }
    if (status === "rejected") return <Badge color="red">Rejected</Badge>;
    return <Text>{task.task_status || "N/A"}</Text>;
  };

  const renderColumnCell = (task: ITask, column: TaskTableColumnKey) => {
    switch (column) {
      case "customer":
        return task.customer?.company || "N/A";
      case "pickup_datetime":
        return task.pickup_suggested_datetime ?
            new Date(task.pickup_suggested_datetime).toLocaleString()
          : "N/A";
      case "dropoff_datetime":
        return task.dropoff_suggested_datetime ?
            new Date(task.dropoff_suggested_datetime).toLocaleString()
          : "N/A";
      case "container_number":
        return task.container_number || "N/A";
      case "truck_number":
        return task.assignedTruck?.reg_no || "N/A";
      case "driver":
        return task.assignedDriver?.name || "N/A";
      case "port_name":
        return (
          task.pickupCompanyPort?.name || task.dropoffCompanyPort?.name || "N/A"
        );
      case "pickup_status":
        return renderPickupStatus(task);
      case "dropoff_status":
        return renderDropoffStatus(task);
      case "task_status":
        return renderTaskStatus(task);
      default:
        return "N/A";
    }
  };

  const toggleDraftColumn = (column: TaskTableColumnKey, checked: boolean) => {
    setDraftVisibleColumns((prev) => {
      if (checked) {
        if (prev.includes(column)) return prev;
        return [...prev, column];
      }
      return prev.filter((item) => item !== column);
    });
  };

  const handleApplyColumns = async () => {
    if (onApplyVisibleColumns) {
      await onApplyVisibleColumns(draftVisibleColumns);
    } else {
      setLocalVisibleColumns(draftVisibleColumns);
    }
    setColumnsMenuOpened(false);
  };

  const fixedColumnCount = enableNotifications ? 4 : 3; // Bell, ROT #, Job #, Task Type
  const totalTableColumnCount =
    fixedColumnCount + effectiveVisibleColumns.length;
  const tableLoading = isLoading || isLoadingVisibleColumns;

  const rows =
    tableLoading ?
      <tr>
        <td colSpan={totalTableColumnCount}>
          <Center py="md">
            <Loader size="sm" />
          </Center>
        </td>
      </tr>
    : groupedTasks.length > 0 ?
      groupedTasks.map(({ task, isFirstInGroup, rowSpan }) => {
        const taskNotifications = notificationMap?.[Number(task.id)] || [];
        const latestNotification = taskNotifications[0] || null;
        const hasUnreadNotification = taskNotifications.some(
          (notification) => !notification.is_read,
        );

        return (
          <tr
            key={task.id}
            onClick={() => {
              navigate(routes.dashboard.jobDetailNav(task.id));
            }}
            style={{
              cursor: "pointer",
              backgroundColor:
                enableNotifications && hasUnreadNotification ?
                  "rgba(255, 0, 0, 0.12)"
                : undefined,
            }}
          >
            {enableNotifications && (
              <td>
                <ActionIcon
                  variant={hasUnreadNotification ? "filled" : "light"}
                  color={hasUnreadNotification ? "red" : "gray"}
                  aria-label="Task notification"
                  title={
                    hasUnreadNotification ? "Unread notification"
                    : latestNotification ?
                      "View notification"
                    : "No notification"
                  }
                  disabled={!latestNotification}
                  onClick={(event) => {
                    event.stopPropagation();
                    if (latestNotification && onNotificationClick) {
                      onNotificationClick(latestNotification, task);
                    }
                  }}
                >
                  <IconBellFilled size={16} />
                </ActionIcon>
              </td>
            )}
            {isFirstInGroup && (
              <td rowSpan={rowSpan}>{task.rot_number || "N/A"}</td>
            )}
            <td>{task.job_number || "N/A"}</td>
            <td>
              {(() => {
                const rawType = String(
                  task.job_type || (task as any).task_type || "",
                )
                  .trim()
                  .toLowerCase();
                if (!rawType) return "N/A";
                return rawType
                  .split("_")
                  .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
                  .join(" ");
              })()}
            </td>
            {effectiveVisibleColumns.map((columnKey) => (
              <td key={`${task.id}-${columnKey}`}>
                {renderColumnCell(task, columnKey)}
              </td>
            ))}
          </tr>
        );
      })
    : <tr>
        <td colSpan={totalTableColumnCount}>
          <Center py="md">
            <Text c="dimmed">No matching records found</Text>
          </Center>
        </td>
      </tr>;

  return (
    <div style={{ marginTop: 0 }}>
      <Group
        spacing="xs"
        mb="md"
        align="flex-end"
        noWrap
        style={{
          padding: "10px 12px",
          background: "#fafbfc",
          border: "1px solid #eceef1",
          borderRadius: 10,
        }}
      >
        <TextInput
          placeholder="Search ROT, job number, customer, container..."
          icon={<IconSearch size={16} />}
          style={{ flex: "0 0 33%", minWidth: 240, maxWidth: 360 }}
          value={search}
          onChange={(e) => setSearch(e.currentTarget.value)}
        />
        <Select
          value={taskTypeFilter}
          onChange={(value) => setTaskTypeFilter(value || "all")}
          data={taskTypeOptions}
          style={{ minWidth: 220 }}
        />
        <Select
          value={taskStatusFilter}
          onChange={(value) => setTaskStatusFilter(value || "all")}
          data={taskStatusOptions}
          style={{ minWidth: 220 }}
        />
        <Menu
          shadow="md"
          width={280}
          opened={columnsMenuOpened}
          onChange={setColumnsMenuOpened}
          closeOnItemClick={false}
          position="bottom-end"
        >
          <Menu.Target>
            <Button variant="light" leftIcon={<IconColumns size={16} />}>
              Columns
            </Button>
          </Menu.Target>
          <Menu.Dropdown>
            <Stack spacing="xs" p="xs">
              <Text size="xs" c="dimmed">
                ROT #, Job # and Task Type are always visible.
              </Text>
              {TASK_TABLE_COLUMNS.map((column) => (
                <Checkbox
                  key={column.key}
                  label={column.label}
                  checked={draftVisibleColumns.includes(column.key)}
                  onChange={(event) =>
                    toggleDraftColumn(column.key, event.currentTarget.checked)
                  }
                />
              ))}
              <Group position="apart" mt="xs">
                <Button
                  variant="subtle"
                  size="xs"
                  onClick={() =>
                    setDraftVisibleColumns(DEFAULT_TASK_TABLE_COLUMNS)
                  }
                >
                  Reset
                </Button>
                <Button
                  size="xs"
                  onClick={handleApplyColumns}
                  loading={Boolean(isSavingVisibleColumns)}
                >
                  Apply
                </Button>
              </Group>
            </Stack>
          </Menu.Dropdown>
        </Menu>
        {onRefresh && (
          <ActionIcon
            size="lg"
            variant="light"
            onClick={onRefresh}
            loading={isLoading}
            title="Refresh Tasks"
          >
            <IconRefresh size={18} />
          </ActionIcon>
        )}
      </Group>

      <Table
        striped
        highlightOnHover
        withColumnBorders
        withBorder
        verticalSpacing="sm"
        horizontalSpacing="md"
        fontSize="sm"
        style={{
          borderRadius: 10,
          overflow: "hidden",
          borderColor: "#eceef1",
        }}
      >
        <thead
          style={{
            background: "linear-gradient(180deg,#f7f9fb 0%,#eef2f5 100%)",
            color: "#0f1d2a",
            position: "sticky",
            top: 0,
            zIndex: 1,
            textTransform: "uppercase",
            fontSize: 11,
            letterSpacing: 0.4,
          }}
        >
          <tr>
            {enableNotifications && <th>Alert</th>}
            <th>
              <Stack spacing={6}>
                <UnstyledButton onClick={() => handleSort("rot_number")}>
                  <Group position="apart">
                    <Text fw={500}>ROT #</Text>
                    {getSortIcon("rot_number")}
                  </Group>
                </UnstyledButton>
                <TextInput
                  size="xs"
                  placeholder="Search..."
                  value={localColumnFilters.rot_number || ""}
                  onChange={(e) =>
                    updateColumnFilter("rot_number", e.currentTarget.value)
                  }
                />
              </Stack>
            </th>
            <th>
              <Stack spacing={6}>
                <UnstyledButton onClick={() => handleSort("job_number")}>
                  <Group position="apart">
                    <Text fw={500}>Job #</Text>
                    {getSortIcon("job_number")}
                  </Group>
                </UnstyledButton>
                <TextInput
                  size="xs"
                  placeholder="Search..."
                  value={localColumnFilters.job_number || ""}
                  onChange={(e) =>
                    updateColumnFilter("job_number", e.currentTarget.value)
                  }
                />
              </Stack>
            </th>
            <th>
              <Stack spacing={6}>
                <UnstyledButton onClick={() => handleSort("job_type")}>
                  <Group position="apart">
                    <Text fw={500}>Task Type</Text>
                    {getSortIcon("job_type")}
                  </Group>
                </UnstyledButton>
                <TextInput
                  size="xs"
                  placeholder="Search..."
                  value={localColumnFilters.job_type || ""}
                  onChange={(e) =>
                    updateColumnFilter("job_type", e.currentTarget.value)
                  }
                />
              </Stack>
            </th>
            {effectiveVisibleColumns.map((columnKey) => {
              const config = TASK_TABLE_COLUMNS.find(
                (column) => column.key === columnKey,
              );
              if (!config) return null;

              return (
                <th key={`header-${config.key}`}>
                  <Stack spacing={6}>
                    {config.sortField ?
                      <UnstyledButton
                        onClick={() => handleSort(config.sortField!)}
                      >
                        <Group position="apart">
                          <Text fw={500}>{config.label}</Text>
                          {getSortIcon(config.sortField!)}
                        </Group>
                      </UnstyledButton>
                    : <Text fw={500}>{config.label}</Text>}
                    <TextInput
                      size="xs"
                      placeholder="Search..."
                      value={(localColumnFilters[columnKey] as string) || ""}
                      onChange={(e) =>
                        updateColumnFilter(columnKey, e.currentTarget.value)
                      }
                    />
                  </Stack>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>{rows}</tbody>
      </Table>
    </div>
  );
};

export default TableRecords;
