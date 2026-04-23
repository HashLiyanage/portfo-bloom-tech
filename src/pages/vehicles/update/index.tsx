import React from "react";
import { useStyles } from "./styles";
import {
  ActionIcon,
  Avatar,
  Button,
  FileButton,
  Flex,
  Group,
  Stack,
  TextInput,
  Text,
  rem,
  Divider,
  Select,
  Card,
} from "@mantine/core";
import { DatePickerInput } from "@mantine/dates";
import { IconCalendar, IconUpload } from "@tabler/icons-react";
import { DATE_FORMAT_YYYY_MM_DD } from "@helpers";
import {
  getFuelTypes,
  getVehicleById,
  updateVehicle,
  uploadVehicleImage,
} from "@services";
import { FormikHelpers, useFormik } from "formik";
import * as yup from "yup";
import { notify } from "@utility";
import { colors } from "@theme";
import { useAuthContext } from "@contexts";
import { DateTime } from "luxon";
import { mapMarkers } from "@map-markers";
import { useParams } from "react-router-dom";

interface OwnProps {}

interface IForm extends Omit<AddVehicleRequest, "device_id" | "fuel_type_id" | "picture"> {
  fuel_type_id: string;
  device_id: number;
  id: number;
  insurance_company_contact: string;
}
const schema: yup.ObjectSchema<IForm> = yup.object().shape({
  reg_no: yup.string().required("Registration Number is required"),
  color: yup.string().required("Color is required"),
  make: yup.string().required("Make is required"),
  model: yup.string().required("Model is required"),
  year: yup.number().required("Manufacture Year is required"),
  mileage: yup.string().required("Milage is required"),
  age: yup.string().required("Age is required"),
  // status: yup.string().required("Status is required"), //list
  purchase_date: yup.string().required("Purchase Date is required"),
  rent_start_date: yup.string().required("Rent start date is required"),
  rent_end_date: yup.string().required("Rent end date is required"),
  serial_number: yup.string().required("Forklift serial no is required"),
  battery_serial_number: yup.string().required("Battery serial no is required"),
  fuel_type_id: yup.string().required("Fuel type is required"),
  device_id: yup.number().required("device is required"),
  id: yup.number().required("Id is required"),
  fuel_capacity: yup.string().required("Fuel capacity is required"),
  insurance_company: yup.string().required("Insurance company is required"),
  insurance_company_contact: yup.string().required("Insurance company contact is required"),
  insurance_number: yup.string().required("Insurance no is required"),
  insurance_type: yup.string().required("Insurance type is required"),
  insurance_expiry_date: yup.string().required("Insurance expiry date is required"),
  icon: yup.string().required("Year is required"),
});

const UpdateVehicle: React.FC<OwnProps> = () => {
  const { theme } = useStyles();
  const {
    state: { token },
  } = useAuthContext();
  const { vehicleId } = useParams();
  const [vehicle, setVehicle] = React.useState<IVehicle | undefined>(undefined);
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [fileUri, setFileUri] = React.useState("");
  const [_hasImage, setHasImage] = React.useState<boolean>(false);
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [isImageUploading, setIsImageUploading] = React.useState(false);
  const [purchaseDate, setPurchaseDate] = React.useState(new Date());
  const [rentStartDate, setRentStartDate] = React.useState(new Date());
  const [rentEndDate, setRentEndDate] = React.useState(new Date());
  const [insuranceExpiryDate, setInsuranceExpiryDate] = React.useState(new Date());
  const [fuelTypeList, setFuelTypeList] = React.useState<{ label: string; value: string }[]>([]);

  const form = useFormik<IForm>({
    initialValues: {
      id: 0,
      device_id: 0,
      reg_no: "",
      color: "",
      make: "",
      model: "",
      year: 0,
      mileage: "0",
      age: "0",
      // status: "parked",
      purchase_date: DateTime.now().toFormat("yyyy-MM-dd"),
      rent_start_date: DateTime.now().toFormat("yyyy-MM-dd"),
      rent_end_date: DateTime.now().toFormat("yyyy-MM-dd"),
      serial_number: "",
      battery_serial_number: "",
      fuel_capacity: "",
      fuel_type_id: "0",
      insurance_company: "",
      insurance_number: "",
      insurance_type: "",
      insurance_expiry_date: "",
      insurance_company_contact: "",
      icon: mapMarkers["marker-pin"].name,
    },
    onSubmit: (values, helpers) => {
      console.log(values);
      editVehicle(values, helpers);
    },
    validationSchema: schema,
  });

  const editVehicle = (values: IForm, helpers: FormikHelpers<IForm>) => {
    if (!token) {
      notify("Update Vehicle", "Authentication required", "error");
      return;
    }
    
    console.log("🔄 Updating vehicle with data:", values);
    setIsLoading(true);
    
    // Build update data, conditionally including device_id only if it's a valid positive number
    const updateData: any = {
      id: values.id,
      reg_no: values.reg_no,
      color: values.color,
      make: values.make,
      model: values.model,
      year: values.year,
      mileage: values.mileage,
      age: values.age,
      purchase_date: values.purchase_date,
      rent_start_date: values.rent_start_date,
      rent_end_date: values.rent_end_date,
      serial_number: values.serial_number,
      battery_serial_number: values.battery_serial_number,
      fuel_type_id: parseInt(values.fuel_type_id, 10) || 0,
      fuel_capacity: values.fuel_capacity,
      insurance_company: values.insurance_company,
      insurance_company_contact: values.insurance_company_contact,
      insurance_number: values.insurance_number,
      insurance_type: values.insurance_type,
      insurance_expiry_date: values.insurance_expiry_date,
      icon: values.icon,
      ...(fileUri && fileUri !== vehicle?.picture && { picture: fileUri }),
    };
    
    // Only include device_id if it's a valid positive number (to avoid FK constraint error with 0)
    if (values.device_id && values.device_id > 0) {
      updateData.device_id = values.device_id;
    }
    
    console.log("📤 Sending update request:", updateData);
    
    updateVehicle(token, updateData)
      .then((res) => {
        console.log("✅ Vehicle updated:", res);
        if (res.success) {
          notify("Update Vehicle", res.message || "Vehicle updated successfully", "success");
          // Optionally refresh vehicle data
          if (vehicleId) {
            getVehicle(vehicleId);
          }
        } else {
          notify("Update Vehicle", res.message || "Failed to update vehicle", "error");
        }
      })
      .catch((_err) => {
        console.error("❌ Error updating vehicle:", _err);
        notify("Update Vehicle", _err?.response?.data?.message || "An error occurred!", "error");
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const handleFileChange = async (file: File) => {
    if (file === null) {
      notify("Image Upload", "Vehicle image not uploaded", "error");
      setSelectedFile(null);
      setFileUri("");
      setHasImage(false);
      return;
    }

    if (!token) {
      notify("Image Upload", "Authentication required", "error");
      return;
    }

    setIsImageUploading(true);
    try {
      const uploadedUrl = await uploadVehicleImage(token, file, {
        folder: "vehicles",
      });
      setSelectedFile(file);
      setHasImage(true);
      setFileUri(uploadedUrl);
      notify("Image Upload", "Vehicle image uploaded successfully", "success");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to upload image";
      notify("Image Upload", message, "error");
      setSelectedFile(null);
      setFileUri(vehicle?.picture || "");
      setHasImage(Boolean(vehicle?.picture));
    } finally {
      setIsImageUploading(false);
    }
  };

  React.useEffect(() => {
    if (!token) {
      return;
    }
    getFuelTypes(token)
      .then((res) => {
        if (res.success) {
          const list = res.data.rows.map((type) => ({
            label: type.name,
            value: type.id.toString(),
          }));
          setFuelTypeList(list);
        }
      })
      .catch((_err) => {
        notify("Device", "An error occurred", "error");
      });
  }, [token]);

  const getVehicle = React.useCallback(
    (id: string) => {
      if (!token || !id) {
        console.log("⚠️ Missing token or vehicleId");
        return;
      }
      console.log("🔄 Fetching vehicle with ID:", id);
      getVehicleById(token, id)
        .then((res) => {
          console.log("✅ Vehicle fetched:", res);
          if (res.success && res.data) {
            setVehicle(res.data);
          } else {
            notify("Vehicle", "Failed to load truck details", "error");
          }
        })
        .catch((_err) => {
          console.error("❌ Error fetching truck:", _err);
          notify("Vehicle", "An error occurred while loading truck details", "error");
        });
    },
    [token]
  );

  React.useEffect(() => {
    console.log("service => useLayoutEffect");
    if (!vehicleId) return;
    getVehicle(vehicleId);
  }, [getVehicle, vehicleId]);

  React.useEffect(() => {
    if (!vehicle) {
      return;
    }
    console.log("📝 Populating form with vehicle data:", vehicle);
    
    // Handle picture if exists
    if (vehicle.picture) {
      setFileUri(vehicle.picture);
      setHasImage(true);
    }
    
    form.setValues((prev) => ({
      ...prev,
      id: vehicle.id,
      device_id: vehicle.device_id || 0,
      reg_no: vehicle.reg_no || "",
      color: vehicle.color || "",
      make: vehicle.make || "",
      model: vehicle.model || "",
      year: vehicle.year || 0,
      mileage: vehicle.mileage || "0",
      age: vehicle.age || "0",
      purchase_date: vehicle.purchase_date 
        ? DateTime.fromISO(vehicle.purchase_date).toFormat("yyyy-MM-dd")
        : DateTime.now().toFormat("yyyy-MM-dd"),
      rent_start_date: vehicle.rent_start_date
        ? DateTime.fromISO(vehicle.rent_start_date).toFormat("yyyy-MM-dd")
        : DateTime.now().toFormat("yyyy-MM-dd"),
      rent_end_date: vehicle.rent_end_date
        ? DateTime.fromISO(vehicle.rent_end_date).toFormat("yyyy-MM-dd")
        : DateTime.now().toFormat("yyyy-MM-dd"),
      serial_number: vehicle.serial_number || "",
      battery_serial_number: vehicle.battery_serial_number || "",
      fuel_capacity: vehicle.fuel_capacity || "",
      fuel_type_id: vehicle.fuel_type_id ? vehicle.fuel_type_id.toString() : "0",
      insurance_company: vehicle.insurance_company || "",
      insurance_number: vehicle.insurance_number || "",
      insurance_type: vehicle.insurance_type || "",
      insurance_company_contact: vehicle.insurance_company_contact || "",
      insurance_expiry_date: vehicle.insurance_expiry_date
        ? DateTime.fromISO(vehicle.insurance_expiry_date).toFormat("yyyy-MM-dd")
        : DateTime.now().toFormat("yyyy-MM-dd"),
      icon: vehicle.icon || mapMarkers["marker-pin"].name,
    }));
    
    // Set date picker values
    if (vehicle.purchase_date) {
    setPurchaseDate(DateTime.fromISO(vehicle.purchase_date).toJSDate());
    }
    if (vehicle.rent_start_date) {
    setRentStartDate(DateTime.fromISO(vehicle.rent_start_date).toJSDate());
    }
    if (vehicle.rent_end_date) {
    setRentEndDate(DateTime.fromISO(vehicle.rent_end_date).toJSDate());
    }
    if (vehicle.insurance_expiry_date) {
    setInsuranceExpiryDate(DateTime.fromISO(vehicle.insurance_expiry_date).toJSDate());
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vehicle]);

  console.log(form.errors);
  return (
    <Card shadow="sm" mb={"xs"} px={"sm"} py={"xs"} radius={"md"}>
      <Stack spacing={"xs"}>
        <Flex direction={"row"} justify={"space-between"}>
          {fileUri ? (
            <Avatar src={fileUri} radius={rem(250)} size={rem(170)} />
          ) : (
            <Avatar src={"/user.png"} radius={rem(250)} size={rem(170)} />
          )}
          <Flex direction="column" justify={"space-between"} align="flex-end">
            <Flex direction="column" justify={"flex-start"} align="flex-end">
              <FileButton onChange={handleFileChange} accept="image/png,image/jpeg">
                {(props) => (
                  <ActionIcon
                    radius="md"
                    variant="filled"
                    color={theme.primaryColor}
                    disabled={isImageUploading}
                    {...props}
                  >
                    <IconUpload size={14} color={theme.white} stroke={1.5} />
                  </ActionIcon>
                )}
              </FileButton>
              {selectedFile && (
                <Text size="sm" align="center" mt="sm">
                  {selectedFile.name}
                </Text>
              )}
              {isImageUploading && (
                <Text size="sm" align="center" mt="sm">
                  Uploading...
                </Text>
              )}
            </Flex>
          </Flex>
        </Flex>
        <Divider label="General Info" labelPosition="center" />
        <TextInput
          required
          withAsterisk={false}
          label="Reg No."
          name="reg_no"
          id="reg_no"
          radius="md"
          value={form.values.reg_no}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
          error={form.touched.reg_no && form.errors.reg_no ? `${form.errors.reg_no}` : null}
        />
        <TextInput
          required
          withAsterisk={false}
          label="Color"
          name="color"
          id="color"
          radius="md"
          value={form.values.color}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
          error={form.touched.color && form.errors.color ? `${form.errors.color}` : null}
        />
        <TextInput
          required
          withAsterisk={false}
          label="Make"
          name="make"
          id="make"
          radius="md"
          value={form.values.make}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
          error={form.touched.make && form.errors.make ? `${form.errors.make}` : null}
        />
        <TextInput
          required
          withAsterisk={false}
          label="Model"
          name="model"
          id="model"
          radius="md"
          value={form.values.model}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
          error={form.touched.model && form.errors.model ? `${form.errors.model}` : null}
        />
        <TextInput
          required
          type="number"
          withAsterisk={false}
          label="Manufactured Year"
          name="year"
          id="year"
          radius="md"
          value={form.values.year}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
          error={form.touched.year && form.errors.year ? `${form.errors.year}` : null}
        />
        <TextInput
          required
          withAsterisk={false}
          label="Mileage"
          name="mileage"
          id="mileage"
          radius="md"
          value={form.values.mileage}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
          error={form.touched.mileage && form.errors.mileage ? `${form.errors.mileage}` : null}
        />
        <TextInput
          required
          withAsterisk={false}
          label="Age"
          name="age"
          id="age"
          radius="md"
          value={form.values.age}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
          error={form.touched.age && form.errors.age ? `${form.errors.age}` : null}
        />

        <Divider label="Maintenance Info" labelPosition="center" />

        <DatePickerInput
          radius={"md"}
          required
          withAsterisk={false}
          name="purchase_date"
          id="purchase_date"
          label="Purchase Date"
          placeholder="Pick Date"
          onBlur={form.handleBlur}
          defaultValue={purchaseDate}
          onChange={(value) => {
            if (value) {
              setPurchaseDate(value);
              form.setValues((prev) => ({
                ...prev,
                purchase_date: DATE_FORMAT_YYYY_MM_DD(value),
              }));
            }
          }}
          error={
            form.touched.purchase_date && form.errors.purchase_date
              ? `${form.errors.purchase_date}`
              : null
          }
          icon={<IconCalendar size="1.2rem" stroke={1.5} color={colors.titleText} />}
        />
        <Group position="apart" grow align="flex-start">
          <DatePickerInput
            radius={"md"}
            required
            withAsterisk={false}
            name="rent_start_date"
            id="rent_start_date"
            label="Rent Start Date"
            onBlur={form.handleBlur}
            defaultValue={rentStartDate}
            onChange={(value) => {
              if (value) {
                setRentStartDate(value);
                form.setValues((prev) => ({
                  ...prev,
                  rent_start_date: DATE_FORMAT_YYYY_MM_DD(value),
                }));
              }
            }}
            error={
              form.touched.rent_start_date && form.errors.rent_start_date
                ? `${form.errors.rent_start_date}`
                : null
            }
            icon={<IconCalendar size="1.2rem" stroke={1.5} color={colors.titleText} />}
          />
          <DatePickerInput
            radius={"md"}
            required
            withAsterisk={false}
            name="rent_end_date"
            id="rent_end_date"
            label="Rent End Date"
            onBlur={form.handleBlur}
            defaultValue={rentEndDate}
            onChange={(value) => {
              if (value) {
                setRentEndDate(value);
                form.setValues((prev) => ({
                  ...prev,
                  rent_end_date: DATE_FORMAT_YYYY_MM_DD(value),
                }));
              }
            }}
            error={
              form.touched.rent_end_date && form.errors.rent_end_date
                ? `${form.errors.rent_end_date}`
                : null
            }
            icon={<IconCalendar size="1.2rem" stroke={1.5} color={colors.titleText} />}
          />
        </Group>
        <TextInput
          required
          withAsterisk={false}
          label="Serial No."
          name="serial_number"
          id="serial_number"
          radius="md"
          value={form.values.serial_number}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
          error={
            form.touched.serial_number && form.errors.serial_number
              ? `${form.errors.serial_number}`
              : null
          }
        />
        <TextInput
          required
          withAsterisk={false}
          label="Battery Serial Number"
          name="battery_serial_number"
          id="battery_serial_number"
          radius="md"
          value={form.values.battery_serial_number}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
          error={
            form.touched.battery_serial_number && form.errors.battery_serial_number
              ? `${form.errors.battery_serial_number}`
              : null
          }
        />
        <Select
          radius="md"
          searchable
          withinPortal
          label="Fuel Type"
          name="fuel_type_id"
          id="fuel_type_id"
          placeholder="Select Fuel Type"
          value={form.values.fuel_type_id}
          data={fuelTypeList}
          maxDropdownHeight={300}
          onBlur={form.handleBlur}
          nothingFound="Nothing found"
          onChange={(value) => {
            if (!value) return;
            form.setValues((prev) => ({
              ...prev,
              fuel_type_id: value,
            }));
          }}
          error={
            form.touched.fuel_type_id && form.errors.fuel_type_id
              ? `${form.errors.fuel_type_id}`
              : null
          }
          filter={(value, item) => item.value.toLowerCase().includes(value.toLowerCase().trim())}
        />
        <TextInput
          required
          withAsterisk={false}
          label="Fuel Capacity"
          name="fuel_capacity"
          id="fuel_capacity"
          radius="md"
          value={form.values.fuel_capacity}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
          error={
            form.touched.fuel_capacity && form.errors.fuel_capacity
              ? `${form.errors.fuel_capacity}`
              : null
          }
        />
        <Divider label="Insurance Info" labelPosition="center" />
        <Group position="apart" grow align="flex-start">
          <TextInput
            required
            withAsterisk={false}
            label="Insurance Company"
            name="insurance_company"
            id="insurance_company"
            radius="md"
            value={form.values.insurance_company}
            onChange={form.handleChange}
            onBlur={form.handleBlur}
            error={
              form.touched.insurance_company && form.errors.insurance_company
                ? `${form.errors.insurance_company}`
                : null
            }
          />
          <TextInput
            required
            withAsterisk={false}
            label="Insurance Number"
            name="insurance_number"
            id="insurance_number"
            radius="md"
            value={form.values.insurance_number}
            onChange={form.handleChange}
            onBlur={form.handleBlur}
            error={
              form.touched.insurance_number && form.errors.insurance_number
                ? `${form.errors.insurance_number}`
                : null
            }
          />
        </Group>
        <Group position="apart" grow align="flex-start">
          <TextInput
            required
            withAsterisk={false}
            label="Insurance Type"
            name="insurance_type"
            id="insurance_type"
            radius="md"
            value={form.values.insurance_type}
            onChange={form.handleChange}
            onBlur={form.handleBlur}
            error={
              form.touched.insurance_type && form.errors.insurance_type
                ? `${form.errors.insurance_type}`
                : null
            }
          />
          <DatePickerInput
            radius={"md"}
            required
            withAsterisk={false}
            name="insurance_expiry_date"
            id="insurance_expiry_date"
            label="Insurance Expiry Date"
            onBlur={form.handleBlur}
            defaultValue={insuranceExpiryDate}
            onChange={(value) => {
              if (value) {
                setInsuranceExpiryDate(value);
                form.setValues((prev) => ({
                  ...prev,
                  insurance_expiry_date: DATE_FORMAT_YYYY_MM_DD(value),
                }));
              }
            }}
            error={
              form.touched.rent_end_date && form.errors.rent_end_date
                ? `${form.errors.rent_end_date}`
                : null
            }
            icon={<IconCalendar size="1.2rem" stroke={1.5} color={colors.titleText} />}
          />
        </Group>
        <TextInput
          required
          withAsterisk={false}
          label="Insurance Company Contact No."
          name="insurance_company_contact"
          id="insurance_company_contact"
          radius="md"
          value={form.values.insurance_company_contact}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
          error={
            form.touched.insurance_company_contact && form.errors.insurance_company_contact
              ? `${form.errors.insurance_company_contact}`
              : null
          }
        />
        <Group position="right">
          <Button
            size="xs"
            radius={"md"}
            loading={isLoading}
            variant="filled"
            type="submit"
            onClick={() => form.handleSubmit()}
          >
            Update
          </Button>
        </Group>
      </Stack>
    </Card>
  );
};

export default UpdateVehicle;
