import React from "react";
import { useStyles } from "./styles";
import { Avatar, Button, Card, Flex, Group, Image, Select, Stack, Text, rem } from "@mantine/core";
import { mapMarkers } from "@map-markers";
import { colors } from "@theme";
import { BASE_URL } from "@api";
import { useAuthContext } from "@contexts";
import { getVehicleList, updateVehicle } from "@services";
import { notify } from "@utility";
import { useAppDispatch } from "@store";
import { fetchDevices, fetchVehicles } from "@thunks";

interface OwnProps {}

interface IVehicleDropDown {
  image: string;
  label: string;
  value: string;
  description: string;
}

const VehicleIcons: React.FC<OwnProps> = () => {
  const { classes } = useStyles();
  const {
    state: { token },
  } = useAuthContext();
  const dispatch = useAppDispatch();
  const [selectedVehicle, setSelectedVehicle] = React.useState<IVehicle | undefined>(undefined);
  const [vehicles, setVehicles] = React.useState<IVehicle[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [selectedIcon, setSelectedIcon] = React.useState<string>("marker-pin");
  const [icons, _setIcons] = React.useState(mapMarkers);
  const [selectValue, setSelectedValue] = React.useState<string>();
  const [vehicleDropDownList, setVehicleDropDownList] = React.useState<IVehicleDropDown[]>([]);

  const handleUpdateIcon = () => {
    if (!selectedVehicle) return;
    setIsLoading(true);
    updateVehicle(token, {
      ...selectedVehicle,
      insurance_company_contact: selectedVehicle.insurance_company_contact || "",
      mileage: selectedVehicle.mileage || "0",
      icon: selectedIcon,
    })
      .then((res) => {
        if (res.success) {
          dispatch(fetchDevices(token));
          dispatch(fetchVehicles(token));
        }
        if (typeof res?.message === "string") {
          notify("Vehicle Icons", res?.message, res?.success ? "success" : "error");
        }
      })
      .catch((err) => {
        console.log(err?.message);
        notify("Vehicle Icons", "Something went wrong", "error");
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const fetchVehiclesApi = React.useCallback(() => {
    getVehicleList(token)
      .then((res) => {
        if (res.success) {
          setVehicles(res.data.rows);
          const dropdown: IVehicleDropDown[] = res.data.rows.map((vehicle) => {
            return {
              image: vehicle.picture,
              description: vehicle.fuel_type_name,
              value: vehicle.id.toString(),
              label: vehicle.reg_no,
            };
          });
          setVehicleDropDownList(dropdown);
        }
      })
      .catch((_err) => {
        notify("Vehicles", "An error occured while fetching vehicles", "error");
      });
  }, [token]);

  React.useEffect(() => {
    fetchVehiclesApi();
  }, [token, fetchVehiclesApi]);

  React.useEffect(() => {
    if (!vehicles.length || !selectValue) return;
    const vehicle = vehicles.find((vehicle) => vehicle.id === parseInt(selectValue));
    setSelectedVehicle(vehicle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectValue]);

  console.log(selectValue, selectedIcon, JSON.stringify(selectedVehicle));

  return (
    <Card radius={"md"} shadow="md" mih={"92vh"} py={"xs"} mb={"xs"}>
      <Stack>
        <Text fz={rem(25)} color={colors.titleText}>
          Vehicle Icons
        </Text>
        <Select
          required
          withinPortal
          withAsterisk={false}
          radius="md"
          label="Vehicle Type"
          placeholder="Select Vehicle"
          itemComponent={SelectItem}
          data={vehicleDropDownList}
          searchable
          value={selectValue}
          maxDropdownHeight={300}
          defaultValue={"None"}
          nothingFound="Nothing found"
          error={selectValue ? null : "Select Vehicle"}
          onChange={(value) => {
            if (!value) return;
            setSelectedValue(value);
          }}
          filter={(value, item) => item.value.toLowerCase().includes(value.toLowerCase().trim())}
        />
        <Flex className={classes.iconsContainer}>
          {Object.values(icons).map((icon, index) => {
            const checked = selectedIcon ? icon.name === selectedIcon : false;
            console.log(icon.name, selectedIcon, checked);
            return (
              <Image
                key={index}
                onClick={() => setSelectedIcon(icon.name)}
                src={icon.icon}
                className={classes.iconButton}
                style={{
                  width: 72,
                  border: `1px solid ${checked ? colors.primary : colors.white}`,
                }}
              />
            );
          })}
        </Flex>
        <Group position="right" align="flex-start">
          <Button loading={isLoading} variant="filled" radius={"md"} onClick={handleUpdateIcon}>
            Save
          </Button>
        </Group>
      </Stack>
    </Card>
  );
};

export default VehicleIcons;

interface ItemProps extends React.ComponentPropsWithoutRef<"div"> {
  image: string;
  label: string;
  description: string;
}

const SelectItem = React.forwardRef<HTMLDivElement, ItemProps>(
  ({ image, label, description, ...others }: ItemProps, ref) => (
    <div ref={ref} {...others}>
      <Group noWrap>
        <Avatar src={image ? `${BASE_URL}${image}` : "/user.png"} />
        <div>
          <Text size="sm">{label}</Text>
          <Text size="xs" opacity={0.65}>
            {description}
          </Text>
        </div>
      </Group>
    </div>
  )
);
