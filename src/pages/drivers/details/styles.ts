import { createStyles, rem } from "@mantine/core";
import { colors } from "../../../theme";

export const useStyles = createStyles((theme) => ({
  imageContainer: {
    marginBottom: -120,
    zIndex: 10,
    display: "flex",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    // border: "1px solid gray",
  },
  card: {
    backgroundColor:
      theme.colorScheme === "dark" ? theme.colors.dark[7] : theme.white,
  },
  descContainer: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  headerContainer: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
    alignItems: "center",
  },
  descText: {
    flex: 1,
    textAlign: "left",
    fontFamily: `Greycliff CF, ${theme.fontFamily}`,
    color: colors.titleText,
    fontWeight: 400,
    fontSize: rem(14),
    lineHeight: 1,
    // border: "1px solid gray",
  },
  headerText: {
    flex: 1,
    textAlign: "right",
    fontFamily: `Greycliff CF, ${theme.fontFamily}`,
    color: colors.titleText,
    fontWeight: 700,
    fontSize: rem(14),
    lineHeight: 1,
    // border: "1px solid gray",
  },
  assignedMachineText: {
    textAlign: "center",
    borderBottom: `1px solid ${colors.borderColor}`,
  },
}));
