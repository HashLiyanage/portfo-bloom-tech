import { createStyles, rem } from "@mantine/core";

export const useStyles = createStyles((theme) => ({
  button: {
    marginBlock: rem(4),
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    width: "100%",
    border: `${rem(1)} solid ${
      theme.colorScheme === "dark" ? theme.colors.dark[8] : theme.colors.gray[3]
    }`,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    backgroundColor:
      theme.colorScheme === "dark" ? theme.colors.dark[8] : theme.white,

    "&:hover": {
      backgroundColor:
        theme.colorScheme === "dark"
          ? theme.colors.dark[9]
          : theme.colors.gray[0],
    },
  },
  imgWithInfoContainer: {
    display: "flex",
    flexDirection: "row",
  },
  infoContainer: {
    paddingLeft: theme.spacing.md,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
  },
}));
