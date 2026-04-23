import React from "react";
import {
  ActionIcon,
  Badge,
  Card,
  Center,
  Button,
  Divider,
  Group,
  Avatar,
  Loader,
  Modal,
  ScrollArea,
  Select,
  Stack,
  Textarea,
  Text,
  TextInput,
} from "@mantine/core";
import {
  IconCalendar,
  IconCheck,
  IconDownload,
  IconFileDescription,
  IconPhoto,
  IconX,
  IconSearch,
} from "@tabler/icons-react";
import { DateTime } from "luxon";
import { BASE_URL } from "@api";
import { approveRejectLeave, getAllLeaves } from "@services";
import { useAuthContext } from "@contexts";
import { notify } from "@utility";
import { colors } from "@theme";
import { useStyles } from "./styles";

interface OwnProps {
  onStatusUpdate?: () => void;
}

const _DriverLeaveList: React.FC<OwnProps> = ({ onStatusUpdate }) => {
  const { classes } = useStyles();
  const {
    state: { token, user },
  } = useAuthContext();
  const normalizedUserType = String(user?.user_type || "")
    .trim()
    .toLowerCase();
  const isSuperAdminUser =
    normalizedUserType === "superadmin" ||
    normalizedUserType === "super admin" ||
    Number(user?.user_type_id) === 6;
  const isAdminUser =
    normalizedUserType === "admin" || Number(user?.user_type_id) === 1;
  const canApproveRejectLeave = isSuperAdminUser || isAdminUser;
  const [leaves, setLeaves] = React.useState<IDriverLeave[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [fromDate, setFromDate] = React.useState("");
  const [toDate, setToDate] = React.useState("");
  const [selectedLeave, setSelectedLeave] = React.useState<IDriverLeave | null>(
    null,
  );
  const [actionType, setActionType] = React.useState<
    "approve" | "reject" | null
  >(null);
  const [rejectionRemark, setRejectionRemark] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const fetchLeaves = React.useCallback(async () => {
    if (!token) return;

    setIsLoading(true);
    try {
      const response = await getAllLeaves(token, { page: 1, limit: 100 });
      if (!response.success) {
        notify("Leaves", response.message || "Failed to fetch leaves", "error");
        return;
      }

      setLeaves(response.data.rows || []);
    } catch (error) {
      console.error("Error fetching leaves:", error);
      notify("Leaves", "An error occurred while fetching leaves", "error");
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  React.useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  React.useEffect(() => {
    onStatusUpdate?.();
  }, [leaves.length, onStatusUpdate]);

  const formatDate = (dateString: string) =>
    DateTime.fromISO(dateString).toFormat("MMM dd, yyyy");

  const resolveAttachmentUrl = (filePath: string) => {
    const trimmedPath = String(filePath || "").trim();

    if (!trimmedPath) return BASE_URL;
    if (/^https?:\/\//i.test(trimmedPath)) return trimmedPath;
    if (trimmedPath.startsWith("https//")) {
      return trimmedPath.replace(/^https\/\//i, "https://");
    }
    if (trimmedPath.startsWith("http//")) {
      return trimmedPath.replace(/^http\/\//i, "http://");
    }
    if (trimmedPath.startsWith("/")) return `${BASE_URL}${trimmedPath}`;

    return `${BASE_URL}/${trimmedPath}`;
  };

  const getAttachmentName = (filePath: string) => {
    const sanitizedPath = String(filePath || "").split("?")[0];
    const parts = sanitizedPath.split("/").filter(Boolean);
    return parts[parts.length - 1] || "attachment";
  };

  const isImageAttachment = (filePath: string) => {
    const fileName = getAttachmentName(filePath).toLowerCase();
    return /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(fileName);
  };

  const downloadAttachment = (
    filePath: string,
    leaveId: number,
    index: number,
  ) => {
    const url = resolveAttachmentUrl(filePath);
    const fileName =
      getAttachmentName(filePath) || `leave-${leaveId}-attachment-${index + 1}`;

    fetch(url)
      .then((response) => response.blob())
      .then((blob) => {
        const objectUrl = window.URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = objectUrl;
        anchor.download = fileName;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        window.URL.revokeObjectURL(objectUrl);
      })
      .catch(() => {
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = fileName;
        anchor.rel = "noreferrer";
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
      });
  };

  const isPendingLeave = (leave: IDriverLeave) =>
    String(leave.status).toLowerCase() === "pending";

  const handleOpenAction = (
    leave: IDriverLeave,
    nextAction: "approve" | "reject",
  ) => {
    if (!canApproveRejectLeave) {
      notify(
        "Leaves",
        "Only Super Admin and Admin can accept or reject leave requests.",
        "error",
      );
      return;
    }

    setSelectedLeave(leave);
    setActionType(nextAction);
    setRejectionRemark("");
  };

  const handleCloseAction = () => {
    setSelectedLeave(null);
    setActionType(null);
    setRejectionRemark("");
  };

  const handleConfirmAction = async () => {
    if (!token || !selectedLeave || !actionType) return;

    if (!canApproveRejectLeave) {
      notify(
        "Leaves",
        "Only Super Admin and Admin can accept or reject leave requests.",
        "error",
      );
      return;
    }

    if (actionType === "reject" && !rejectionRemark.trim()) {
      notify("Leaves", "Please enter a rejection remark", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await approveRejectLeave(token, {
        id: selectedLeave.id,
        action: actionType,
        ...(actionType === "reject" ?
          { rejection_reason: rejectionRemark.trim() }
        : {}),
      });

      if (response.success) {
        notify(
          "Leaves",
          response.message || `Leave request ${actionType}d successfully`,
          "success",
        );
        handleCloseAction();
        fetchLeaves();
      } else {
        notify(
          "Leaves",
          response.message || "Failed to update leave request",
          "error",
        );
      }
    } catch (error: any) {
      console.error("Error updating leave request:", error);
      notify(
        "Leaves",
        error?.response?.data?.message || error?.message || "An error occurred",
        "error",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const getLeaveTypeColor = (leaveType: string) => {
    const leaveColors: Record<string, string> = {
      sick: "red",
      annual: "blue",
      emergency: "orange",
      personal: "grape",
    };

    return leaveColors[String(leaveType).toLowerCase()] || "gray";
  };

  const getStatusLabel = (status: string) => {
    const normalized = String(status).toLowerCase();
    if (normalized === "pending") return "Pending";
    if (normalized === "approved" || normalized === "accepted")
      return "Approved";
    if (normalized === "rejected") return "Rejected";
    return status;
  };

  const getStatusColor = (status: string) => {
    const normalized = String(status).toLowerCase();
    if (normalized === "pending") return "orange";
    if (normalized === "approved" || normalized === "accepted") return "green";
    if (normalized === "rejected") return "red";
    return "gray";
  };

  const filteredLeaves = React.useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return leaves.filter((leave) => {
      const driverName = String(leave.user?.name || "").toLowerCase();
      const normalizedStatus = String(leave.status || "").toLowerCase();
      const leaveStart = DateTime.fromISO(leave.start_date).toISODate();
      const leaveEnd = DateTime.fromISO(leave.end_date).toISODate();

      const matchesName =
        normalizedQuery === "" || driverName.includes(normalizedQuery);
      const matchesStatus =
        statusFilter === "all" || normalizedStatus === statusFilter;

      const matchesFromDate =
        !fromDate || (leaveEnd ? leaveEnd >= fromDate : false);
      const matchesToDate =
        !toDate || (leaveStart ? leaveStart <= toDate : false);

      return matchesName && matchesStatus && matchesFromDate && matchesToDate;
    });
  }, [leaves, searchQuery, statusFilter, fromDate, toDate]);

  return (
    <Stack spacing="xs" h="100%">
      <Group position="apart" mb="xs">
        <Text fw={600} fz="lg" color={colors.titleText}>
          Leave Requests
        </Text>
        <Badge color="blue" variant="light">
          {filteredLeaves.length} / {leaves.length}
        </Badge>
      </Group>

      <Stack spacing="xs" mb="xs">
        <TextInput
          placeholder="Search by driver name"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.currentTarget.value)}
          icon={<IconSearch size={14} />}
        />

        <Group grow>
          <Select
            value={statusFilter}
            onChange={(value) => setStatusFilter(value || "all")}
            data={[
              { value: "all", label: "All Status" },
              { value: "pending", label: "Pending" },
              { value: "approved", label: "Approved" },
              { value: "accepted", label: "Accepted" },
              { value: "rejected", label: "Rejected" },
            ]}
          />
          <TextInput
            type="date"
            label="From"
            value={fromDate}
            onChange={(event) => setFromDate(event.currentTarget.value)}
          />
          <TextInput
            type="date"
            label="To"
            value={toDate}
            onChange={(event) => setToDate(event.currentTarget.value)}
          />
        </Group>
      </Stack>

      <ScrollArea h="calc(100vh - 200px)" type="scroll">
        {isLoading ?
          <Center py="xl">
            <Loader size="md" />
          </Center>
        : filteredLeaves.length === 0 ?
          <Center py="xl">
            <Stack align="center" spacing="xs">
              <Text color="dimmed" fz="sm">
                No leave applications found
              </Text>
              <Text color="dimmed" fz="xs">
                Try changing the search text or filters
              </Text>
            </Stack>
          </Center>
        : <Stack spacing="xs">
            {filteredLeaves.map((leave) => (
              <Card
                key={leave.id}
                shadow="sm"
                padding="md"
                radius="md"
                withBorder
                className={classes.leaveCard}
              >
                <Stack spacing="xs">
                  <Group position="apart" align="flex-start">
                    <Stack spacing={4}>
                      <Text fw={600} fz="sm" color={colors.titleText}>
                        {leave.user?.name || "Unknown Driver"}
                      </Text>
                      <Text fz="xs" color="dimmed">
                        {leave.user?.email || "No email available"}
                      </Text>
                      <Group spacing="xs" mt={4}>
                        <Badge
                          color={getLeaveTypeColor(leave.leave_type)}
                          variant="light"
                          size="sm"
                        >
                          {leave.leave_type}
                        </Badge>
                        <Badge
                          color={getStatusColor(String(leave.status))}
                          variant="light"
                          size="sm"
                        >
                          {getStatusLabel(String(leave.status))}
                        </Badge>
                      </Group>
                    </Stack>
                  </Group>

                  <Group spacing="xs" mt={4}>
                    <IconCalendar size={14} color={colors.titleText} />
                    <Text fz="xs" color="dimmed">
                      {formatDate(leave.start_date)} -{" "}
                      {formatDate(leave.end_date)}
                    </Text>
                  </Group>

                  <Text fz="sm" color={colors.titleText} lineClamp={2}>
                    {leave.reason}
                  </Text>

                  {Array.isArray(leave.supporting_documents) &&
                    leave.supporting_documents.length > 0 && (
                      <>
                        <Divider />
                        <Stack spacing="xs">
                          <Text fz="xs" fw={600} color={colors.titleText}>
                            Supporting Documents
                          </Text>
                          <Group spacing="xs">
                            {leave.supporting_documents.map(
                              (filePath, index) => {
                                const fileName = getAttachmentName(filePath);
                                const attachmentUrl =
                                  resolveAttachmentUrl(filePath);

                                if (isImageAttachment(filePath)) {
                                  return (
                                    <Stack
                                      key={`${leave.id}-${index}`}
                                      spacing={4}
                                      align="center"
                                    >
                                      <Avatar
                                        src={attachmentUrl}
                                        size={60}
                                        radius="md"
                                        onClick={() =>
                                          downloadAttachment(
                                            filePath,
                                            leave.id,
                                            index,
                                          )
                                        }
                                        title="Click to download"
                                        sx={{ cursor: "pointer" }}
                                      >
                                        <IconPhoto size={20} />
                                      </Avatar>
                                      <ActionIcon
                                        variant="light"
                                        color="blue"
                                        size="sm"
                                        radius="md"
                                        title="Download image"
                                        aria-label="Download image"
                                        onClick={() =>
                                          downloadAttachment(
                                            filePath,
                                            leave.id,
                                            index,
                                          )
                                        }
                                      >
                                        <IconDownload size={14} />
                                      </ActionIcon>
                                    </Stack>
                                  );
                                }

                                return (
                                  <Card
                                    key={`${leave.id}-${index}`}
                                    shadow="xs"
                                    withBorder
                                    padding="xs"
                                    radius="md"
                                    style={{ minWidth: 140 }}
                                  >
                                    <Stack spacing={6} align="center">
                                      <IconFileDescription
                                        size={28}
                                        color={colors.titleText}
                                      />
                                      <Text fz="xs" ta="center" lineClamp={2}>
                                        {fileName}
                                      </Text>
                                      <ActionIcon
                                        variant="light"
                                        color="blue"
                                        size="sm"
                                        radius="md"
                                        title="Download document"
                                        aria-label="Download document"
                                        onClick={() =>
                                          downloadAttachment(
                                            filePath,
                                            leave.id,
                                            index,
                                          )
                                        }
                                      >
                                        <IconDownload size={14} />
                                      </ActionIcon>
                                    </Stack>
                                  </Card>
                                );
                              },
                            )}
                          </Group>
                        </Stack>
                      </>
                    )}

                  {leave.admin_remark && (
                    <>
                      <Divider />
                      <Text fz="xs" color="dimmed">
                        Admin remark: {leave.admin_remark}
                      </Text>
                    </>
                  )}

                  {isPendingLeave(leave) && canApproveRejectLeave && (
                    <Group position="right" spacing="xs">
                      <Button
                        size="xs"
                        color="red"
                        variant="outline"
                        leftIcon={<IconX size={16} />}
                        onClick={() => handleOpenAction(leave, "reject")}
                      >
                        Reject
                      </Button>
                      <Button
                        size="xs"
                        color="green"
                        leftIcon={<IconCheck size={16} />}
                        onClick={() => handleOpenAction(leave, "approve")}
                      >
                        Accept
                      </Button>
                    </Group>
                  )}
                </Stack>
              </Card>
            ))}
          </Stack>
        }
      </ScrollArea>

      <Modal
        opened={Boolean(selectedLeave && actionType)}
        onClose={handleCloseAction}
        title={
          actionType === "approve" ?
            "Accept Leave Request"
          : "Reject Leave Request"
        }
        centered
        radius="md"
      >
        <Stack spacing="md">
          {selectedLeave && (
            <>
              <Text fz="sm" color="dimmed">
                {selectedLeave.user?.name || "Unknown Driver"}
              </Text>
              <Text fz="sm">
                {formatDate(selectedLeave.start_date)} -{" "}
                {formatDate(selectedLeave.end_date)}
              </Text>
              {actionType === "reject" && (
                <Textarea
                  label="Admin Remark"
                  placeholder="Enter rejection remark..."
                  value={rejectionRemark}
                  onChange={(event) =>
                    setRejectionRemark(event.currentTarget.value)
                  }
                  minRows={3}
                  maxRows={5}
                />
              )}
              {actionType === "approve" && (
                <Text fz="sm" color="dimmed">
                  Are you sure you want to accept this leave request?
                </Text>
              )}
            </>
          )}

          <Group position="right" spacing="xs">
            <Button
              variant="outline"
              onClick={handleCloseAction}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              color={actionType === "approve" ? "green" : "red"}
              onClick={handleConfirmAction}
              loading={isSubmitting}
            >
              {actionType === "approve" ? "Accept" : "Reject"}
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
};

export { _DriverLeaveList };
