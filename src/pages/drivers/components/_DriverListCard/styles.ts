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
  employeeDetails:{
    display:'flex',
    
  },
}));
