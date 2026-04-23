import React, { useState } from "react";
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
import { addContainer } from "@services";
import type { IAddContainerRequest } from "../../../../services/containers/types";
import { FormikHelpers, useFormik } from "formik";
import * as yup from "yup";
import { notify } from "@utility";
import { colors } from "@theme";
import { useAuthContext } from "@contexts";
import { DateTime } from "luxon";

interface OwnProps {
  opened: boolean;
  onClose: () => void;
  title: string;
  mode: "add" | "edit";
}

interface IForm extends Omit<IAddContainerRequest, "picture"> {
  picture?: string;
}
const schema: yup.ObjectSchema<IForm> = yup.object().shape({
  container_number: yup.string().required("Container Number is required"),
  size_code: yup.string().required("Size Code is required"),
  next_service_date: yup.string().required("Next Service Date is required"),
  tare_weight: yup.number().required("Tare Weight is required").min(0),
  max_load: yup.number().required("Max Load is required").min(0),
  gross_mass: yup.number().required("Gross Mass is required").min(0),
  cubic_capacity: yup.string().required("Cubic Capacity is required"),
  manufacture_name: yup.string().required("Manufacture Name is required"),
  manufacture_date: yup.string().required("Manufacture Date is required"),
  leasing_company: yup.string().required("Leasing Company is required"),
  container_type: yup.string().required("Container Type is required"),
  condition: yup.string().required("Condition is required"),
  picture: yup.string().optional(),
});

export const _AddVehicleModal: React.FC<OwnProps> = ({ onClose, opened, title, mode }) => {
  const { theme } = useStyles();
  const {
    state: { token },
  } = useAuthContext();
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [base64DataUri, setBase64DataUri] = React.useState<string>("");
  const [fileUri, setFileUri] = React.useState("");
  const [hasImage, setHasImage] = React.useState<boolean>(false); // eslint-disable-line @typescript-eslint/no-unused-vars
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [nextServiceDate, setNextServiceDate] = React.useState<Date | null>(new Date());
  const [manufactureDate, setManufactureDate] = React.useState<Date | null>(new Date());

  const [containerType] = useState([
    { label: 'Dry', value: 'Dry' },
    { label: 'Refrigerated', value: 'Refrigerated' },
    { label: 'Flat Rack', value: 'Flat Rack' },
    { label: 'Open Top', value: 'Open Top' },
    { label: 'Tank Container', value: 'Tank Container' },
  ]);

  const [conditionOptions] = useState([
    { label: 'Excellent', value: 'Excellent' },
    { label: 'Good', value: 'Good' },
    { label: 'Fair', value: 'Fair' },
    { label: 'Poor', value: 'Poor' },
  ]);

  const form = useFormik<IForm>({
    initialValues: {
      container_number: "",
      size_code: "",
      next_service_date: DateTime.now().toFormat("yyyy-MM-dd"),
      tare_weight: 0,
      max_load: 0,
      gross_mass: 0,
      cubic_capacity: "",
      manufacture_name: "",
      manufacture_date: DateTime.now().toFormat("yyyy-MM-dd"),
      leasing_company: "",
      container_type: "",
      condition: "",
      picture: undefined,
    },
    onSubmit: (values, helpers) => {
      if (mode === "add") {
        createContainer(values, helpers);
      }
    },
    validationSchema: schema,
  });

  const createContainer = (values: IForm, helpers: FormikHelpers<IForm>) => {
    setIsLoading(true);
    
    // Strip data URI prefix if present (e.g., "data:image/jpeg;base64,")
    let pictureData: string | undefined = undefined;
    if (base64DataUri) {
      // Remove the data URI prefix, keep only the base64 string
      const base64Match = base64DataUri.match(/^data:image\/[a-z]+;base64,(.+)$/);
      pictureData = base64Match ? base64Match[1] : base64DataUri;
    }
    
    const containerData: IAddContainerRequest = {
      container_number: values.container_number,
      size_code: values.size_code,
      next_service_date: values.next_service_date,
      tare_weight: values.tare_weight,
      max_load: values.max_load,
      gross_mass: values.gross_mass,
      cubic_capacity: values.cubic_capacity,
      manufacture_name: values.manufacture_name,
      manufacture_date: values.manufacture_date,
      leasing_company: values.leasing_company,
      container_type: values.container_type,
      condition: values.condition,
      picture: pictureData,
    };

    addContainer(token, containerData)
      .then((res) => {
        setIsLoading(false);
        console.log("✅ Container created:", res);
        notify("Container", res?.message || "Container created successfully", "success");
        helpers.resetForm();
        setBase64DataUri("");
        setFileUri("");
        setHasImage(false);
        setSelectedFile(null);
        onClose();
      })
      .catch((_err) => {
        setIsLoading(false);
        console.error("❌ Error creating container:", _err);
        notify("Container", "An error occurred while creating container", "error");
      });
  };

  const handleFileChange = (file: File) => {
    if (file === null) {
      notify("Image Upload", "Container image not uploaded", "error");
      setSelectedFile(null);
      setBase64DataUri("");
      setFileUri("");
      setHasImage(false);
      return;
    }
    setSelectedFile(file);
    setHasImage(true);
    
    // Compress and resize image to reduce payload size
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        // Create canvas to resize image
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 800;
        const MAX_HEIGHT = 800;
        let width = img.width;
        let height = img.height;

        // Calculate new dimensions
        if (width > height) {
          if (width > MAX_WIDTH) {
            height = (height * MAX_WIDTH) / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width = (width * MAX_HEIGHT) / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          // Convert to base64 with compression (0.8 quality)
          const compressedDataUri = canvas.toDataURL("image/jpeg", 0.8);
          setBase64DataUri(compressedDataUri);
        }
      };
      img.src = e?.target?.result as string;
    };
    reader.readAsDataURL(file);
    const fileUri = URL.createObjectURL(file);
    setFileUri(fileUri);
  };
  return (
    <Modal
      opened={opened}
      onClose={() => {
        onClose();
        form.resetForm();
      }}
      title={title}
      radius="md"
      size={"md"}
      withinPortal
      withOverlay
      overlayProps={modalOverlayPropsHelper(theme)}
    >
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
                  <ActionIcon radius="md" variant="filled" color={theme.primaryColor} {...props}>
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
        <Divider label="Container Info" labelPosition="center" />
        <Group position="apart" grow align="flex-start">
          <TextInput
            required
            withAsterisk={false}
            label="Container No."
            name="container_number"
            id="container_number"
            radius="md"
            value={form.values.container_number}
            onChange={form.handleChange}
            onBlur={form.handleBlur}
            error={form.touched.container_number && form.errors.container_number ? `${form.errors.container_number}` : null}
          />
          <TextInput
            required
            withAsterisk={false}
            label="Size Code"
            name="size_code"
            id="size_code"
            radius="md"
            value={form.values.size_code}
            onChange={form.handleChange}
            onBlur={form.handleBlur}
            error={form.touched.size_code && form.errors.size_code ? `${form.errors.size_code}` : null}
          />
        </Group>
        <Group position="apart" grow align="flex-start">
          <DatePickerInput
            radius={"md"}
            required
            withAsterisk={false}
            name="next_service_date"
            id="next_service_date"
            label="Next Service Date"
            placeholder="Pick Date"
            onBlur={form.handleBlur}
            value={nextServiceDate}
            onChange={(value) => {
              setNextServiceDate(value);
              if (value) {
                form.setValues((prev) => ({
                  ...prev,
                  next_service_date: DATE_FORMAT_YYYY_MM_DD(value),
                }));
              }
            }}
            error={
              form.touched.next_service_date && form.errors.next_service_date
                ? `${form.errors.next_service_date}`
                : null
            }
            icon={<IconCalendar size="1.2rem" stroke={1.5} color={colors.titleText} />}
          />
          <TextInput
            required
            withAsterisk={false}
            label="Tare Weight (kg)"
            name="tare_weight"
            id="tare_weight"
            type="number"
            radius="md"
            value={form.values.tare_weight}
            onChange={(e) => {
              const value = parseFloat(e.target.value) || 0;
              form.setFieldValue("tare_weight", value);
            }}
            onBlur={form.handleBlur}
            error={form.touched.tare_weight && form.errors.tare_weight ? `${form.errors.tare_weight}` : null}
          />
        </Group>
        <Group position="apart" grow align="flex-start">
          <TextInput
            required
            withAsterisk={false}
            label="Max Load (kg)"
            name="max_load"
            id="max_load"
            type="number"
            radius="md"
            value={form.values.max_load}
            onChange={(e) => {
              const value = parseFloat(e.target.value) || 0;
              form.setFieldValue("max_load", value);
            }}
            onBlur={form.handleBlur}
            error={form.touched.max_load && form.errors.max_load ? `${form.errors.max_load}` : null}
          />
          <TextInput
            required
            withAsterisk={false}
            label="Gross Mass (kg)"
            name="gross_mass"
            id="gross_mass"
            type="number"
            radius="md"
            value={form.values.gross_mass}
            onChange={(e) => {
              const value = parseFloat(e.target.value) || 0;
              form.setFieldValue("gross_mass", value);
            }}
            onBlur={form.handleBlur}
            error={form.touched.gross_mass && form.errors.gross_mass ? `${form.errors.gross_mass}` : null}
          />
        </Group>
        <TextInput
          required
          withAsterisk={false}
          label="Cubic Capacity"
          name="cubic_capacity"
          id="cubic_capacity"
          radius="md"
          value={form.values.cubic_capacity}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
          error={form.touched.cubic_capacity && form.errors.cubic_capacity ? `${form.errors.cubic_capacity}` : null}
        />

        <Divider label="Manufacture Info" labelPosition="center" />

        <Group position="apart" grow align="flex-start">
          <TextInput
            required
            withAsterisk={false}
            label="Manufacture Name"
            name="manufacture_name"
            id="manufacture_name"
            radius="md"
            value={form.values.manufacture_name}
            onChange={form.handleChange}
            onBlur={form.handleBlur}
            error={form.touched.manufacture_name && form.errors.manufacture_name ? `${form.errors.manufacture_name}` : null}
          />
          <DatePickerInput
            radius={"md"}
            required
            withAsterisk={false}
            name="manufacture_date"
            id="manufacture_date"
            label="Manufacture Date"
            placeholder="Pick Date"
            onBlur={form.handleBlur}
            value={manufactureDate}
            onChange={(value) => {
              setManufactureDate(value);
              if (value) {
                form.setValues((prev) => ({
                  ...prev,
                  manufacture_date: DATE_FORMAT_YYYY_MM_DD(value),
                }));
              }
            }}
            error={
              form.touched.manufacture_date && form.errors.manufacture_date
                ? `${form.errors.manufacture_date}`
                : null
            }
            icon={<IconCalendar size="1.2rem" stroke={1.5} color={colors.titleText} />}
          />
        </Group>

        <TextInput
          required
          withAsterisk={false}
          label="Leasing Company"
          name="leasing_company"
          id="leasing_company"
          radius="md"
          value={form.values.leasing_company}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
          error={form.touched.leasing_company && form.errors.leasing_company ? `${form.errors.leasing_company}` : null}
        />
        <Select
          radius="md"
          searchable
          withinPortal
          label="Container Type"
          name="container_type"
          id="container_type"
          placeholder="Select Container Type"
          value={form.values.container_type}
          data={containerType}
          maxDropdownHeight={300}
          onBlur={form.handleBlur}
          nothingFound="Nothing found"
          onChange={(value) => {
            if (!value) return;
            form.setValues((prev) => ({
              ...prev,
              container_type: value,
            }));
          }}
          error={
            form.touched.container_type && form.errors.container_type
              ? `${form.errors.container_type}`
              : null
          }
          filter={(value, item) => item.value.toLowerCase().includes(value.toLowerCase().trim())}
        />
        <Select
          radius="md"
          searchable
          withinPortal
          label="Condition"
          name="condition"
          id="condition"
          placeholder="Select Condition"
          value={form.values.condition}
          data={conditionOptions}
          maxDropdownHeight={300}
          onBlur={form.handleBlur}
          nothingFound="Nothing found"
          onChange={(value) => {
            if (!value) return;
            form.setValues((prev) => ({
              ...prev,
              condition: value,
            }));
          }}
          error={
            form.touched.condition && form.errors.condition
              ? `${form.errors.condition}`
              : null
          }
          filter={(value, item) => item.value.toLowerCase().includes(value.toLowerCase().trim())}
        />
        {/* <TextInput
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
        /> */}

        {/* <Divider label="Maintenance Info" labelPosition="center" />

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
        </Group> */}
        {/* <TextInput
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
        /> */}
        {/* <Select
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
        /> */}
        {/* <Divider label="Insurance Info" labelPosition="center" />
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
        /> */}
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
