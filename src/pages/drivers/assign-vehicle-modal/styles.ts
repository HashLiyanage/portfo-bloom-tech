import { createStyles } from "@mantine/core";

export const useStyles = createStyles((_theme) => ({
  searchContainer: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "flex-end",
  },
  searchInput: {
    flexGrow: 1,
  },
}));
