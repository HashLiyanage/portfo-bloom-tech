import { UnstyledButton, Checkbox, Text, Image } from "@mantine/core";
import { useStyles } from "./styles";
import { BASE_URL } from "@api";

interface OwnProps {
  checked: boolean;
  vehicle: IVehicle;
  assignVehicle: (vehicleId: number, contains: boolean) => void;
}

export const _CheckboxMachineCard: React.FC<
  OwnProps & Omit<React.ComponentPropsWithoutRef<"button">, keyof OwnProps>
> = ({
  checked,
  // defaultChecked,
  // onChange,
  vehicle,
  assignVehicle: assignMachine,
  className,
  ...others
}) => {
  const { classes, cx } = useStyles();

  return (
    <UnstyledButton
      {...others}
      onClick={() => assignMachine(vehicle.id, checked)}
      className={cx(classes.button, className)}
    >
      <div className={classes.imgWithInfoContainer}>
        <Image
          radius={"xl"}
          width={50}
          height={50}
          src={vehicle?.picture ? `${BASE_URL}${vehicle?.picture}` : "/user.png"}
          withPlaceholder
        />
        <div className={classes.infoContainer}>
          <Text fw={500} sx={{ lineHeight: 1 }}>
            {vehicle?.reg_no}
          </Text>
          <Text fz="sm" c="dimmed">
            {vehicle?.model}-{vehicle?.make}-{vehicle?.year}
          </Text>
          <Text fz="sm" c="dimmed">
            {vehicle.fuel_type_name}
          </Text>
        </div>
      </div>
      <Checkbox
        readOnly
        checked={checked}
        tabIndex={-1}
        size="sm"
        mr="xl"
        styles={{ input: { cursor: "pointer" } }}
      />
    </UnstyledButton>
  );
};
