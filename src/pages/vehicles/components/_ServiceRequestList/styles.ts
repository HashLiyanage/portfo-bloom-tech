import { createStyles } from "@mantine/core";

export const useStyles = createStyles((theme) => ({
  serviceCard: {
    transition: "all 0.2s ease",
    "&:hover": {
      transform: "translateY(-2px)",
      boxShadow: theme.shadows.md,
    },
  },
}));
