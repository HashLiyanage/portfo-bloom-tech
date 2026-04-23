import React from "react";
import {
  ActionIcon,
  Badge,
  Button,
  Center,
  FileButton,
  Loader,
  Modal,
  Group,
  ScrollArea,
  Stack,
  Table,
  Text,
  TextInput,
} from "@mantine/core";
import { Navigate } from "react-router-dom";
import { useAuthContext } from "@contexts";
import {
  addTrailer,
  deleteTrailer,
  getAllTrailers,
  uploadTrailerImage,
  updateTrailer,
} from "@services";
import { notify } from "@utility";
import { IconEdit, IconPlus, IconTrash, IconUpload } from "@tabler/icons-react";

interface OwnProps {}

interface ITrailerRow {
  id: string;
  road_tax_exp_M?: string;
  road_tax_exp_S?: string;
  insuarance_expiry?: string;
  registration_number: string;
  trailer_type: string;
  trailer_size: number;
  model: string;
  status: string;
  location: string;
  ownership: string;
  inspection_date: string;
  permit_no?: string;
  permit_date?: string;
  registration_date?: string;
  chassie_no?: string;
  bmd?: string;
  bonded_no?: string;
  bond_expiry?: string;
  image_url: string;
  remark?: string;
  is_active: boolean;
}

interface IAddTrailerForm {
  trailer_size: string;
  trailer_type: string;
  model: string;
  registration_number: string;
  status: string;
  road_tax_exp_M: string;
  road_tax_exp_S: string;
  insuarance_expiry: string;
  location: string;
  ownership: string;
  inspection_date: string;
  permit_no: string;
  permit_date: string;
  registration_date: string;
  chassie_no: string;
  bmd: string;
  bonded_no: string;
  bond_expiry: string;
  image_url: string;
  remark: string;
}

const ContainersList: React.FC<OwnProps> = () => {
  const trailerImagePlaceholder = "/user.png";
  const {
    state: { token, user },
  } = useAuthContext();
  const isCustomerServiceUser =
    String(user?.user_type || "")
      .trim()
      .toLowerCase() === "services" ||
    String(user?.user_type || "")
      .trim()
      .toLowerCase() === "customer service" ||
    Number(user?.user_type_id) === 4;
  const isSuperAdminUser =
    String(user?.user_type || "")
      .trim()
      .toLowerCase() === "superadmin" ||
    String(user?.user_type || "")
      .trim()
      .toLowerCase() === "super admin" ||
    Number(user?.user_type_id) === 6;

  const [isLoading, setIsLoading] = React.useState(false);
  const [trailers, setTrailers] = React.useState<ITrailerRow[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
  const [isImagePreviewOpen, setIsImagePreviewOpen] = React.useState(false);
  const [previewImageUrl, setPreviewImageUrl] = React.useState<string | null>(
    null,
  );
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isImageUploading, setIsImageUploading] = React.useState(false);
  const [selectedImageName, setSelectedImageName] = React.useState("");
  const [editingTrailerId, setEditingTrailerId] = React.useState<string | null>(
    null,
  );
  const [form, setForm] = React.useState<IAddTrailerForm>({
    trailer_size: "",
    trailer_type: "",
    model: "",
    registration_number: "",
    status: "active",
    road_tax_exp_M: "",
    road_tax_exp_S: "",
    insuarance_expiry: "",
    location: "",
    ownership: "",
    inspection_date: "",
    permit_no: "",
    permit_date: "",
    registration_date: "",
    chassie_no: "",
    bmd: "",
    bonded_no: "",
    bond_expiry: "",
    image_url: "",
    remark: "",
  });

  const fetchTrailers = React.useCallback(async () => {
    if (!token) {
      setTrailers([]);
      return;
    }

    setIsLoading(true);
    try {
      const pageSize = 100;
      let start = 0;
      let hasMore = true;
      const allRows: ITrailerRow[] = [];

      while (hasMore) {
        const res = await getAllTrailers(token, start, pageSize);
        if (!res.success || !res.data?.rows) {
          setTrailers([]);
          notify(
            "Trailers",
            res.message || "Failed to fetch trailers",
            "error",
          );
          return;
        }

        const rows = res.data.rows;
        allRows.push(...rows);
        start += pageSize;
        hasMore = rows.length === pageSize;
      }

      setTrailers(allRows);
    } catch (_error) {
      setTrailers([]);
      notify("Trailers", "An error occurred while fetching trailers", "error");
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  React.useEffect(() => {
    fetchTrailers();
  }, [fetchTrailers]);

  const renderStatus = (status: string, isActive: boolean) => {
    if (!isActive) {
      return <Badge color="red">Inactive</Badge>;
    }
    return (
      <Badge color={status?.toLowerCase() === "active" ? "green" : "yellow"}>
        {status || "Unknown"}
      </Badge>
    );
  };

  const formatDate = (value?: string) => {
    if (!value) {
      return "-";
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return value;
    }
    return date.toLocaleDateString();
  };

  const handleFormChange = (key: keyof IAddTrailerForm, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const resetForm = () => {
    setForm({
      trailer_size: "",
      trailer_type: "",
      model: "",
      registration_number: "",
      status: "active",
      road_tax_exp_M: "",
      road_tax_exp_S: "",
      insuarance_expiry: "",
      location: "",
      ownership: "",
      inspection_date: "",
      permit_no: "",
      permit_date: "",
      registration_date: "",
      chassie_no: "",
      bmd: "",
      bonded_no: "",
      bond_expiry: "",
      image_url: "",
      remark: "",
    });
    setSelectedImageName("");
  };

  const openCreateModal = () => {
    setEditingTrailerId(null);
    resetForm();
    setIsAddModalOpen(true);
  };

  const openEditModal = (trailer: ITrailerRow) => {
    setEditingTrailerId(trailer.id);
    setForm({
      trailer_size: (trailer.trailer_size ?? "").toString(),
      trailer_type: trailer.trailer_type || "",
      model: trailer.model || "",
      registration_number: trailer.registration_number || "",
      status: trailer.status || "active",
      road_tax_exp_M: trailer.road_tax_exp_M || "",
      road_tax_exp_S: trailer.road_tax_exp_S || "",
      insuarance_expiry: trailer.insuarance_expiry || "",
      location: trailer.location || "",
      ownership: trailer.ownership || "",
      inspection_date: trailer.inspection_date || "",
      permit_no: trailer.permit_no || "",
      permit_date: trailer.permit_date || "",
      registration_date: trailer.registration_date || "",
      chassie_no: trailer.chassie_no || "",
      bmd: trailer.bmd || "",
      bonded_no: trailer.bonded_no || "",
      bond_expiry: trailer.bond_expiry || "",
      image_url: trailer.image_url || "",
      remark: trailer.remark || "",
    });
    setSelectedImageName("");
    setIsAddModalOpen(true);
  };

  const openImagePreview = (imageUrl?: string) => {
    const resolvedUrl = (imageUrl || "").trim();
    if (!resolvedUrl) {
      return;
    }
    setPreviewImageUrl(resolvedUrl);
    setIsImagePreviewOpen(true);
  };

  const handleTrailerImageUpload = async (file: File | null) => {
    if (!file) {
      return;
    }

    if (!["image/jpeg", "image/png", "application/pdf"].includes(file.type)) {
      notify("Upload", "Only JPG, PNG, or PDF files are allowed", "error");
      return;
    }

    const maxSizeInBytes = 5 * 1024 * 1024;
    if (file.size > maxSizeInBytes) {
      notify("Upload", "File size must be 5MB or less", "error");
      return;
    }

    if (!token) {
      notify("Upload", "Authentication required", "error");
      return;
    }

    setIsImageUploading(true);
    try {
      const uploadedUrl = await uploadTrailerImage(token, file, {
        folder: "trailers",
        userId: user?.id,
      });
      setSelectedImageName(file.name);
      handleFormChange("image_url", uploadedUrl);
      notify("Upload", "Image uploaded successfully", "success");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to upload image";
      notify("Upload", message, "error");
    } finally {
      setIsImageUploading(false);
    }
  };

  const validateRequiredFields = () => {
    const requiredFields: Array<keyof IAddTrailerForm> = [
      "trailer_size",
      "trailer_type",
      "model",
      "registration_number",
      "status",
      "road_tax_exp_M",
      "road_tax_exp_S",
      "insuarance_expiry",
      "location",
      "ownership",
      "inspection_date",
      "permit_no",
      "permit_date",
      "registration_date",
      "chassie_no",
      "bmd",
      "bonded_no",
      "bond_expiry",
    ];

    for (const field of requiredFields) {
      if (!form[field] || form[field].trim() === "") {
        notify("Trailers", "Please fill all required fields", "error");
        return false;
      }
    }

    const trailerSize = Number(form.trailer_size);
    if (Number.isNaN(trailerSize) || trailerSize <= 0) {
      notify(
        "Trailers",
        "Trailer size must be a valid positive number",
        "error",
      );
      return false;
    }

    return true;
  };

  const handleCreateOrUpdateTrailer = async () => {
    if (!token) {
      notify("Trailers", "Authentication required", "error");
      return;
    }

    if (!validateRequiredFields()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        trailer_size: Number(form.trailer_size),
        trailer_type: form.trailer_type,
        model: form.model,
        registration_number: form.registration_number,
        status: form.status,
        road_tax_exp_M: form.road_tax_exp_M,
        road_tax_exp_S: form.road_tax_exp_S,
        insuarance_expiry: form.insuarance_expiry,
        location: form.location,
        ownership: form.ownership,
        inspection_date: form.inspection_date,
        permit_no: form.permit_no,
        permit_date: form.permit_date,
        registration_date: form.registration_date,
        chassie_no: form.chassie_no,
        bmd: form.bmd,
        bonded_no: form.bonded_no,
        bond_expiry: form.bond_expiry,
        image_url: form.image_url,
        remark: form.remark,
      };

      const res =
        editingTrailerId ?
          await updateTrailer(token, { id: editingTrailerId, ...payload })
        : await addTrailer(token, payload);

      if (!res.success) {
        notify(
          "Trailers",
          res.message ||
            (editingTrailerId ?
              "Failed to update trailer"
            : "Failed to create trailer"),
          "error",
        );
        return;
      }

      notify(
        "Trailers",
        res.message ||
          (editingTrailerId ?
            "Trailer updated successfully"
          : "Trailer created successfully"),
        "success",
      );
      setIsAddModalOpen(false);
      setEditingTrailerId(null);
      resetForm();
      fetchTrailers();
    } catch (_error) {
      notify(
        "Trailers",
        editingTrailerId ?
          "An error occurred while updating trailer"
        : "An error occurred while creating trailer",
        "error",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteTrailer = async (trailerId: string) => {
    if (!token) {
      notify("Trailers", "Authentication required", "error");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this trailer?",
    );
    if (!confirmed) {
      return;
    }

    try {
      const res = await deleteTrailer(token, trailerId);
      if (!res.success) {
        notify("Trailers", res.message || "Failed to delete trailer", "error");
        return;
      }
      notify(
        "Trailers",
        res.message || "Trailer deleted successfully",
        "success",
      );
      fetchTrailers();
    } catch (_error) {
      notify("Trailers", "An error occurred while deleting trailer", "error");
    }
  };

  if (isCustomerServiceUser) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <Stack>
      <Stack spacing="xs">
        <Text fw={700} fz="xl">
          Trailers
        </Text>
        <Button
          leftIcon={<IconPlus size={16} />}
          onClick={openCreateModal}
          w="fit-content"
        >
          Add Trailer
        </Button>
      </Stack>

      {isLoading ?
        <Center h="50vh">
          <Loader />
        </Center>
      : trailers.length === 0 ?
        <Center h="50vh">
          <Text>No trailers found</Text>
        </Center>
      : <ScrollArea>
          <Table striped highlightOnHover withBorder withColumnBorders>
            <thead>
              <tr>
                <th>Image</th>
                <th>Registration Number</th>
                <th>Trailer Type</th>
                <th>Trailer Size</th>
                <th>Model</th>
                <th>Status</th>
                <th>Location</th>
                <th>Ownership</th>
                <th>Inspection Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {trailers.map((trailer) => {
                return (
                  <tr key={trailer.id}>
                    <td>
                      <img
                        src={trailer.image_url || trailerImagePlaceholder}
                        alt={trailer.registration_number || "Trailer"}
                        width={52}
                        height={36}
                        style={{
                          objectFit: "cover",
                          borderRadius: 4,
                          cursor: trailer.image_url ? "pointer" : "default",
                        }}
                        onClick={() => openImagePreview(trailer.image_url)}
                        onError={(e) => {
                          const target = e.currentTarget;
                          target.onerror = null;
                          target.src = trailerImagePlaceholder;
                        }}
                      />
                    </td>
                    <td>{trailer.registration_number || "-"}</td>
                    <td>{trailer.trailer_type || "-"}</td>
                    <td>{trailer.trailer_size ?? "-"}</td>
                    <td>{trailer.model || "-"}</td>
                    <td>{renderStatus(trailer.status, trailer.is_active)}</td>
                    <td>{trailer.location || "-"}</td>
                    <td>{trailer.ownership || "-"}</td>
                    <td>{formatDate(trailer.inspection_date)}</td>
                    <td>
                      <Button
                        size="xs"
                        variant="light"
                        mr="xs"
                        onClick={() => openEditModal(trailer)}
                        aria-label="Edit trailer"
                      >
                        <IconEdit size={16} />
                      </Button>
                      {isSuperAdminUser && (
                        <ActionIcon
                          size="sm"
                          color="red"
                          variant="light"
                          onClick={() => handleDeleteTrailer(trailer.id)}
                          aria-label="Delete trailer"
                        >
                          <IconTrash size={14} />
                        </ActionIcon>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </ScrollArea>
      }

      <Modal
        opened={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingTrailerId(null);
          resetForm();
        }}
        title={editingTrailerId ? "Edit Trailer" : "Add Trailer"}
        size="lg"
      >
        <ScrollArea h={520}>
          <Stack>
            {/* ── Avatar-style image upload at the top ── */}
            <Center>
              <Stack align="center" spacing={8}>
                <FileButton
                  onChange={handleTrailerImageUpload}
                  accept="image/jpeg,image/png,application/pdf"
                >
                  {(props) => (
                    <div
                      {...props}
                      style={{
                        width: 110,
                        height: 110,
                        borderRadius: "50%",
                        border: "2px dashed #ced4da",
                        overflow: "hidden",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        position: "relative",
                        backgroundColor: "#f8f9fa",
                      }}
                    >
                      {isImageUploading ?
                        <Loader size="sm" />
                      : form.image_url ?
                        <>
                          <img
                            src={form.image_url}
                            alt="Trailer"
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                            }}
                            onError={(e) => {
                              const target = e.currentTarget;
                              target.onerror = null;
                              target.src = trailerImagePlaceholder;
                            }}
                          />
                          {/* hover overlay */}
                          <div
                            style={{
                              position: "absolute",
                              inset: 0,
                              background: "rgba(0,0,0,0.45)",
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              justifyContent: "center",
                              opacity: 0,
                              transition: "opacity 0.2s",
                              borderRadius: "50%",
                            }}
                            onMouseEnter={(e) =>
                              ((
                                e.currentTarget as HTMLDivElement
                              ).style.opacity = "1")
                            }
                            onMouseLeave={(e) =>
                              ((
                                e.currentTarget as HTMLDivElement
                              ).style.opacity = "0")
                            }
                          >
                            <IconUpload size={20} color="#fff" />
                            <Text size="xs" c="white" mt={4}>
                              Change
                            </Text>
                          </div>
                        </>
                      : <Stack align="center" spacing={4}>
                          <IconUpload size={24} color="#868e96" />
                          <Text size="xs" c="dimmed" ta="center" px={8}>
                            Upload Image
                          </Text>
                        </Stack>
                      }
                    </div>
                  )}
                </FileButton>

                <Text size="xs" c="dimmed">
                  JPG, PNG or PDF · max 5 MB
                </Text>
                {selectedImageName ?
                  <Text size="xs" c="dimmed" lineClamp={1} maw={200}>
                    {selectedImageName}
                  </Text>
                : null}
              </Stack>
            </Center>

            {/* ── Rest of the form fields ── */}
            <TextInput
              label="Trailer Size"
              type="number"
              required
              value={form.trailer_size}
              onChange={(e) => handleFormChange("trailer_size", e.target.value)}
            />
            <TextInput
              label="Trailer Type"
              required
              value={form.trailer_type}
              onChange={(e) => handleFormChange("trailer_type", e.target.value)}
            />
            <TextInput
              label="Model"
              required
              value={form.model}
              onChange={(e) => handleFormChange("model", e.target.value)}
            />
            <TextInput
              label="Registration Number"
              required
              value={form.registration_number}
              onChange={(e) =>
                handleFormChange("registration_number", e.target.value)
              }
            />
            <TextInput
              label="Status"
              required
              value={form.status}
              onChange={(e) => handleFormChange("status", e.target.value)}
            />
            <TextInput
              label="Road Tax Expiry (M)"
              type="date"
              required
              value={form.road_tax_exp_M}
              onChange={(e) =>
                handleFormChange("road_tax_exp_M", e.target.value)
              }
            />
            <TextInput
              label="Road Tax Expiry (S)"
              type="date"
              required
              value={form.road_tax_exp_S}
              onChange={(e) =>
                handleFormChange("road_tax_exp_S", e.target.value)
              }
            />
            <TextInput
              label="Insurance Expiry"
              type="date"
              required
              value={form.insuarance_expiry}
              onChange={(e) =>
                handleFormChange("insuarance_expiry", e.target.value)
              }
            />
            <TextInput
              label="Location"
              required
              value={form.location}
              onChange={(e) => handleFormChange("location", e.target.value)}
            />
            <TextInput
              label="Ownership"
              required
              value={form.ownership}
              onChange={(e) => handleFormChange("ownership", e.target.value)}
            />
            <TextInput
              label="Inspection Date"
              type="date"
              required
              value={form.inspection_date}
              onChange={(e) =>
                handleFormChange("inspection_date", e.target.value)
              }
            />
            <TextInput
              label="Permit No"
              required
              value={form.permit_no}
              onChange={(e) => handleFormChange("permit_no", e.target.value)}
            />
            <TextInput
              label="Permit Date"
              type="date"
              required
              value={form.permit_date}
              onChange={(e) => handleFormChange("permit_date", e.target.value)}
            />
            <TextInput
              label="Registration Date"
              type="date"
              required
              value={form.registration_date}
              onChange={(e) =>
                handleFormChange("registration_date", e.target.value)
              }
            />
            <TextInput
              label="Chassie No"
              required
              value={form.chassie_no}
              onChange={(e) => handleFormChange("chassie_no", e.target.value)}
            />
            <TextInput
              label="BMD"
              required
              value={form.bmd}
              onChange={(e) => handleFormChange("bmd", e.target.value)}
            />
            <TextInput
              label="Bonded No"
              required
              value={form.bonded_no}
              onChange={(e) => handleFormChange("bonded_no", e.target.value)}
            />
            <TextInput
              label="Bond Expiry"
              type="date"
              required
              value={form.bond_expiry}
              onChange={(e) => handleFormChange("bond_expiry", e.target.value)}
            />
            <TextInput
              label="Remark"
              value={form.remark}
              onChange={(e) => handleFormChange("remark", e.target.value)}
            />

            <Button
              loading={isSubmitting}
              onClick={handleCreateOrUpdateTrailer}
            >
              {editingTrailerId ? "Update Trailer" : "Create Trailer"}
            </Button>
          </Stack>
        </ScrollArea>
      </Modal>

      <Modal
        opened={isImagePreviewOpen}
        onClose={() => {
          setIsImagePreviewOpen(false);
          setPreviewImageUrl(null);
        }}
        title="Trailer Image"
        centered
        size="xl"
      >
        <Center>
          <img
            src={previewImageUrl || trailerImagePlaceholder}
            alt="Trailer"
            style={{
              maxWidth: "100%",
              maxHeight: "70vh",
              objectFit: "contain",
              borderRadius: 8,
            }}
            onError={(e) => {
              const target = e.currentTarget;
              target.onerror = null;
              target.src = trailerImagePlaceholder;
            }}
          />
        </Center>
      </Modal>
    </Stack>
  );
};

export { ContainersList as Containers };
