import React from "react";
import {
  TextInput,
  PasswordInput,
  Anchor,
  Paper,
  Text,
  Container,
  Group,
  Button,
  Center,
  Image,
  Divider,
  Select,
  Checkbox,
  Card,
  Grid,
} from "@mantine/core";
import { useNavigate } from "react-router-dom";
import * as yup from "yup";
import { useFormik } from "formik";
import { routes } from "@routes";
import "./index.css";
import { useStyles } from "./styles";
import { IconPlus, IconTrash } from "@tabler/icons-react";
import { apiRegister } from "../../../services/auth";
import { modals } from "@mantine/modals";
import { notify } from "@utility";

const states = [
  "Kuala Lumpur",
  "Selangor",
  "Penang",
  "Johor",
  "Perak",
  "Sabah",
  "Sarawak",
  "Kedah",
  "Kelantan",
  "Pahang",
  "Negeri Sembilan",
  "Melaka",
  "Terengganu",
  "Perlis",
  "Putrajaya",
  "Labuan",
];

interface IDeliveryAddressForm {
  fullName: string;
  icName: string;
  postCode: string;
  state: string;
  address1: string;
  address2: string;
  phone: string;
  fax: string;
  companyName: string;
  branchName: string;
}

interface IForm {
  fullName: string;
  icName: string;
  postCode: string;
  state: string;
  address1: string;
  address2: string;
  phone: string;
  fax: string;
  companyName: string;
  branchName: string;
  email: string;
  password: string;
  passwordConfirm: string;
  agreedTerms: boolean;
  deliveryAddresses: IDeliveryAddressForm[];
}

const RegisterSchema: yup.ObjectSchema<IForm> = yup.object().shape({
  fullName: yup.string().min(3).max(120).required("Full name is required!"),
  icName: yup
    .string()
    .min(3)
    .max(140)
    .required("IC/Passport name is required!"),
  postCode: yup
    .string()
    .matches(/^\d{5}$/, "Post code must be exactly 5 digits")
    .required("Post code is required!"),
  state: yup.string().required("State is required!"),
  address1: yup.string().required("Address line 1 is required!"),
  address2: yup.string(),
  phone: yup.string().required("Telephone number is required!"),
  fax: yup.string(),
  companyName: yup.string(),
  branchName: yup.string(),
  email: yup
    .string()
    .email("Must be valid email!")
    .required("Email is required!"),
  password: yup
    .string()
    .min(8, "Password must be at least 8 characters")
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/,
      "Use uppercase, lowercase, number, and special character",
    )
    .required("Password is required!"),
  passwordConfirm: yup
    .string()
    .oneOf([yup.ref("password")], "Passwords do not match")
    .required("Please confirm your password"),
  agreedTerms: yup
    .boolean()
    .oneOf(
      [true],
      "You must agree to the Terms & Conditions and Privacy Policy",
    )
    .required(),
  deliveryAddresses: yup.array().of(
    yup.object({
      fullName: yup.string().required("Full name is required"),
      icName: yup.string().required("IC/Passport name is required"),
      postCode: yup
        .string()
        .matches(/^\d{5}$/, "Post code must be exactly 5 digits")
        .required("Post code is required"),
      state: yup.string().required("State is required"),
      address1: yup.string().required("Address line 1 is required"),
      address2: yup.string(),
      phone: yup.string().required("Telephone number is required"),
      fax: yup.string(),
      companyName: yup.string(),
      branchName: yup.string(),
    }),
  ),
});

const Register: React.FC = () => {
  const { classes } = useStyles();
  const [registerLoading, setRegisterLoading] = React.useState(false);
  const navigate = useNavigate();

  const buildDeliveryAddress = (): IDeliveryAddressForm => ({
    fullName: "",
    icName: "",
    postCode: "",
    state: "",
    address1: "",
    address2: "",
    phone: "",
    fax: "",
    companyName: "",
    branchName: "",
  });

  const form = useFormik<IForm>({
    initialValues: {
      fullName: "",
      icName: "",
      postCode: "",
      state: "",
      address1: "",
      address2: "",
      phone: "",
      fax: "",
      companyName: "",
      branchName: "",
      email: "",
      password: "",
      passwordConfirm: "",
      agreedTerms: false,
      deliveryAddresses: [],
    },
    onSubmit: async (values) => {
      setRegisterLoading(true);

      try {
        const payload = {
          name: values.fullName,
          fullName: values.fullName,
          icName: values.icName,
          postCode: values.postCode,
          state: values.state,
          address1: values.address1,
          address2: values.address2,
          phone: values.phone,
          fax: values.fax,
          companyName: values.companyName,
          branchName: values.branchName,
          email: values.email,
          password: values.password,
          agreedTerms: values.agreedTerms,
          deliveryAddresses: values.deliveryAddresses,
          fcm_token: "web-signup",
        };

        const res = await apiRegister(payload);
        if (!res.success) {
          notify(
            "Registration",
            res.message || "Unable to register. Please try again.",
            "error",
          );
          return;
        }

        modals.openConfirmModal({
          title: "Sign up successful",
          centered: true,
          children: (
            <Text size="sm">
              Your account has been created successfully. You will now be
              redirected to login.
            </Text>
          ),
          labels: { confirm: "Go to Login", cancel: "" },
          withCloseButton: false,
          closeOnClickOutside: false,
          closeOnEscape: false,
          onConfirm: () => navigate(routes.auth.login),
          confirmProps: { radius: "md" },
          cancelProps: { style: { display: "none" } },
        });

        window.setTimeout(() => {
          modals.closeAll();
          navigate(routes.auth.login);
        }, 1200);
      } catch (_err: unknown) {
        notify(
          "Registration",
          "An error occurred while creating your account.",
          "error",
        );
      } finally {
        setRegisterLoading(false);
      }
    },
    validationSchema: RegisterSchema,
  });

  const addDeliveryAddress = () => {
    if (form.values.deliveryAddresses.length >= 3) return;
    form.setFieldValue("deliveryAddresses", [
      ...form.values.deliveryAddresses,
      buildDeliveryAddress(),
    ]);
  };

  const removeDeliveryAddress = (index: number) => {
    const next = form.values.deliveryAddresses.filter((_, i) => i !== index);
    form.setFieldValue("deliveryAddresses", next);
  };

  const updateDeliveryField = (
    index: number,
    field: keyof IDeliveryAddressForm,
    value: string,
  ) => {
    const next = [...form.values.deliveryAddresses];
    next[index] = {
      ...next[index],
      [field]: value,
    };
    form.setFieldValue("deliveryAddresses", next);
  };

  return (
    <div className="bg">
      <Container my={20} className={classes.mainContainer} size={780}>
        <Center>
          <Image
            src={"https://faisalimtiaz.com/truckimages/greenlogo1.png"}
            height={110}
            width={190}
            fit="contain"
          />
        </Center>

        <Text color="white" size="sm" align="center" mt={5}>
          Please complete the signup form below.{" "}
          <Anchor
            size="sm"
            component="button"
            onClick={() => navigate(routes.auth.login)}
          >
            Already have an account? Sign in
          </Anchor>
        </Text>

        <Paper
          shadow="md"
          p={30}
          radius={"md"}
          bg={"rgba(17, 24, 39, 0.7)"}
          mt={20}
        >
          <form onSubmit={form.handleSubmit}>
            <Text size="sm" color="gray.3" mb="md">
              Fields marked with * are required.
            </Text>

            <Text fw={600} color="white" mb="sm">
              Customer Information
            </Text>

            <Grid>
              <Grid.Col span={12}>
                <TextInput
                  label="Full Name *"
                  placeholder="e.g. Ahmad Razif"
                  name="fullName"
                  value={form.values.fullName}
                  onChange={form.handleChange}
                  onBlur={form.handleBlur}
                  error={
                    form.touched.fullName ? form.errors.fullName : undefined
                  }
                  styles={{ label: { color: "white" } }}
                />
              </Grid.Col>
              <Grid.Col span={12}>
                <TextInput
                  label="Full Name (as per IC/Passport) *"
                  placeholder="e.g. Ahmad Razif Bin Abdullah"
                  name="icName"
                  value={form.values.icName}
                  onChange={form.handleChange}
                  onBlur={form.handleBlur}
                  error={form.touched.icName ? form.errors.icName : undefined}
                  styles={{ label: { color: "white" } }}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Post Code *"
                  placeholder="e.g. 50000"
                  name="postCode"
                  value={form.values.postCode}
                  onChange={form.handleChange}
                  onBlur={form.handleBlur}
                  maxLength={5}
                  error={
                    form.touched.postCode ? form.errors.postCode : undefined
                  }
                  styles={{ label: { color: "white" } }}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <Select
                  label="State *"
                  placeholder="Select state"
                  name="state"
                  data={states}
                  value={form.values.state}
                  onChange={(value) => form.setFieldValue("state", value || "")}
                  onBlur={() => form.setFieldTouched("state", true)}
                  error={form.touched.state ? form.errors.state : undefined}
                  styles={{ label: { color: "white" } }}
                />
              </Grid.Col>
              <Grid.Col span={12}>
                <TextInput
                  label="Address Line 1 *"
                  placeholder="e.g. No. 15, Jalan Mawar"
                  name="address1"
                  value={form.values.address1}
                  onChange={form.handleChange}
                  onBlur={form.handleBlur}
                  error={
                    form.touched.address1 ? form.errors.address1 : undefined
                  }
                  styles={{ label: { color: "white" } }}
                />
              </Grid.Col>
              <Grid.Col span={12}>
                <TextInput
                  label="Address Line 2"
                  placeholder="e.g. Taman Maju, Unit 3A"
                  name="address2"
                  value={form.values.address2}
                  onChange={form.handleChange}
                  onBlur={form.handleBlur}
                  error={
                    form.touched.address2 ? form.errors.address2 : undefined
                  }
                  styles={{ label: { color: "white" } }}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Telephone Number *"
                  placeholder="e.g. 012-345-6789"
                  name="phone"
                  value={form.values.phone}
                  onChange={form.handleChange}
                  onBlur={form.handleBlur}
                  error={form.touched.phone ? form.errors.phone : undefined}
                  styles={{ label: { color: "white" } }}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Fax Number"
                  placeholder="e.g. 03-XXXX-XXXX"
                  name="fax"
                  value={form.values.fax}
                  onChange={form.handleChange}
                  onBlur={form.handleBlur}
                  error={form.touched.fax ? form.errors.fax : undefined}
                  styles={{ label: { color: "white" } }}
                />
              </Grid.Col>
              <Grid.Col span={12}>
                <TextInput
                  label="Email Address *"
                  placeholder="you@example.com"
                  name="email"
                  value={form.values.email}
                  onChange={form.handleChange}
                  onBlur={form.handleBlur}
                  error={form.touched.email ? form.errors.email : undefined}
                  styles={{ label: { color: "white" } }}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Company Name"
                  placeholder="e.g. Example Sdn. Bhd."
                  name="companyName"
                  value={form.values.companyName}
                  onChange={form.handleChange}
                  onBlur={form.handleBlur}
                  error={
                    form.touched.companyName ?
                      form.errors.companyName
                    : undefined
                  }
                  styles={{ label: { color: "white" } }}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Branch Name"
                  placeholder="e.g. Head Office"
                  name="branchName"
                  value={form.values.branchName}
                  onChange={form.handleChange}
                  onBlur={form.handleBlur}
                  error={
                    form.touched.branchName ? form.errors.branchName : undefined
                  }
                  styles={{ label: { color: "white" } }}
                />
              </Grid.Col>
            </Grid>

            <Divider my="md" color="gray.6" />

            <Text fw={600} color="white" mb="sm">
              Password
            </Text>

            <Grid>
              <Grid.Col span={12}>
                <PasswordInput
                  label="Password *"
                  placeholder="Enter password"
                  name="password"
                  value={form.values.password}
                  onChange={form.handleChange}
                  onBlur={form.handleBlur}
                  error={
                    form.touched.password ? form.errors.password : undefined
                  }
                  styles={{ label: { color: "white" } }}
                />
              </Grid.Col>
              <Grid.Col span={12}>
                <PasswordInput
                  label="Password (Confirmation) *"
                  placeholder="Re-enter password"
                  name="passwordConfirm"
                  value={form.values.passwordConfirm}
                  onChange={form.handleChange}
                  onBlur={form.handleBlur}
                  error={
                    form.touched.passwordConfirm ?
                      form.errors.passwordConfirm
                    : undefined
                  }
                  styles={{ label: { color: "white" } }}
                />
              </Grid.Col>
            </Grid>

            <Divider my="md" color="gray.6" />

            <Text fw={600} color="white" mb="xs">
              Delivery Addresses
            </Text>
            <Text size="xs" color="gray.4" mb="sm">
              You can register up to 3 delivery addresses.
            </Text>

            {form.values.deliveryAddresses.map((address, index) => (
              <Card
                key={`delivery-${index}`}
                withBorder
                radius="md"
                mb="sm"
                bg="rgba(31, 41, 55, 0.7)"
              >
                <Group position="apart" mb="xs">
                  <Text color="white" fw={500}>
                    Delivery Address {index + 1}
                  </Text>
                  <Button
                    variant="subtle"
                    color="red"
                    leftIcon={<IconTrash size={14} />}
                    onClick={() => removeDeliveryAddress(index)}
                  >
                    Remove
                  </Button>
                </Group>

                <Grid>
                  <Grid.Col span={6}>
                    <TextInput
                      label="Full Name"
                      value={address.fullName}
                      onChange={(event) =>
                        updateDeliveryField(
                          index,
                          "fullName",
                          event.currentTarget.value,
                        )
                      }
                      styles={{ label: { color: "white" } }}
                    />
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <TextInput
                      label="Full Name (as per IC/Passport)"
                      value={address.icName}
                      onChange={(event) =>
                        updateDeliveryField(
                          index,
                          "icName",
                          event.currentTarget.value,
                        )
                      }
                      styles={{ label: { color: "white" } }}
                    />
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <TextInput
                      label="Post Code"
                      maxLength={5}
                      value={address.postCode}
                      onChange={(event) =>
                        updateDeliveryField(
                          index,
                          "postCode",
                          event.currentTarget.value,
                        )
                      }
                      styles={{ label: { color: "white" } }}
                    />
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <Select
                      label="State"
                      data={states}
                      value={address.state}
                      onChange={(value) =>
                        updateDeliveryField(index, "state", value || "")
                      }
                      styles={{ label: { color: "white" } }}
                    />
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <TextInput
                      label="Address Line 1"
                      value={address.address1}
                      onChange={(event) =>
                        updateDeliveryField(
                          index,
                          "address1",
                          event.currentTarget.value,
                        )
                      }
                      styles={{ label: { color: "white" } }}
                    />
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <TextInput
                      label="Address Line 2"
                      value={address.address2}
                      onChange={(event) =>
                        updateDeliveryField(
                          index,
                          "address2",
                          event.currentTarget.value,
                        )
                      }
                      styles={{ label: { color: "white" } }}
                    />
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <TextInput
                      label="Telephone Number"
                      value={address.phone}
                      onChange={(event) =>
                        updateDeliveryField(
                          index,
                          "phone",
                          event.currentTarget.value,
                        )
                      }
                      styles={{ label: { color: "white" } }}
                    />
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <TextInput
                      label="Fax Number"
                      value={address.fax}
                      onChange={(event) =>
                        updateDeliveryField(
                          index,
                          "fax",
                          event.currentTarget.value,
                        )
                      }
                      styles={{ label: { color: "white" } }}
                    />
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <TextInput
                      label="Company Name"
                      value={address.companyName}
                      onChange={(event) =>
                        updateDeliveryField(
                          index,
                          "companyName",
                          event.currentTarget.value,
                        )
                      }
                      styles={{ label: { color: "white" } }}
                    />
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <TextInput
                      label="Branch Name"
                      value={address.branchName}
                      onChange={(event) =>
                        updateDeliveryField(
                          index,
                          "branchName",
                          event.currentTarget.value,
                        )
                      }
                      styles={{ label: { color: "white" } }}
                    />
                  </Grid.Col>
                </Grid>
              </Card>
            ))}

            {form.values.deliveryAddresses.length < 3 && (
              <Button
                variant="outline"
                leftIcon={<IconPlus size={15} />}
                onClick={addDeliveryAddress}
                mb="md"
              >
                Add Delivery Address ({form.values.deliveryAddresses.length}/3)
              </Button>
            )}

            <Checkbox
              mt="sm"
              name="agreedTerms"
              checked={form.values.agreedTerms}
              onChange={(event) =>
                form.setFieldValue("agreedTerms", event.currentTarget.checked)
              }
              onBlur={() => form.setFieldTouched("agreedTerms", true)}
              label={
                <Text color="white" size="sm">
                  I agree to the Terms & Conditions and Privacy Policy
                </Text>
              }
              error={
                form.touched.agreedTerms ?
                  (form.errors.agreedTerms as string)
                : undefined
              }
            />

            <Button
              radius={"md"}
              fullWidth
              mt="xl"
              loading={registerLoading}
              type="submit"
            >
              Confirm & Register
            </Button>
          </form>
        </Paper>
      </Container>
    </div>
  );
};

export { Register };
