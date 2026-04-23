import { createStyles } from "@mantine/core";
import { colors } from "@theme";

export const useStyles = createStyles((theme) => ({
  iconsContainer: {
    display: "flex",
    flexDirection: "row",
    columnGap: theme.spacing.sm,
    rowGap: theme.spacing.sm,
    flexWrap: "wrap",
  },
  iconButton: {
    display: "flex",
    width: 144,
    height: 144,
    backgroundColor: colors.thinGray,
    padding: theme.spacing.xs,
    borderRadius: theme.radius.sm,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
}));
