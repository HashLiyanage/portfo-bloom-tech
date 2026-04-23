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
  descText: {
    flex: 1,
    textAlign: "right",
    fontFamily: `Greycliff CF, ${theme.fontFamily}`,
    color: colors.titleText,
    fontWeight: 400,
    fontSize: rem(12),
    lineHeight: 1,
    // border: "1px solid gray",
  },
  headerText: {
    flex: 1,
    textAlign: "left",
    fontFamily: `Greycliff CF, ${theme.fontFamily}`,
    color: colors.titleText,
    fontWeight: 700,
    fontSize: rem(12),
    lineHeight: 1,
    // border: "1px solid gray",
  },
  tripDetailsItem: {
    flex: 1,
    justifyContent: "center",
  },
  tripDetailsItemLeft: {
    justifyContent: "flex-start",
  },
  tripDetailsItemRight: {
    justifyContent: "flex-end",
  },
  trafficButtonStyle: {
    position: "absolute",
    top: "10px",
    right: "65px", // adjust depending on the exact position you want
    width: "40px", // set width and height to match Google Maps buttons
    height: "40px",
    backgroundColor: "white",
    border: "1px solid rgba(0, 0, 0, 0.2)",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.3)",
    borderRadius: "2px",
    padding: "8px",
    // zIndex: "5",
  },
  playerButton: {
    border: `2px solid ${theme.colors[theme.primaryColor][6]}`,
  },
}));
