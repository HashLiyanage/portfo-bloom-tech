import React from "react";
import {
  ActionIcon,
  Badge,
  Button,
  Card,
  Center,
  FileButton,
  Group,
  Image,
  Loader,
  SimpleGrid,
  Stack,
  Text,
  rem,
} from "@mantine/core";
import { IconPhoto, IconTrash } from "@tabler/icons-react";

import { colors } from "@theme";
import { useAuthContext } from "@contexts";
import { openDeleteModalHelper } from "@helpers";
import { notify } from "@utility";
import { BASE_URL } from "@api";
import {
  createBanner,
  deleteBanner,
  getBannerManagementList,
  uploadBannerImage,
  type BannerManagementBanner,
} from "@services";
import { useStyles } from "./styles";

const resolveBannerImageUrl = (image?: string | null) => {
  if (!image?.trim()) {
    return "";
  }

  if (/^https?:\/\//i.test(image)) {
    return image;
  }

  const baseUrl = BASE_URL.replace(/\/+$/, "");
  const imagePath = image.startsWith("/") ? image : `/${image}`;
  return `${baseUrl}${imagePath}`;
};

const BannerManagement: React.FC = () => {
  const { classes, theme } = useStyles();
  const {
    state: { token },
  } = useAuthContext();
  const [isLoading, setIsLoading] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [isDeletingId, setIsDeletingId] = React.useState<number | null>(null);
  const [banners, setBanners] = React.useState<BannerManagementBanner[]>([]);
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  const fetchBanners = React.useCallback(() => {
    setIsLoading(true);
    getBannerManagementList(token)
      .then((response) => {
        if (response?.success) {
          setBanners(response.data?.rows ?? []);
        } else {
          setBanners([]);
        }
      })
      .catch((error) => {
        notify(
          "Banner Management",
          error instanceof Error ? error.message : "Failed to fetch banners.",
          "error",
        );
      })
      .finally(() => setIsLoading(false));
  }, [token]);

  React.useEffect(() => {
    fetchBanners();
  }, [fetchBanners]);

  const handleCreateBanner = async () => {
    if (!selectedFile) {
      notify(
        "Banner Management",
        "Please choose a banner image first.",
        "error",
      );
      return;
    }

    try {
      setIsSaving(true);
      const uploadedImageUrl = await uploadBannerImage(token, selectedFile);
      const response = await createBanner(token, {
        image: uploadedImageUrl,
        banner_type: "app_homepage",
        is_active: true,
      });

      notify(
        "Banner Management",
        response?.message ?? "Banner added successfully.",
        response?.success ? "success" : "error",
      );

      if (response?.success) {
        setSelectedFile(null);
        fetchBanners();
      }
    } catch (error) {
      notify(
        "Banner Management",
        error instanceof Error ? error.message : "Failed to create banner.",
        "error",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteBanner = async (bannerId: number) => {
    try {
      setIsDeletingId(bannerId);
      const response = await deleteBanner(token, bannerId);
      notify(
        "Banner Management",
        response?.message ?? "Banner deleted successfully.",
        response?.success ? "success" : "error",
      );
      if (response?.success) {
        fetchBanners();
      }
    } catch (error) {
      notify(
        "Banner Management",
        error instanceof Error ? error.message : "Failed to delete banner.",
        "error",
      );
    } finally {
      setIsDeletingId(null);
    }
  };

  const confirmDelete = (bannerId: number) => {
    openDeleteModalHelper({
      title: "Delete Banner",
      theme,
      loading: isDeletingId === bannerId,
      description: (
        <Text fw="normal" fs="normal" fz="sm" color={colors.titleText}>
          Are you sure you want to delete this banner?
        </Text>
      ),
      cancelLabel: "Cancel",
      confirmLabel: "Delete",
      onConfirm: () => void handleDeleteBanner(bannerId),
      onCancel: () => notify("Delete Banner", "Operation canceled!", "error"),
    });
  };

  return (
    <Card
      radius="md"
      shadow="md"
      mih="92vh"
      py="xs"
      mb="xs"
      className={classes.panel}
    >
      <Stack gap="lg">
        <Stack gap={4}>
          <Text fz={rem(25)} color={colors.titleText} fw={700}>
            Banner Management
          </Text>
          <Text color={colors.titleText} fz="sm">
            Manage the homepage carousel banner shown in the mobile app.
          </Text>
        </Stack>

        <Card radius="md" withBorder className={classes.dropZone} p="md">
          <Stack gap="md">
            <Group justify="space-between" align="flex-start" wrap="wrap">
              <Stack gap={2}>
                <Text fw={600} color={colors.titleText}>
                  Upload banner image
                </Text>
                <Text fz="sm" color="dimmed">
                  Recommended aspect ratio: 750 x 430, which matches the mobile
                  app carousel frame.
                </Text>
              </Stack>

              <Badge variant="light" color="teal">
                app_homepage
              </Badge>
            </Group>

            <Group align="flex-start" grow>
              <Stack gap="sm" style={{ flex: 1 }}>
                <FileButton
                  onChange={setSelectedFile}
                  accept="image/png,image/jpeg,image/webp"
                >
                  {(props) => (
                    <Button {...props} leftSection={<IconPhoto size={16} />}>
                      Choose banner image
                    </Button>
                  )}
                </FileButton>

                <Text fz="xs" c="dimmed">
                  Only one picture is needed. The banner is always saved as an
                  active `app_homepage` item.
                </Text>

                <Button
                  onClick={() => void handleCreateBanner()}
                  loading={isSaving}
                  disabled={!selectedFile}
                >
                  Save banner
                </Button>
              </Stack>

              <Card className={classes.previewImage} p={0} style={{ flex: 1 }}>
                {previewUrl ?
                  <Image
                    src={previewUrl}
                    alt="Selected banner preview"
                    className={classes.bannerImage}
                  />
                : <Center style={{ minHeight: 220 }}>
                    <Stack align="center" gap={4}>
                      <IconPhoto size={28} color="#9CA3AF" />
                      <Text fz="sm" c="dimmed">
                        Preview will appear here
                      </Text>
                    </Stack>
                  </Center>
                }
              </Card>
            </Group>
          </Stack>
        </Card>

        <Stack gap="sm">
          <Group justify="space-between" align="center">
            <Text fw={600} color={colors.titleText}>
              Current banners
            </Text>
            <Text fz="sm" c="dimmed">
              {banners.length} item{banners.length === 1 ? "" : "s"}
            </Text>
          </Group>

          {isLoading ?
            <Center py="xl">
              <Loader />
            </Center>
          : banners.length === 0 ?
            <Card withBorder radius="md" p="xl">
              <Text ta="center" c="dimmed">
                No banners have been added yet.
              </Text>
            </Card>
          : <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
              {banners.map((banner) => (
                <Card
                  key={banner.id}
                  withBorder
                  radius="md"
                  className={classes.bannerCard}
                  p="sm"
                >
                  <Stack gap="sm">
                    <Image
                      src={resolveBannerImageUrl(banner.image)}
                      alt={`Banner ${banner.id}`}
                      className={classes.bannerImage}
                    />

                    <Group justify="space-between" align="center">
                      <Stack gap={2}>
                        <Badge
                          color={banner.is_active === false ? "gray" : "teal"}
                          variant="light"
                        >
                          {banner.is_active === false ? "Inactive" : "Active"}
                        </Badge>
                        <Text fz="xs" c="dimmed">
                          Type: {banner.banner_type ?? "app_homepage"}
                        </Text>
                      </Stack>

                      <ActionIcon
                        variant="light"
                        color="red"
                        aria-label="Delete banner"
                        onClick={() => confirmDelete(banner.id)}
                      >
                        <IconTrash size={16} />
                      </ActionIcon>
                    </Group>
                  </Stack>
                </Card>
              ))}
            </SimpleGrid>
          }
        </Stack>
      </Stack>
    </Card>
  );
};

export default BannerManagement;
