import { createStyles, rem } from "@mantine/core";

export const useStyles = createStyles((_theme) => ({
    searchContainer: {
        display: "flex",
        flexDirection: "row",
        // flex: 1,
        justifyContent: "flex-end",
        alignItems: "flex-start",
        // border: "1px solid",
      },
      searchInput: {
        marginLeft: rem(2),
        flexGrow: 1,
      },
}));
