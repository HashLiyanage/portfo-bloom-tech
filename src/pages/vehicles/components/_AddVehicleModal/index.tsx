import React from "react";
import { useStyles } from "./styles";
import {
  ActionIcon,
  Avatar,
  Button,
  FileButton,
  Flex,
  Group,
  Modal,
  Stack,
  TextInput,
  Text,
  rem,
  Divider,
  Select,
} from "@mantine/core";
import { DatePickerInput } from "@mantine/dates";
import { IconCalendar, IconUpload } from "@tabler/icons-react";
import { DATE_FORMAT_YYYY_MM_DD, modalOverlayPropsHelper } from "@helpers";
import { addVehicle, getFuelTypes, uploadVehicleImage } from "@services";
import { FormikHelpers, useFormik } from "formik";
import * as yup from "yup";
import { notify } from "@utility";
import { colors } from "@theme";
import { useAuthContext } from "@contexts";
import { DateTime } from "luxon";
import { mapMarkers } from "@map-markers";

interface OwnProps {
  opened: boolean;
  onClose: () => void;
  title: string;
  mode: "add" | "edit";
}

interface IForm extends Omit<
  AddVehicleRequest,
  "device_id" | "fuel_type_id" | "picture"
> {
  sim_no: string;
  IMEI: string;
  fuel_type_id: string;
  insurance_company_contact: string;
}
const schema: yup.ObjectSchema<IForm> = yup.object().shape({
  sim_no: yup.string().default(""),
  IMEI: yup.string().default(""),
  reg_no: yup.string().required("Registration Number is required"),
  color: yup.string().required("Color is required"),
  make: yup.string().required("Make is required"),
  model: yup.string().required("Model is required"),
  year: yup.number().required("Manufacture Year is required"),
  mileage: yup.string().required("Mileage is required"),
  age: yup.string().required("Age is required"),
  purchase_date: yup.string().required("Purchase Date is required"),
  rent_start_date: yup.string().required("Rent start date is required"),
  rent_end_date: yup.string().required("Rent end date is required"),
  serial_number: yup.string().required("Serial number is required"),
  battery_serial_number: yup
    .string()
    .required("Battery serial number is required"),
  fuel_type_id: yup.string().required("Fuel type is required"),
  fuel_capacity: yup.string().required("Fuel capacity is required"),
  insurance_company: yup.string().required("Insurance company is required"),
  insurance_company_contact: yup
    .string()
    .required("Insurance company contact is required"),
  insurance_number: yup.string().required("Insurance number is required"),
  insurance_type: yup.string().required("Insurance type is required"),
  insurance_expiry_date: yup
    .string()
    .required("Insurance expiry date is required"),
  icon: yup.string().required("Icon is required"),
});

export const _AddVehicleModal: React.FC<OwnProps> = ({
  onClose,
  opened,
  title,
  mode,
}) => {
  const { theme } = useStyles();
  const {
    state: { token },
  } = useAuthContext();
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [fileUri, setFileUri] = React.useState("");
  const [_hasImage, setHasImage] = React.useState<boolean>(false);
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [isImageUploading, setIsImageUploading] = React.useState(false);
  const [purchaseDate, setPurchaseDate] = React.useState(new Date());
  const [rentStartDate, setRentStartDate] = React.useState(new Date());
  const [rentEndDate, setRentEndDate] = React.useState(new Date());
  const [insuranceExpiryDate, setInsuranceExpiryDate] = React.useState(
    new Date(),
  );
  const [fuelTypeList, setFuelTypeList] = React.useState<
    { label: string; value: string }[]
  >([]);

  const getReadableError = (message: unknown): string => {
    if (typeof message === "string") return message;
    if (!message || typeof message !== "object") return "An error occurred";

    const msg = message as {
      message?: string;
      parent?: { sqlMessage?: string };
      original?: { sqlMessage?: string };
    };

    return (
      msg.parent?.sqlMessage ||
      msg.original?.sqlMessage ||
      msg.message ||
      "An error occurred"
    );
  };

  const form = useFormik<IForm>({
    initialValues: {
      sim_no: "",
      IMEI: "",
      reg_no: "",
      color: "",
      make: "",
      model: "",
      year: 0,
      mileage: "0",
      age: "0",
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
      insurance_expiry_date: DateTime.now().toFormat("yyyy-MM-dd"),
      insurance_company_contact: "",
      icon: mapMarkers["marker-pin"].name,
    },
    onSubmit: (values, helpers) => {
      console.log("Submitting values:::", values);
      // return;
      if (mode === "add") {
        createVehicle(values, helpers);
      }
    },
    validationSchema: schema,
  });

  const createVehicle = (values: IForm, helpers: FormikHelpers<IForm>) => {
    if (!token) {
      notify("Create Truck", "Authentication required", "error");
      return;
    }

    console.log("🔄 Creating truck with data:", values);
    setIsLoading(true);

    const vehicleData: AddVehicleRequest = {
      device_id: 0,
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
      ...(fileUri && { picture: fileUri }),
    };

    console.log("📤 Sending create request:", vehicleData);

    addVehicle(token, vehicleData)
      .then((res) => {
        console.log("✅ Vehicle created:", res);
        if (res.success) {
          notify(
            "Add Truck",
            res.message || "Truck created successfully",
            "success",
          );
          helpers.resetForm();
          setSelectedFile(null);
          setFileUri("");
          setHasImage(false);
          onClose();
        } else {
          const errorMessage = getReadableError(res.message);
          console.error("❌ Truck create rejected:", res.message);
          notify(
            "Add Truck",
            errorMessage || "Failed to create truck",
            "error",
          );
        }
      })
      .catch((_err) => {
        console.error("❌ Error creating truck:", _err);
        const error = _err as {
          response?: {
            data?: {
              message?: unknown;
            };
          };
        };
        notify(
          "Add Truck",
          getReadableError(error?.response?.data?.message) ||
            "An error occurred!",
          "error",
        );
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const handleFileChange = async (file: File) => {
    if (file === null) {
      notify("Image Upload", "Truck image not uploaded", "error");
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
      notify("Image Upload", "Truck image uploaded successfully", "success");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to upload image";
      notify("Image Upload", message, "error");
      setSelectedFile(null);
      setFileUri("");
      setHasImage(false);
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
  console.log(form.errors);
  return (
    <Modal
      opened={opened}
      onClose={() => {
        onClose();
        form.resetForm();
        setSelectedFile(null);
        setFileUri("");
        setHasImage(false);
      }}
      title={title}
      radius="md"
      size={"md"}
      withinPortal
      withOverlay
      overlayProps={modalOverlayPropsHelper(theme)}
    >
      <Stack spacing={"xs"}>
        <Flex direction={"row"} justify={"center"}>
          {fileUri ?
            <Avatar src={fileUri} radius={rem(250)} size={rem(170)} />
          : <Avatar src={"/user.png"} radius={rem(250)} size={rem(170)} />}
          <Flex direction="column" justify={"space-between"} align="flex-end">
            <Flex direction="column" justify={"flex-start"} align="flex-end">
              <FileButton
                onChange={handleFileChange}
                accept="image/png,image/jpeg"
              >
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
            </Flex>
          </Flex>
        </Flex>
        <Divider label="Truck Info" labelPosition="center" />
        {/* <Group position="apart" grow align="flex-start">
          <TextInput
            required
            withAsterisk={false}
            label="BlackBox IMEI No."
            name="IMEI"
            id="IMEI"
            radius="md"
            value={form.values.IMEI}
            onChange={form.handleChange}
            onBlur={form.handleBlur}
            error={form.touched.IMEI && form.errors.IMEI ? `${form.errors.IMEI}` : null}
          />
          <TextInput
            required
            withAsterisk={false}
            label="Sim No."
            name="sim_no"
            id="sim_no"
            radius="md"
            value={form.values.sim_no}
            onChange={form.handleChange}
            onBlur={form.handleBlur}
            error={form.touched.sim_no && form.errors.sim_no ? `${form.errors.sim_no}` : null}
          />
        </Group> */}
        {/* <Divider label="General Info" labelPosition="center" /> */}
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
          error={
            form.touched.reg_no && form.errors.reg_no ?
              `${form.errors.reg_no}`
            : null
          }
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
          error={
            form.touched.color && form.errors.color ?
              `${form.errors.color}`
            : null
          }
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
          error={
            form.touched.make && form.errors.make ? `${form.errors.make}` : null
          }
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
          error={
            form.touched.model && form.errors.model ?
              `${form.errors.model}`
            : null
          }
        />
        <TextInput
          required
          type="number"
          withAsterisk={false}
          label="Year"
          name="year"
          id="year"
          radius="md"
          value={form.values.year}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
          error={
            form.touched.year && form.errors.year ? `${form.errors.year}` : null
          }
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
          error={
            form.touched.mileage && form.errors.mileage ?
              `${form.errors.mileage}`
            : null
          }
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
          error={
            form.touched.age && form.errors.age ? `${form.errors.age}` : null
          }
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
            form.touched.purchase_date && form.errors.purchase_date ?
              `${form.errors.purchase_date}`
            : null
          }
          icon={
            <IconCalendar size="1.2rem" stroke={1.5} color={colors.titleText} />
          }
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
              form.touched.rent_start_date && form.errors.rent_start_date ?
                `${form.errors.rent_start_date}`
              : null
            }
            icon={
              <IconCalendar
                size="1.2rem"
                stroke={1.5}
                color={colors.titleText}
              />
            }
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
              form.touched.rent_end_date && form.errors.rent_end_date ?
                `${form.errors.rent_end_date}`
              : null
            }
            icon={
              <IconCalendar
                size="1.2rem"
                stroke={1.5}
                color={colors.titleText}
              />
            }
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
            form.touched.serial_number && form.errors.serial_number ?
              `${form.errors.serial_number}`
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
            (
              form.touched.battery_serial_number &&
              form.errors.battery_serial_number
            ) ?
              `${form.errors.battery_serial_number}`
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
            form.touched.fuel_type_id && form.errors.fuel_type_id ?
              `${form.errors.fuel_type_id}`
            : null
          }
          filter={(value, item) =>
            item.value.toLowerCase().includes(value.toLowerCase().trim())
          }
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
            form.touched.fuel_capacity && form.errors.fuel_capacity ?
              `${form.errors.fuel_capacity}`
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
              form.touched.insurance_company && form.errors.insurance_company ?
                `${form.errors.insurance_company}`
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
              form.touched.insurance_number && form.errors.insurance_number ?
                `${form.errors.insurance_number}`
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
              form.touched.insurance_type && form.errors.insurance_type ?
                `${form.errors.insurance_type}`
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
              (
                form.touched.insurance_expiry_date &&
                form.errors.insurance_expiry_date
              ) ?
                `${form.errors.insurance_expiry_date}`
              : null
            }
            icon={
              <IconCalendar
                size="1.2rem"
                stroke={1.5}
                color={colors.titleText}
              />
            }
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
            (
              form.touched.insurance_company_contact &&
              form.errors.insurance_company_contact
            ) ?
              `${form.errors.insurance_company_contact}`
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
            {mode === "add" ? "Add" : "Update"}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
};
