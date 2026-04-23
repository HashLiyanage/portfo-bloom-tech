import { createStyles, rem } from "@mantine/core";
import { colors } from "@theme";

export const useStyles = createStyles((theme) => ({
  input: {
    boxSizing: `border-box`,
    border: `1px solid transparent`,
    width: rem(400),
    color: colors.titleText,
    height: `40px`,
    padding: `0 ${theme.spacing.xs}`,
    borderRadius: "0",
    boxShadow: `0 2px 6px rgba(0, 0, 0, 0.3)`,
    fontSize: theme.fontSizes.md,
    outline: `none`,
    textOverflow: `ellipses`,
    position: "absolute",
    top: "10px",
    right: "10vw",
  },
  radioContainer: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-around",
    flex: 1,
    flexGrow: 1,
    rowGap: rem(6),
  },
  searchContainer: {
    display: "flex",
    flex: 1,
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "flex-start",
    // border: "1px solid",
  },
  searchInput: {
    marginLeft: rem(2),
    flexGrow: 1,
  },
}));
