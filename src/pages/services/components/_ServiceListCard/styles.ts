import { createStyles, rem } from "@mantine/core";
import { colors } from "../../../../theme";

export const useStyles = createStyles((theme) => ({
  lead: {
    fontFamily: `Greycliff CF, ${theme.fontFamily}`,
    color: colors.titleText,
    fontWeight: 600,
    fontSize: rem(18),
    lineHeight: 1,
  },
  radioContainer: {
    display: "flex",
    flexDirection: "column",
    flex: 1,
    flexGrow: 1,
    justifyContent: "space-between",
    rowGap: rem(6),
  },
  employeeDetails: {
    display: "flex",
  },
}));
