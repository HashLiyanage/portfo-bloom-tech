import { createStyles } from "@mantine/core";

export const useStyles = createStyles((_theme) => ({
  markerLabel: {
    position: "relative",
    display: "inline-block",
    background: "rgba(255, 255, 255, 0.8)",
    padding: "8px 10px",
    borderRadius: "12px",
    color: "#000",
    fontWeight: "bold",
    fontSize: "14px",
    textAlign: "center",
    whiteSpace: "pre-line",
    pointerEvents: "none",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.3)",

    transform: "translateY(-30px)", // <- move the whole label up

    "&::after": {
      content: '""',
      position: "absolute",
      bottom: "-12px",
      left: "50%",
      transform: "translateX(-50%)",
      borderWidth: "6px",
      borderStyle: "solid",
      borderColor:
        "rgba(255, 255, 255, 0.8) transparent transparent transparent",
    },
  },
}));
