import React, { useState } from "react";
import {
  Container,
  Paper,
  Title,
  Text,
  TextInput,
  Button,
  Stack,
  Select,
  Radio,
  Group,
  Center,
  Image,
  rem,
} from "@mantine/core";
import { DateTimePicker } from "@mantine/dates";
import { useFormik } from "formik";
import * as yup from "yup";
import { createTask, createOrGetCustomer } from "@services";
import { useAuthContext } from "@contexts";
import { notify } from "@utility";
import { useNavigate } from "react-router-dom";
import { routes } from "@routes";
import { DateTime } from "luxon";
import { IconCheck } from "@tabler/icons-react";

interface IForm {
  // Customer information
  company: string;
  company_address: string;
  company_contact_person: string;
  company_website: string;
  email: string;
  phone: string;
  service_request_type: "Export" | "Import";
  // Task type
  job_type: "pickup" | "dropoff";
  // Pickup details (optional based on job_type)
  pickup_company_port_name?: string;
  pickup_phone?: string;
  pickup_contact_person?: string;
  pickup_location_address?: string;
  pickup_latitude?: string;
  pickup_longitude?: string;
  pickup_suggested_datetime?: string;
  // Dropoff details (optional based on job_type)
  dropoff_company_port_name?: string;
  dropoff_phone?: string;
  dropoff_contact_person?: string;
  dropoff_location_address?: string;
  dropoff_latitude?: string;
  dropoff_longitude?: string;
  dropoff_suggested_datetime?: string;
  // Container details
  container_number: string;
  container_type: string;
  container_size: string;
  container_year: number;
}

const schema: yup.ObjectSchema<IForm> = yup.object().shape({
  // Customer Information Validation
  company: yup
    .string()
    .trim()
    .required("Company name is required")
    .min(2, "Company name must be at least 2 characters")
    .max(100, "Company name must not exceed 100 characters")
    .matches(
      /^[a-zA-Z0-9\s\-&.,'()]+$/,
      "Company name contains invalid characters",
    ),

  company_address: yup
    .string()
    .trim()
    .required("Company address is required")
    .min(5, "Company address must be at least 5 characters")
    .max(255, "Company address must not exceed 255 characters"),

  company_contact_person: yup
    .string()
    .trim()
    .required("Contact person is required")
    .min(2, "Contact person must be at least 2 characters")
    .max(100, "Contact person must not exceed 100 characters")
    .matches(/^[a-zA-Z\s\-'.]+$/, "Contact person contains invalid characters"),

  company_website: yup
    .string()
    .trim()
    .required("Company website is required")
    .test("is-valid-website", "Please enter a valid website URL", (value) => {
      if (!value) return false;
      const hasProtocol = /^https?:\/\//i.test(value);
      const website = hasProtocol ? value : `https://${value}`;
      try {
        const parsed = new URL(website);
        return !!parsed.hostname;
      } catch {
        return false;
      }
    }),

  email: yup
    .string()
    .trim()
    .required("Email address is required")
    .email("Please enter a valid email address")
    .max(255, "Email address must not exceed 255 characters"),

  phone: yup
    .string()
    .trim()
    .required("Phone number is required")
    .matches(/^[\d\s\-\+\(\)]+$/, "Phone number contains invalid characters")
    .min(7, "Phone number must be at least 7 digits")
    .max(20, "Phone number must not exceed 20 characters"),

  service_request_type: yup
    .string()
    .oneOf(["Export", "Import"], "Please select a valid service request type")
    .required("Service request type is required"),

  // Task Type Validation
  job_type: yup
    .string()
    .oneOf(["pickup", "dropoff"], "Please select a valid task type")
    .required("Task type is required"),

  // Pickup Fields Validation
  pickup_location_address: yup
    .string()
    .trim()
    .required("Pickup address is required")
    .min(5, "Pickup address must be at least 5 characters")
    .max(255, "Pickup address must not exceed 255 characters"),

  pickup_company_port_name: yup
    .string()
    .trim()
    .required("Pickup company/port name is required")
    .min(2, "Pickup company/port name must be at least 2 characters")
    .max(150, "Pickup company/port name must not exceed 150 characters"),

  pickup_phone: yup
    .string()
    .trim()
    .required("Pickup phone is required")
    .matches(/^[\d\s\-\+\(\)]+$/, "Pickup phone contains invalid characters")
    .min(7, "Pickup phone must be at least 7 digits")
    .max(20, "Pickup phone must not exceed 20 characters"),

  pickup_contact_person: yup
    .string()
    .trim()
    .optional()
    .max(100, "Pickup contact person must not exceed 100 characters")
    .matches(
      /^[a-zA-Z\s\-'.]*$/,
      "Pickup contact person contains invalid characters",
    ),

  pickup_latitude: yup
    .string()
    .trim()
    .required("Pickup latitude is required")
    .test(
      "is-valid-latitude",
      "Latitude must be between -90 and 90",
      (value) => {
        if (!value) return false;
        const num = parseFloat(value);
        return !isNaN(num) && num >= -90 && num <= 90;
      },
    )
    .test("is-number", "Latitude must be a valid number", (value) => {
      if (!value) return false;
      return !isNaN(parseFloat(value));
    }),

  pickup_longitude: yup
    .string()
    .trim()
    .required("Pickup longitude is required")
    .test(
      "is-valid-longitude",
      "Longitude must be between -180 and 180",
      (value) => {
        if (!value) return false;
        const num = parseFloat(value);
        return !isNaN(num) && num >= -180 && num <= 180;
      },
    )
    .test("is-number", "Longitude must be a valid number", (value) => {
      if (!value) return false;
      return !isNaN(parseFloat(value));
    }),

  pickup_suggested_datetime: yup
    .string()
    .required("Pickup date and time is required")
    .test(
      "is-valid-date",
      "Please select a valid pickup date and time",
      (value) => {
        if (!value) return false;
        const date = new Date(value);
        return !isNaN(date.getTime());
      },
    )
    .test("is-future-date", "Pickup date must be in the future", (value) => {
      if (!value) return false;
      const date = new Date(value);
      return date > new Date();
    }),

  // Dropoff Fields Validation
  dropoff_location_address: yup
    .string()
    .trim()
    .required("Dropoff address is required")
    .min(5, "Dropoff address must be at least 5 characters")
    .max(255, "Dropoff address must not exceed 255 characters"),

  dropoff_company_port_name: yup
    .string()
    .trim()
    .required("Dropoff company/port name is required")
    .min(2, "Dropoff company/port name must be at least 2 characters")
    .max(150, "Dropoff company/port name must not exceed 150 characters"),

  dropoff_phone: yup
    .string()
    .trim()
    .required("Dropoff phone is required")
    .matches(/^[\d\s\-\+\(\)]+$/, "Dropoff phone contains invalid characters")
    .min(7, "Dropoff phone must be at least 7 digits")
    .max(20, "Dropoff phone must not exceed 20 characters"),

  dropoff_contact_person: yup
    .string()
    .trim()
    .optional()
    .max(100, "Dropoff contact person must not exceed 100 characters")
    .matches(
      /^[a-zA-Z\s\-'.]*$/,
      "Dropoff contact person contains invalid characters",
    ),

  dropoff_latitude: yup
    .string()
    .trim()
    .required("Dropoff latitude is required")
    .test(
      "is-valid-latitude",
      "Latitude must be between -90 and 90",
      (value) => {
        if (!value) return false;
        const num = parseFloat(value);
        return !isNaN(num) && num >= -90 && num <= 90;
      },
    )
    .test("is-number", "Latitude must be a valid number", (value) => {
      if (!value) return false;
      return !isNaN(parseFloat(value));
    }),

  dropoff_longitude: yup
    .string()
    .trim()
    .required("Dropoff longitude is required")
    .test(
      "is-valid-longitude",
      "Longitude must be between -180 and 180",
      (value) => {
        if (!value) return false;
        const num = parseFloat(value);
        return !isNaN(num) && num >= -180 && num <= 180;
      },
    )
    .test("is-number", "Longitude must be a valid number", (value) => {
      if (!value) return false;
      return !isNaN(parseFloat(value));
    }),

  dropoff_suggested_datetime: yup
    .string()
    .required("Dropoff date and time is required")
    .test(
      "is-valid-date",
      "Please select a valid dropoff date and time",
      (value) => {
        if (!value) return false;
        const date = new Date(value);
        return !isNaN(date.getTime());
      },
    )
    .test("is-future-date", "Dropoff date must be in the future", (value) => {
      if (!value) return false;
      const date = new Date(value);
      return date > new Date();
    }),

  // Container Details Validation
  container_number: yup
    .string()
    .trim()
    .required("Container number is required")
    .min(3, "Container number must be at least 3 characters")
    .max(50, "Container number must not exceed 50 characters")
    .matches(
      /^[A-Z0-9\-]+$/,
      "Container number can only contain uppercase letters, numbers, and hyphens",
    ),

  container_type: yup
    .string()
    .oneOf(
      ["Dry", "Cold storage"],
      "Container type must be either 'Dry' or 'Cold storage'",
    )
    .required("Container type is required"),

  container_size: yup
    .string()
    .oneOf(["20", "40", "80"], "Container size must be 20, 40, or 80")
    .required("Container size is required"),

  container_year: yup
    .number()
    .typeError("Container year must be a number")
    .required("Container year is required")
    .integer("Container year must be a whole number")
    .min(1900, "Container year must be 1900 or later")
    .max(
      new Date().getFullYear(),
      `Container year cannot be greater than ${new Date().getFullYear()}`,
    ),
});

const PublicOrder: React.FC = () => {
  const navigate = useNavigate();
  const {
    state: { token },
  } = useAuthContext();
  const [isLoading, setIsLoading] = useState(false);
  const [pickupDate, setPickupDate] = useState<Date | null>(new Date());
  const [dropoffDate, setDropoffDate] = useState<Date | null>(new Date());
  const [success, setSuccess] = useState(false);

  const jobTypeOptions = [
    { value: "pickup", label: "Collection" },
    { value: "dropoff", label: "Delivery" },
  ];

  const serviceRequestTypeOptions = [
    { value: "Export", label: "Export" },
    { value: "Import", label: "Import" },
  ];

  const containerTypeOptions = [
    { value: "Dry", label: "Dry" },
    { value: "Cold storage", label: "Cold storage" },
  ];

  const containerSizeOptions = [
    { value: "20", label: "20ft" },
    { value: "40", label: "40ft" },
    { value: "80", label: "80ft" },
  ];

  const form = useFormik<IForm>({
    initialValues: {
      company: "",
      company_address: "",
      company_contact_person: "",
      company_website: "",
      email: "",
      phone: "",
      service_request_type: "Export",
      job_type: "pickup",
      pickup_company_port_name: "",
      pickup_phone: "",
      pickup_contact_person: "",
      pickup_location_address: "",
      pickup_latitude: "",
      pickup_longitude: "",
      pickup_suggested_datetime: DateTime.now().toISO() || "",
      dropoff_company_port_name: "",
      dropoff_phone: "",
      dropoff_contact_person: "",
      dropoff_location_address: "",
      dropoff_latitude: "",
      dropoff_longitude: "",
      dropoff_suggested_datetime: DateTime.now().toISO() || "",
      container_number: "",
      container_type: "",
      container_size: "",
      container_year: new Date().getFullYear(),
    },
    validationSchema: schema,
    validateOnBlur: true,
    validateOnChange: true,
    onSubmit: (values) => {
      handleSubmit(values);
    },
  });

  const handleSubmit = async (values: IForm) => {
    setIsLoading(true);
    try {
      // Step 1: Create or get customer first to obtain customer_id
      let customerId: number;
      try {
        customerId = await createOrGetCustomer({
          company: values.company,
          email: values.email,
          phone: values.phone,
          address: values.company_address,
          contact_person: values.company_contact_person,
          website: values.company_website,
        });
        console.log("✅ Customer ID obtained:", customerId);
      } catch (customerError: any) {
        console.error("❌ Error creating/getting customer:", customerError);
        notify(
          "Order Failed",
          customerError?.message ||
            "Failed to create customer. Please check if customer endpoints are available.",
          "error",
        );
        setIsLoading(false);
        return;
      }

      // Step 2: Build request payload based on job_type
      const requestPayload: any = {
        customer_id: customerId,
        job_type: values.job_type,
        service_request_type: values.service_request_type,
        container_number: values.container_number || null,
        container_type: values.container_type || null,
        container_size: values.container_size || null,
        container_year: values.container_year || null,
      };

      // Helper function to convert and validate coordinates
      const parseCoordinate = (
        value: string | undefined,
        type: "latitude" | "longitude",
      ): number | null => {
        if (!value || value.trim() === "") return null;
        const num = parseFloat(value);
        if (isNaN(num)) return null;

        // Validate latitude: -90 to 90
        if (type === "latitude" && (num < -90 || num > 90)) {
          console.warn(`Invalid latitude: ${num}. Must be between -90 and 90.`);
          return null;
        }

        // Validate longitude: -180 to 180
        if (type === "longitude" && (num < -180 || num > 180)) {
          console.warn(
            `Invalid longitude: ${num}. Must be between -180 and 180.`,
          );
          return null;
        }

        return num;
      };

      requestPayload.pickup_company_port_name =
        values.pickup_company_port_name || null;
      requestPayload.pickup_phone = values.pickup_phone || null;
      requestPayload.pickup_contact_person =
        values.pickup_contact_person || null;
      requestPayload.pickup_location_address =
        values.pickup_location_address || null;
      requestPayload.pickup_latitude = parseCoordinate(
        values.pickup_latitude,
        "latitude",
      );
      requestPayload.pickup_longitude = parseCoordinate(
        values.pickup_longitude,
        "longitude",
      );
      requestPayload.pickup_suggested_datetime =
        values.pickup_suggested_datetime || null;

      requestPayload.dropoff_company_port_name =
        values.dropoff_company_port_name || null;
      requestPayload.dropoff_phone = values.dropoff_phone || null;
      requestPayload.dropoff_contact_person =
        values.dropoff_contact_person || null;
      requestPayload.dropoff_location_address =
        values.dropoff_location_address || null;
      requestPayload.dropoff_latitude = parseCoordinate(
        values.dropoff_latitude,
        "latitude",
      );
      requestPayload.dropoff_longitude = parseCoordinate(
        values.dropoff_longitude,
        "longitude",
      );
      requestPayload.dropoff_suggested_datetime =
        values.dropoff_suggested_datetime || null;

      console.log("📤 Sending task creation request:", requestPayload);
      const response = await createTask(requestPayload, token);

      if (response.success) {
        setSuccess(true);
        notify(
          "Order Submitted",
          response.message || "Your order has been submitted successfully!",
          "success",
        );
        // Clear form after successful submission
        form.resetForm();
        setPickupDate(new Date());
        setDropoffDate(new Date());
        setTimeout(() => {
          navigate(routes.public.myTasks);
        }, 2000);
      } else {
        notify(
          "Order Failed",
          response.message || "Failed to submit order. Please try again.",
          "error",
        );
      }
    } catch (error: any) {
      console.error("Error submitting order:", error);
      // Show detailed error message from backend
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "An error occurred. Please try again.";
      notify("Order Failed", errorMessage, "error");
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    if (pickupDate) {
      form.setFieldValue(
        "pickup_suggested_datetime",
        DateTime.fromJSDate(pickupDate).toISO() || "",
      );
    }
  }, [pickupDate]);

  React.useEffect(() => {
    if (dropoffDate) {
      form.setFieldValue(
        "dropoff_suggested_datetime",
        DateTime.fromJSDate(dropoffDate).toISO() || "",
      );
    }
  }, [dropoffDate]);

  if (success) {
    return (
      <Container size="sm" py={rem(40)}>
        <Paper shadow="md" p={rem(30)} radius="md">
          <Stack align="center" spacing="md">
            <IconCheck size={48} color="green" />
            <Title order={2}>Order Submitted Successfully!</Title>
            <Text>
              Your order has been submitted. You will be redirected to view your
              tasks.
            </Text>
          </Stack>
        </Paper>
      </Container>
    );
  }

  return (
    <Container size="md" py={rem(40)}>
      <Paper shadow="md" p={rem(30)} radius="md">
        <Stack spacing="lg">
          <Center>
            <Image
              src={"https://faisalimtiaz.com/truckimages/greenlogo1.png"}
              height={120}
              width={200}
              fit="contain"
            />
          </Center>
          <Title order={2} align="center">
            Request Service
          </Title>
          <Text size="sm" color="dimmed" align="center">
            Fill out the form below to request collection and delivery service
            details
          </Text>

          <form onSubmit={form.handleSubmit}>
            <Stack spacing="md">
              {/* Company Information */}
              <Title order={4}>Company Information</Title>
              <TextInput
                label="Company Name"
                placeholder="Enter your company name"
                required
                {...form.getFieldProps("company")}
                error={form.touched.company && form.errors.company}
              />
              <TextInput
                label="Email"
                type="email"
                placeholder="Enter your email"
                required
                {...form.getFieldProps("email")}
                error={form.touched.email && form.errors.email}
              />
              <TextInput
                label="Phone Number"
                placeholder="Enter your phone number"
                required
                {...form.getFieldProps("phone")}
                error={form.touched.phone && form.errors.phone}
              />
              <TextInput
                label="Company Address"
                placeholder="Enter your company address"
                required
                {...form.getFieldProps("company_address")}
                error={
                  form.touched.company_address && form.errors.company_address
                }
              />
              <Group grow>
                <TextInput
                  label="Contact Person"
                  placeholder="Enter contact person name"
                  required
                  {...form.getFieldProps("company_contact_person")}
                  error={
                    form.touched.company_contact_person &&
                    form.errors.company_contact_person
                  }
                />
                <TextInput
                  label="Website"
                  placeholder="e.g., www.company.com"
                  required
                  {...form.getFieldProps("company_website")}
                  error={
                    form.touched.company_website && form.errors.company_website
                  }
                />
              </Group>

              <Select
                label="Service Request Type"
                placeholder="Select request type"
                required
                data={serviceRequestTypeOptions}
                value={form.values.service_request_type}
                onChange={(value) =>
                  form.setFieldValue(
                    "service_request_type",
                    (value as "Export" | "Import") || "Export",
                  )
                }
                error={
                  form.touched.service_request_type &&
                  form.errors.service_request_type
                }
              />

              <Radio.Group
                label="Collection or Delivery"
                description="Choose one option under your selected service request type"
                value={form.values.job_type}
                onChange={(value) =>
                  form.setFieldValue("job_type", value as "pickup" | "dropoff")
                }
                error={form.touched.job_type && form.errors.job_type}
                withAsterisk
              >
                <Group mt="xs">
                  {jobTypeOptions.map((option) => (
                    <Radio
                      key={option.value}
                      value={option.value}
                      label={option.label}
                    />
                  ))}
                </Group>
              </Radio.Group>

              <>
                <Title order={4} mt="md">
                  Collection Details
                </Title>
                <TextInput
                  label="Collection Company/Port Name"
                  placeholder="Enter collection company or port name"
                  required
                  {...form.getFieldProps("pickup_company_port_name")}
                  error={
                    form.touched.pickup_company_port_name &&
                    form.errors.pickup_company_port_name
                  }
                />
                <Group grow>
                  <TextInput
                    label="Collection Phone"
                    placeholder="Enter collection contact phone"
                    required
                    {...form.getFieldProps("pickup_phone")}
                    error={
                      form.touched.pickup_phone && form.errors.pickup_phone
                    }
                  />
                  <TextInput
                    label="Collection Contact Person (Optional)"
                    placeholder="Enter collection contact person"
                    {...form.getFieldProps("pickup_contact_person")}
                    error={
                      form.touched.pickup_contact_person &&
                      form.errors.pickup_contact_person
                    }
                  />
                </Group>
                <TextInput
                  label="Collection Address"
                  placeholder="Enter collection address"
                  required
                  {...form.getFieldProps("pickup_location_address")}
                  error={
                    form.touched.pickup_location_address &&
                    form.errors.pickup_location_address
                  }
                />
                <Group grow>
                  <TextInput
                    label="Collection Latitude"
                    placeholder="e.g., 3.157"
                    required
                    {...form.getFieldProps("pickup_latitude")}
                    error={
                      form.touched.pickup_latitude &&
                      form.errors.pickup_latitude
                    }
                  />
                  <TextInput
                    label="Collection Longitude"
                    placeholder="e.g., 101.7116"
                    required
                    {...form.getFieldProps("pickup_longitude")}
                    error={
                      form.touched.pickup_longitude &&
                      form.errors.pickup_longitude
                    }
                  />
                </Group>
                <DateTimePicker
                  label="Collection Date & Time"
                  placeholder="Select collection date and time"
                  required
                  value={pickupDate}
                  onChange={setPickupDate}
                  error={
                    form.touched.pickup_suggested_datetime &&
                    form.errors.pickup_suggested_datetime
                  }
                />
              </>

              <>
                <Title order={4} mt="md">
                  Delivery Details
                </Title>
                <TextInput
                  label="Delivery Company/Port Name"
                  placeholder="Enter delivery company or port name"
                  required
                  {...form.getFieldProps("dropoff_company_port_name")}
                  error={
                    form.touched.dropoff_company_port_name &&
                    form.errors.dropoff_company_port_name
                  }
                />
                <Group grow>
                  <TextInput
                    label="Delivery Phone"
                    placeholder="Enter delivery contact phone"
                    required
                    {...form.getFieldProps("dropoff_phone")}
                    error={
                      form.touched.dropoff_phone && form.errors.dropoff_phone
                    }
                  />
                  <TextInput
                    label="Delivery Contact Person (Optional)"
                    placeholder="Enter delivery contact person"
                    {...form.getFieldProps("dropoff_contact_person")}
                    error={
                      form.touched.dropoff_contact_person &&
                      form.errors.dropoff_contact_person
                    }
                  />
                </Group>
                <TextInput
                  label="Delivery Address"
                  placeholder="Enter delivery address"
                  required
                  {...form.getFieldProps("dropoff_location_address")}
                  error={
                    form.touched.dropoff_location_address &&
                    form.errors.dropoff_location_address
                  }
                />
                <Group grow>
                  <TextInput
                    label="Delivery Latitude"
                    placeholder="e.g., 3.157"
                    required
                    {...form.getFieldProps("dropoff_latitude")}
                    error={
                      form.touched.dropoff_latitude &&
                      form.errors.dropoff_latitude
                    }
                  />
                  <TextInput
                    label="Delivery Longitude"
                    placeholder="e.g., 101.7116"
                    required
                    {...form.getFieldProps("dropoff_longitude")}
                    error={
                      form.touched.dropoff_longitude &&
                      form.errors.dropoff_longitude
                    }
                  />
                </Group>
                <DateTimePicker
                  label="Delivery Date & Time"
                  placeholder="Select delivery date and time"
                  required
                  value={dropoffDate}
                  onChange={setDropoffDate}
                  error={
                    form.touched.dropoff_suggested_datetime &&
                    form.errors.dropoff_suggested_datetime
                  }
                />
              </>

              {/* Container Details */}
              <Title order={4} mt="md">
                Container Details
              </Title>
              <TextInput
                label="Container Number"
                placeholder="Enter container number"
                required
                {...form.getFieldProps("container_number")}
                error={
                  form.touched.container_number && form.errors.container_number
                }
              />
              <Group grow>
                <Select
                  label="Container Type"
                  placeholder="Select container type"
                  required
                  data={containerTypeOptions}
                  value={form.values.container_type}
                  onChange={(value) =>
                    form.setFieldValue("container_type", value || "")
                  }
                  error={
                    form.touched.container_type && form.errors.container_type
                  }
                />
                <Select
                  label="Container Size"
                  placeholder="Select container size"
                  required
                  data={containerSizeOptions}
                  value={form.values.container_size}
                  onChange={(value) =>
                    form.setFieldValue("container_size", value || "")
                  }
                  error={
                    form.touched.container_size && form.errors.container_size
                  }
                />
              </Group>
              <Group grow>
                <TextInput
                  label="Container Year"
                  type="number"
                  placeholder="e.g., 2020"
                  required
                  {...form.getFieldProps("container_year")}
                  error={
                    form.touched.container_year && form.errors.container_year
                  }
                />
              </Group>

              <Button
                type="submit"
                fullWidth
                size="md"
                loading={isLoading}
                mt="md"
              >
                Submit Order
              </Button>

              <Button
                variant="subtle"
                fullWidth
                onClick={() => navigate(routes.public.myTasks)}
                mt="xs"
              >
                View My Tasks
              </Button>
            </Stack>
          </form>
        </Stack>
      </Paper>
    </Container>
  );
};

export default PublicOrder;
