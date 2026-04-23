import { createStyles, rem } from "@mantine/core";
import { colors } from "@theme";

type Mode = { mode: "list" | "info"; vehicleModeColor: string };

export const useStyles = createStyles((theme, { mode, vehicleModeColor }: Mode) => ({
  grayedContainer: {
    display: "flex",
    flexDirection: "column",
    borderRadius: theme.radius.md,
    padding: theme.spacing.xs,
    backgroundColor: mode === "info" ? colors.thinGray : colors.thinGray,
    minHeight: rem(100),
    // border: "1px solid black",
  },
  imageWithInfoContainer: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "flex-start",
  },
  modelAndCountContainer: {
    display: "flex",
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    // border: "1px solid black",
  },
  minorDetailsWithCount: {
    display: "flex",
    flex: 1,
    flexDirection: "column",
    justifyContent: "flex-start",
    alignItems: "flex-start",
    // border: "1px solid black",
  },
  infoContainer: {
    display: "flex",
    flex: 1,
    flexDirection: "column",
    marginLeft: rem(4),
    // border: "1px solid",
  },
  machineImageContainer: {
    display: "flex",
    paddingRight: rem(4),
    flexDirection: "column",
    justifyContent: "flex-start",
    alignItems: "center",
    // border: "1px solid black",
  },
  imgBorder: {
    border: `2px solid ${theme.colors[vehicleModeColor][6]}`,
  },
  faultContainer: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
  },
  operatorContainer: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
  },
  opsWithDurContainer: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    // border: "1px solid black",
  },
  durCycleTextContainer: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "flex-end",
  },
}));
