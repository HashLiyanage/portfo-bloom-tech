import { createStyles } from "@mantine/core";

export const useStyles = createStyles((theme) => ({
  panel: {
    background:
      theme.colorScheme === "dark" ? theme.colors.dark[7] : theme.white,
  },
  dropZone: {
    border: `1px dashed ${theme.colors.gray[4]}`,
    borderRadius: theme.radius.md,
    backgroundColor:
      theme.colorScheme === "dark" ?
        theme.colors.dark[6]
      : theme.colors.gray[0],
  },
  previewImage: {
    borderRadius: theme.radius.md,
    overflow: "hidden",
    backgroundColor:
      theme.colorScheme === "dark" ?
        theme.colors.dark[5]
      : theme.colors.gray[1],
  },
  bannerCard: {
    overflow: "hidden",
    border: `1px solid ${theme.colorScheme === "dark" ? theme.colors.dark[4] : theme.colors.gray[2]}`,
  },
  bannerImage: {
    aspectRatio: "750 / 430",
    width: "100%",
    objectFit: "cover",
    backgroundColor:
      theme.colorScheme === "dark" ?
        theme.colors.dark[4]
      : theme.colors.gray[1],
  },
}));
