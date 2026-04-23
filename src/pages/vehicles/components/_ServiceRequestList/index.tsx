import React from "react";
import {
  Card,
  Text,
  Badge,
  Button,
  Group,
  Stack,
  ScrollArea,
  Center,
  Loader,
  Modal,
  Select,
  Textarea,
  TextInput,
  ActionIcon,
  Avatar,
  Divider,
} from "@mantine/core";
import {
  IconCheck,
  IconX,
  IconPhoto,
  IconSearch,
  IconDownload,
} from "@tabler/icons-react";
import { DateTime } from "luxon";
import { BASE_URL } from "@api";
import {
  getPendingServices,
  getServiceStatus,
  updateServiceStatus,
} from "@services";
import { useAuthContext } from "@contexts";
import { notify } from "@utility";
import { colors } from "@theme";
import { useStyles } from "./styles";

interface OwnProps {}

const ACTION_STATUS_OPTIONS = [
  { value: "accepted", label: "Accepted" },
  { value: "pending_repair", label: "Pending Repair" },
  { value: "in_workshop", label: "In Workshop" },
  { value: "completed", label: "Completed" },
  { value: "rejected", label: "Rejected" },
] as const;

const _ServiceRequestList: React.FC<OwnProps> = () => {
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
  const isMaintenanceUser =
    normalizedUserType === "maintenance" || Number(user?.user_type_id) === 7;
  const canApproveRejectService = isSuperAdminUser || isMaintenanceUser;

  const [services, setServices] = React.useState<IService[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [selectedService, setSelectedService] = React.useState<IService | null>(
    null,
  );
  const [actionModalOpened, setActionModalOpened] = React.useState(false);
  const [selectedActionStatus, setSelectedActionStatus] = React.useState<
    string | null
  >(null);
  const [rejectionReason, setRejectionReason] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [serviceStatuses, setServiceStatuses] = React.useState<
    IServiceStatus[]
  >([]);
  const [searchTruckQuery, setSearchTruckQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [fromDate, setFromDate] = React.useState("");
  const [toDate, setToDate] = React.useState("");

  const fetchPendingServices = React.useCallback(async () => {
    if (!token) return;
    setIsLoading(true);
    try {
      const response = await getPendingServices(token);
      if (response.success) {
        setServices(response.data.rows || []);
      } else {
        notify(
          "Services",
          response.message || "Failed to fetch services",
          "error",
        );
      }
    } catch (error) {
      console.error("Error fetching pending services:", error);
      notify("Services", "An error occurred while fetching services", "error");
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  const fetchServiceStatuses = React.useCallback(async () => {
    if (!token) return;
    try {
      const response = await getServiceStatus(token);
      if (response.success) {
        setServiceStatuses(response.data);
      }
    } catch (error) {
      console.error("Error fetching service statuses:", error);
    }
  }, [token]);

  React.useEffect(() => {
    fetchPendingServices();
    fetchServiceStatuses();
  }, [fetchPendingServices, fetchServiceStatuses]);

  const handleApproveClick = (service: IService) => {
    if (!canApproveRejectService) {
      notify(
        "Service Request",
        "Only Super Admin and Maintenance can accept or reject service requests.",
        "error",
      );
      return;
    }

    setSelectedService(service);
    setSelectedActionStatus("accepted");
    setActionModalOpened(true);
  };

  const handleRejectClick = (service: IService) => {
    if (!canApproveRejectService) {
      notify(
        "Service Request",
        "Only Super Admin and Maintenance can accept or reject service requests.",
        "error",
      );
      return;
    }

    setSelectedService(service);
    setSelectedActionStatus("rejected");
    setRejectionReason("");
    setActionModalOpened(true);
  };

  const resolveTargetStatusId = React.useCallback(
    async (targetStatus: string) => {
      let availableStatuses = serviceStatuses;
      if (availableStatuses.length === 0 && token) {
        const statusResponse = await getServiceStatus(token);
        if (statusResponse.success) {
          availableStatuses = statusResponse.data;
          setServiceStatuses(statusResponse.data);
        }
      }

      const normalize = (value: string) =>
        String(value || "")
          .trim()
          .toLowerCase()
          .replace(/[\s-]+/g, "_");

      const targetNormalized = normalize(targetStatus);
      const aliases: Record<string, string[]> = {
        accepted: ["accepted", "approved", "in_progress", "in_process"],
        pending_repair: ["pending_repair", "pending_repairs"],
        in_workshop: ["in_workshop", "workshop", "in_the_workshop"],
        completed: ["completed"],
        rejected: ["rejected", "cancelled", "canceled"],
      };

      const targetAliases = aliases[targetNormalized] || [targetNormalized];

      const matchedStatus = availableStatuses.find((status) =>
        targetAliases.includes(normalize(status.status_name)),
      );
      return matchedStatus?.id || null;
    },
    [serviceStatuses, token],
  );

  const handleConfirmAction = async () => {
    if (!selectedService || !selectedActionStatus || !token) return;

    setIsSubmitting(true);
    try {
      const targetStatusId = await resolveTargetStatusId(selectedActionStatus);

      if (!targetStatusId) {
        const selectedStatusLabel =
          ACTION_STATUS_OPTIONS.find(
            (status) => status.value === selectedActionStatus,
          )?.label || selectedActionStatus;
        notify(
          "Service Request",
          `No matching status found for ${selectedStatusLabel}. Please contact admin to create it first.`,
          "error",
        );
        return;
      }

      const response = await updateServiceStatus(token, {
        id: selectedService.id,
        status_id: targetStatusId,
        ...(selectedActionStatus === "rejected" && rejectionReason.trim() ?
          { remark: rejectionReason.trim() }
        : {}),
      });

      if (response.success) {
        notify(
          "Service Request",
          response.message || "Service request status updated successfully",
          "success",
        );
        setActionModalOpened(false);
        setSelectedService(null);
        setSelectedActionStatus(null);
        setRejectionReason("");

        setServices((prevServices) =>
          prevServices.filter((service) => service.id !== selectedService.id),
        );

        setTimeout(() => {
          fetchPendingServices();
        }, 500);
      } else {
        notify(
          "Service Request",
          response.message || "Failed to process request",
          "error",
        );
      }
    } catch (error: any) {
      console.error("Error processing service request:", error);
      const errorMessage =
        error?.response?.data?.message || error?.message || "An error occurred";
      notify("Service Request", errorMessage, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseModal = () => {
    setActionModalOpened(false);
    setSelectedService(null);
    setSelectedActionStatus(null);
    setRejectionReason("");
  };

  const handleDownloadImage = (
    picture: string,
    serviceId: number,
    index: number,
  ) => {
    const resolvedPictureUrl = resolvePictureUrl(picture);
    const anchor = document.createElement("a");
    anchor.href = resolvedPictureUrl;
    anchor.download = `service-${serviceId}-image-${index + 1}`;
    anchor.rel = "noreferrer";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  const resolvePictureUrl = (picture: string) => {
    const trimmedPicture = String(picture || "").trim();

    if (!trimmedPicture) {
      return BASE_URL;
    }

    if (/^https?:\/\//i.test(trimmedPicture)) {
      return trimmedPicture;
    }

    if (/^https?:\/\//i.test(trimmedPicture.replace(/^https?\/\//i, ""))) {
      return trimmedPicture.replace(/^https?\/\//i, "https://");
    }

    if (trimmedPicture.startsWith("https//")) {
      return trimmedPicture.replace(/^https\/\//i, "https://");
    }

    if (trimmedPicture.startsWith("http//")) {
      return trimmedPicture.replace(/^http\/\//i, "http://");
    }

    if (trimmedPicture.startsWith("/")) {
      return `${BASE_URL}${trimmedPicture}`;
    }

    return `${BASE_URL}/${trimmedPicture}`;
  };

  const normalizedStatus = (value?: string | null) =>
    String(value || "")
      .trim()
      .toLowerCase()
      .replace(/[\s-]+/g, "_");

  const isPendingStatus = (service: IService) =>
    service.status_id === 1 || normalizedStatus(service.status) === "pending";

  const statusFilterOptions = React.useMemo(() => {
    return ACTION_STATUS_OPTIONS.map((status) => ({
      value: status.value,
      label: status.label,
    }));
  }, []);

  const filteredServices = React.useMemo(() => {
    const truckQuery = searchTruckQuery.trim().toLowerCase();

    return services.filter((service) => {
      const truckNumber = String(service.vehicle_reg_no || "").toLowerCase();
      const serviceStatus = normalizedStatus(service.status);
      const serviceDate = DateTime.fromISO(
        service.service_date || "",
      ).toISODate();

      const matchesTruck = !truckQuery || truckNumber.includes(truckQuery);
      const matchesStatus =
        statusFilter === "all" || serviceStatus === statusFilter;
      const matchesFromDate =
        !fromDate || (serviceDate ? serviceDate >= fromDate : false);
      const matchesToDate =
        !toDate || (serviceDate ? serviceDate <= toDate : false);

      return matchesTruck && matchesStatus && matchesFromDate && matchesToDate;
    });
  }, [services, searchTruckQuery, statusFilter, fromDate, toDate]);

  const pendingCount = filteredServices.filter((service) =>
    isPendingStatus(service),
  ).length;

  return (
    <Stack spacing="xs" h="100%">
      <Group position="apart" mb="xs">
        <Text fw={600} fz="lg" color={colors.titleText}>
          Service Requests
        </Text>
        <Badge color="orange" variant="light">
          {pendingCount} Pending
        </Badge>
      </Group>

      <Stack spacing="xs" mb="xs">
        <TextInput
          placeholder="Search by truck number"
          value={searchTruckQuery}
          onChange={(event) => setSearchTruckQuery(event.currentTarget.value)}
          icon={<IconSearch size={14} />}
        />

        <Group grow>
          <Select
            value={statusFilter}
            onChange={(value) => setStatusFilter(value || "all")}
            data={statusFilterOptions}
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
        : filteredServices.length === 0 ?
          <Center py="xl">
            <Stack align="center" spacing="xs">
              <Text color="dimmed" fz="sm">
                No service requests found
              </Text>
              <Text color="dimmed" fz="xs">
                Try changing search text or filters
              </Text>
            </Stack>
          </Center>
        : <Stack spacing="xs">
            {filteredServices.map((service) => {
              const pendingService = isPendingStatus(service);
              return (
                <Card
                  key={service.id}
                  shadow="sm"
                  padding="md"
                  radius="md"
                  withBorder
                  className={classes.serviceCard}
                >
                  <Stack spacing="xs">
                    <Group position="apart" align="flex-start">
                      <Stack spacing={4}>
                        <Text fw={600} fz="sm" color={colors.titleText}>
                          Service #{service.id}
                        </Text>
                        <Text fz="xs" color="dimmed">
                          {service.vehicle_reg_no &&
                            `Vehicle: ${service.vehicle_reg_no}`}
                        </Text>
                        <Text fz="xs" color="dimmed">
                          {service.type_name && `Type: ${service.type_name}`}
                        </Text>
                        {service.service_date && (
                          <Text fz="xs" color="dimmed">
                            {DateTime.fromISO(service.service_date)
                              .toLocal()
                              .toFormat("MMM dd, yyyy HH:mm")}
                          </Text>
                        )}
                      </Stack>
                      <Badge
                        color={pendingService ? "orange" : "blue"}
                        variant="light"
                        size="sm"
                      >
                        {service.status || (pendingService ? "Pending" : "N/A")}
                      </Badge>
                    </Group>

                    {service.description && (
                      <Text fz="sm" color={colors.titleText} lineClamp={2}>
                        {service.description}
                      </Text>
                    )}

                    {service.pictures && service.pictures.length > 0 && (
                      <Group spacing="xs">
                        {service.pictures.slice(0, 3).map((picture, idx) => (
                          <Stack key={idx} spacing={4} align="center">
                            <Avatar
                              src={resolvePictureUrl(picture)}
                              size={60}
                              radius="md"
                              onClick={() =>
                                handleDownloadImage(picture, service.id, idx)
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
                                handleDownloadImage(picture, service.id, idx)
                              }
                            >
                              <IconDownload size={14} />
                            </ActionIcon>
                          </Stack>
                        ))}
                        {service.pictures.length > 3 && (
                          <Avatar size={60} radius="md" color="gray">
                            <Text fz="xs">+{service.pictures.length - 3}</Text>
                          </Avatar>
                        )}
                      </Group>
                    )}

                    <Divider />

                    {pendingService && canApproveRejectService && (
                      <Group position="right" spacing="xs">
                        <Button
                          size="xs"
                          color="red"
                          variant="outline"
                          leftIcon={<IconX size={16} />}
                          onClick={() => handleRejectClick(service)}
                        >
                          Reject
                        </Button>
                        <Button
                          size="xs"
                          color="green"
                          leftIcon={<IconCheck size={16} />}
                          onClick={() => handleApproveClick(service)}
                        >
                          Approve
                        </Button>
                      </Group>
                    )}
                  </Stack>
                </Card>
              );
            })}
          </Stack>
        }
      </ScrollArea>

      <Modal
        opened={actionModalOpened}
        onClose={handleCloseModal}
        title="Update Service Request Status"
        centered
        radius="md"
        styles={{ body: { minHeight: 300 } }}
      >
        <Stack spacing="md">
          {selectedService && (
            <>
              <Text fz="sm" color="dimmed">
                Service #{selectedService.id}
              </Text>
              {selectedService.description && (
                <Text fz="sm">{selectedService.description}</Text>
              )}

              <Select
                label="Select Status"
                value={selectedActionStatus}
                onChange={(value) => setSelectedActionStatus(value)}
                data={ACTION_STATUS_OPTIONS.map((status) => ({
                  value: status.value,
                  label: status.label,
                }))}
              />

              {selectedActionStatus === "rejected" && (
                <Textarea
                  label="Rejection Reason (Optional)"
                  placeholder="Enter reason for rejection..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  minRows={3}
                  maxRows={5}
                />
              )}
            </>
          )}

          <Group position="right" spacing="xs">
            <Button
              variant="outline"
              onClick={handleCloseModal}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              color={selectedActionStatus === "rejected" ? "red" : "green"}
              onClick={handleConfirmAction}
              loading={isSubmitting}
              disabled={!selectedActionStatus}
            >
              Update Status
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
};

export { _ServiceRequestList };
