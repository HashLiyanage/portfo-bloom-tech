import { createStyles, rem } from "@mantine/core";
import { colors } from "../../../../theme";

export const useStyles = createStyles((theme) => ({
  targetChartContainer: {
    display: "flex",
    flexDirection: "row",
    marginBottom: rem(8),
    // height: rem(200),
  },
  targetContainer: {
    display: "flex",
    flex: 1,
    minHeight: rem(170),
    flexDirection: "column",
    borderColor: colors.borderColor,
    // border: "1px solid black",
  },
  targetItemContainer: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: rem(4),
  },
  badgeContainer: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    rowGap: theme.spacing.xs,
    columnGap: theme.spacing.xs,
    [theme.fn.smallerThan("sm")]: {
      alignItems: "center",
    },
    flexWrap: "wrap",
  },
  targetModalClickable: {
    backgroundColor: colors.thinGray,
    borderRadius: theme.radius.sm,
    paddingBlock: rem(2),
    "&:hover": {
      cursor: "pointer",
    },
  },
  chartContainer: {
    display: "flex",
    flex: 1,
    borderColor: colors.borderColor,
    borderWidth: 1,
  },
  labelButtonsContainer: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  bottomButton: {
    display: "flex",
    flexDirection: "row",
    // flex: 1,
    paddingBlock: theme.spacing.xs,
    paddingInline: theme.spacing.xs,
    borderRadius: theme.radius.md,
    justifyContent: "center",
    alignItems: "center",
    "&:hover": {
      backgroundColor: theme.fn.lighten(colors.mediumGray, 0.6),
    },
  },
  leftAlign: {
    justifyContent: "flex-start",
  },
  rightAlign: {
    justifyContent: "flex-end",
  },
  labelButton: {
    color: colors.titleText,
    // textDecorationLine: "underline",
    accentColor: colors.titleText,
  },
}));
