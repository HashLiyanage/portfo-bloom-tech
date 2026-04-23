import React from "react";
import { useStyles } from "./styles";
import {
  Avatar,
  Button,
  Card,
  Center,
  FileButton,
  Flex,
  Group,
  Loader,
  PasswordInput,
  ScrollArea,
  Stack,
  Text,
  TextInput,
  ThemeIcon,
  rem,
} from "@mantine/core";
import { FormikHelpers, useFormik } from "formik";
import * as yup from "yup";
import { DATE_FORMAT_YYYY_MM_DD } from "@helpers";
import { IconPhotoUp } from "@tabler/icons-react";
import { colors } from "@theme";
import { DateInput } from "@mantine/dates";
import { DateTime } from "luxon";
import { notify } from "@utility";
import { getDriverById, updateDriver, uploadVehicleImage } from "@services";
import { useAuthContext } from "@contexts";
import { routes } from "@routes";
import { useNavigate, useParams } from "react-router-dom";
import { BASE_URL } from "@api";

interface OwnProps {
  // screenData:
  //   | { mode: "add" }
  //   | {
  //       mode: "update";
  //       user: UserRecord | undefined;
  //     };
}
type IForm = Omit<AddDriverRequest, "id"> & {
  rating?: number;
};

const scheme: yup.ObjectSchema<IForm> = yup.object().shape({
  name: yup.string().required("Name is required"),
  ic_number: yup.string().required("IC number is required"),
  touch_id: yup.string().required("Touch ID is required"),
  mobile_number: yup.string().required("Mobile number is required"),
  joining_date: yup.string().required("Joining date is required"),
  experience_in_year: yup.string().required("Experience is required"),
  license_type: yup.string().required("License type is required"),
  license_number: yup.string().required("License number is required"),
  license_expiry: yup.string().required("License expiry date is required"),
  department: yup.string().required("Department is required"),
  email: yup.string().email("Invalid email").required("Email is required"),
  password: yup.string().required("Password is required"),
  dob: yup.string().required("Date of birth is required"),
  rating: yup.number().optional().default(0),
  picture: yup.string().optional(),
});

const UpdateDriver: React.FC<OwnProps> = () => {
  const { classes } = useStyles();
  const { driverId } = useParams();
  const navigate = useNavigate();
  const [driver, setDriver] = React.useState<IDriver | undefined>(undefined);
  const [isFetching, setIsFetching] = React.useState<boolean>(false);
  const [joinDate, setJoinDate] = React.useState(new Date());
  const [licenseExpiryDate, setLicenseExpiryDate] = React.useState(new Date());
  const [birthDate, setBirthDate] = React.useState(new Date());
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [fileUri, setFileUri] = React.useState("");
  const [_hasImage, setHasImage] = React.useState<boolean>(false);
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [isImageUploading, setIsImageUploading] = React.useState<boolean>(false);
  const {
    state: { token },
  } = useAuthContext();

  const resolveDriverPicture = React.useCallback((picture?: string | null) => {
    if (!picture) {
      return "";
    }

    return /^https?:\/\//i.test(picture) ? picture : `${BASE_URL}${picture.startsWith("/") ? picture : `/${picture}`}`;
  }, []);

  const form = useFormik<IForm>({
    initialValues: {
      name: "",
      ic_number: "",
      touch_id: "",
      mobile_number: "",
      joining_date: DateTime.now().toFormat("yyyy-MM-dd"),
      experience_in_year: "0",
      license_type: "",
      license_number: "",
      license_expiry: DateTime.now().toFormat("yyyy-MM-dd"),
      department: "",
      email: "",
      password: "",
      dob: DateTime.now().toFormat("yyyy-MM-dd"),
      picture: "",
      rating: 3,
    },
    onSubmit: (values, helpers) => {
      console.log(values);
      setIsLoading(true);
      if (!driverId) {
        notify("Driver ID", "Invalid driver id", "error");
        return;
      }
      const id = parseInt(driverId, 10);
      if (isNaN(id)) {
        notify("Driver ID", "Invalid driver id", "error");
        return;
      }
      editDriver(values, helpers, id);
    },
    validationSchema: scheme,
  });

  const editDriver = (values: IForm, helpers: FormikHelpers<IForm>, driverId: number) => {
    setIsLoading(true);

    updateDriver(token, {
      id: driverId,
      ...values,
      picture: values.picture || undefined,
    })
      .then((res) => {
        notify("Update Driver", res?.message || "", res.success ? "success" : "error");
        if (res.success) {
          helpers.resetForm();
          resetImage();
        }
      })
      .catch((_err) => {
        console.log(_err?.message);
        notify("Update Driver", "An error occurred", "error");
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const handleFileChange = async (file: File | null) => {
    if (file === null) {
      notify("Image Upload", "Profile image not uploaded", "error");
      setSelectedFile(null);
      setHasImage(false);
      setFileUri(resolveDriverPicture(driver?.picture));
      form.setValues((prev) => ({
        ...prev,
        picture: driver?.picture || "",
      }));
      return;
    }

    if (!token) {
      notify("Image Upload", "Authentication required", "error");
      return;
    }

    setIsImageUploading(true);
    try {
      const uploadedUrl = await uploadVehicleImage(token, file, {
        folder: "drivers",
      });
      setSelectedFile(file);
      setHasImage(true);
      setFileUri(uploadedUrl);
      form.setValues((prev) => ({
        ...prev,
        picture: uploadedUrl,
      }));
      notify("Image Upload", "Driver image uploaded successfully", "success");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to upload image";
      notify("Image Upload", message, "error");
      setSelectedFile(null);
      setHasImage(Boolean(driver?.picture));
      setFileUri(resolveDriverPicture(driver?.picture));
      form.setValues((prev) => ({
        ...prev,
        picture: driver?.picture || "",
      }));
    } finally {
      setIsImageUploading(false);
    }
  };

  const resetImage = () => {
    setSelectedFile(null);
    setFileUri(resolveDriverPicture(driver?.picture));
    setHasImage(Boolean(driver?.picture));
  };

  const fetchDriverById = React.useCallback(
    (id: string) => {
      setIsFetching(true);
      getDriverById(token, id)
        .then((res) => {
          if (res.success) {
            setDriver(res.data);
          }
        })
        .catch((_err) => {
          console.log(_err?.message);
          notify("Driver", "Driver fetch error", "error");
          navigate(routes.drivers.list);
        })
        .finally(() => {
          setIsFetching(false);
        });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [token]
  );

  React.useEffect(() => {
    if (!driverId) {
      navigate(routes.drivers.list);
      notify("Driver", "driverId is required", "error");
      return;
    }
    fetchDriverById(driverId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchDriverById]);

  React.useEffect(() => {
    if (!driver) {
      return;
    }
    form.setValues((prev) => ({
      ...prev,
      name: driver.name,
      ic_number: driver.ic_number,
      touch_id: driver.touch_id,
      mobile_number: driver.mobile_number,
      joining_date: DateTime.fromISO(driver.joining_date, { zone: "utc" }).toFormat("yyyy-MM-dd"),
      experience_in_year: driver.experience_in_year.toString(),
      license_type: driver.license_type,
      license_number: driver.license_number,
      license_expiry: DateTime.fromISO(driver.license_expiry, { zone: "utc" }).toFormat(
        "yyyy-MM-dd"
      ),
      department: driver.department,
      email: driver.email,
      password: driver.password,
      dob: DateTime.fromISO(driver.dob, { zone: "utc" }).toFormat("yyyy-MM-dd"),
      picture: driver.picture,
      rating: 3,
    }));
    setFileUri(resolveDriverPicture(driver.picture));
    setHasImage(Boolean(driver.picture));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [driver, resolveDriverPicture]);

  // React.useLayoutEffect(() => {
  //   if (!state.screenData) return;
  //   setScreenData(state.screenData);
  // }, [state?.screenData]);

  // if (!screenData) {
  //   return (
  //     <Center>
  //       <Text size="xl" color="gray">
  //         No Data given.
  //       </Text>
  //     </Center>
  //   );
  // } else {
  return (
    <React.Fragment>
      {isFetching ? (
        <Stack>
          <Center>
            <Loader variant="dots" />
          </Center>
        </Stack>
      ) : (
        <>
          {!driver ? (
            <Stack>
              <Center>
                <Text color={colors.titleText}>No Services</Text>
              </Center>
            </Stack>
          ) : (
            <Stack>
              <Text fz={rem(25)} color={colors.titleText}>
                Update Driver
              </Text>
              <Card
                p="xs"
                mb={"xs"}
                shadow="sm"
                className={classes.card}
                radius={"md"}
                sx={{ minHeight: "92vh" }}
                mt={-2}
                // mb={rem(4)}
              >
                <ScrollArea>
                  <Stack justify="flex-start">
                    <Flex direction={"row"} justify={"center"}>
                      {fileUri ? (
                        <Avatar src={fileUri} radius={rem(250)} size={rem(170)} />
                      ) : (
                        <>
                          {driver.picture ? (
                            <Avatar
                              src={resolveDriverPicture(driver.picture)}
                              radius={rem(250)}
                              size={rem(200)}
                            />
                          ) : (
                            <Avatar src={"/user.png"} radius={rem(250)} size={rem(170)} />
                          )}
                        </>
                      )}
                      <Flex direction="column" justify={"flex-start"} align="flex-end">
                        <FileButton onChange={handleFileChange} accept="image/png,image/jpeg">
                          {(props) => (
                            <ThemeIcon
                              pos={"absolute"}
                              top={rem(125)}
                              color="teal"
                              variant="light"
                              radius="xl"
                              size="xl"
                              {...props}
                            >
                              <Center>
                                <IconPhotoUp size={22} />
                              </Center>
                            </ThemeIcon>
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

                    <TextInput
                      required
                      withAsterisk={false}
                      label="Name"
                      name="name"
                      id="name"
                      value={form.values.name}
                      placeholder="Name"
                      onChange={form.handleChange}
                      onBlur={form.handleBlur}
                      error={form.touched.name && form.errors.name ? `${form.errors.name}` : null}
                      radius="md"
                    />
                    <Group position="apart" grow align="flex-start">
                      <TextInput
                        required
                        withAsterisk={false}
                        label="IC/Passport"
                        name="ic_number"
                        id="ic_number"
                        value={form.values.ic_number}
                        placeholder="IC/Passport"
                        onChange={form.handleChange}
                        onBlur={form.handleBlur}
                        error={
                          form.touched.ic_number && form.errors.ic_number
                            ? `${form.errors.ic_number}`
                            : null
                        }
                        radius="md"
                      />
                      <TextInput
                        required
                        withAsterisk={false}
                        label="Touch Id"
                        name="touch_id"
                        id="touch_id"
                        value={form.values.touch_id}
                        placeholder="IC/Passport"
                        onChange={form.handleChange}
                        onBlur={form.handleBlur}
                        error={
                          form.touched.touch_id && form.errors.touch_id
                            ? `${form.errors.touch_id}`
                            : null
                        }
                        radius="md"
                      />
                    </Group>

                    <Group position="apart" grow align="flex-start"></Group>
                    <TextInput
                      radius="md"
                      label="Email"
                      name="email"
                      id="email"
                      value={form.values.email}
                      placeholder="Email"
                      onChange={form.handleChange}
                      onBlur={form.handleBlur}
                      error={
                        form.touched.email && form.errors.email ? `${form.errors.email}` : null
                      }
                    />
                    <PasswordInput
                      label="Password"
                      id="password"
                      name="password"
                      radius="md"
                      placeholder="Your password"
                      value={form.values.password}
                      onChange={form.handleChange}
                      onBlur={form.handleBlur}
                      error={
                        form.touched.password && form.errors.password
                          ? `${form.errors.password}`
                          : null
                      }
                    />
                    <TextInput
                      required
                      withAsterisk={false}
                      label="Department"
                      name="department"
                      id="department"
                      value={form.values.department}
                      placeholder="department"
                      onChange={form.handleChange}
                      onBlur={form.handleBlur}
                      error={
                        form.touched.department && form.errors.department
                          ? `${form.errors.department}`
                          : null
                      }
                      radius="md"
                    />
                    <TextInput
                      required
                      withAsterisk={false}
                      label="Mobile No."
                      name="mobile_number"
                      id="mobile_number"
                      value={form.values.mobile_number}
                      placeholder="Mobile No."
                      onChange={form.handleChange}
                      onBlur={form.handleBlur}
                      error={
                        form.touched.mobile_number && form.errors.mobile_number
                          ? `${form.errors.mobile_number}`
                          : null
                      }
                      radius="md"
                    />
                    <Group position="left" grow align="flex-start">
                      <DateInput
                        radius="md"
                        placeholder="Date Employed"
                        width={"100%"}
                        name="joining_date"
                        valueFormat="YYYY-MM-DD"
                        label="Joining Date"
                        value={joinDate}
                        onBlur={form.handleBlur}
                        defaultValue={joinDate}
                        onChange={(value) => {
                          if (value) {
                            setJoinDate(value);
                            form.setValues((prev) => ({
                              ...prev,
                              joining_date: DATE_FORMAT_YYYY_MM_DD(value),
                            }));
                          }
                        }}
                        error={
                          form.touched.joining_date && form.errors.joining_date
                            ? `${form.errors.joining_date}`
                            : null
                        }
                      />
                      <DateInput
                        contentEditable={false}
                        radius="md"
                        placeholder="Date Of Birth"
                        width={"100%"}
                        name="dob"
                        valueFormat="YYYY-MM-DD"
                        label="Date of Birth"
                        value={birthDate}
                        onBlur={form.handleBlur}
                        defaultValue={birthDate}
                        onChange={(value) => {
                          if (value) {
                            setBirthDate(value);
                            form.setValues((prev) => ({
                              ...prev,
                              dob: DATE_FORMAT_YYYY_MM_DD(value),
                            }));
                          }
                        }}
                        error={form.touched.dob && form.errors.dob ? `${form.errors.dob}` : null}
                      />
                    </Group>
                    <TextInput
                      radius="md"
                      label="Experience"
                      name="experience_in_year"
                      id="experience_in_year"
                      value={form.values.experience_in_year}
                      placeholder="Department"
                      onChange={form.handleChange}
                      onBlur={form.handleBlur}
                      error={
                        form.touched.experience_in_year && form.errors.experience_in_year
                          ? `${form.errors.experience_in_year}`
                          : null
                      }
                    />
                    <TextInput
                      radius="md"
                      label="License Type"
                      name="license_type"
                      id="license_type"
                      value={form.values.license_type}
                      placeholder="Contact"
                      onChange={form.handleChange}
                      onBlur={form.handleBlur}
                      error={
                        form.touched.license_type && form.errors.license_type
                          ? `${form.errors.license_type}`
                          : null
                      }
                    />
                    <Group position="apart" grow align="flex-start">
                      <TextInput
                        radius="md"
                        label="License Number"
                        name="license_number"
                        id="license_number"
                        value={form.values.license_number}
                        placeholder="Contact"
                        onChange={form.handleChange}
                        onBlur={form.handleBlur}
                        error={
                          form.touched.license_number && form.errors.license_number
                            ? `${form.errors.license_number}`
                            : null
                        }
                      />
                      <DateInput
                        radius="md"
                        placeholder="License Expiry Date"
                        width={"100%"}
                        name="license_expiry"
                        valueFormat="YYYY-MM-DD"
                        label="License Expiry Date"
                        value={licenseExpiryDate}
                        onBlur={form.handleBlur}
                        defaultValue={licenseExpiryDate}
                        onChange={(value) => {
                          if (value) {
                            setLicenseExpiryDate(value);
                            form.setValues((prev) => ({
                              ...prev,
                              license_expiry: DATE_FORMAT_YYYY_MM_DD(value),
                            }));
                          }
                        }}
                        error={
                          form.touched.license_expiry && form.errors.license_expiry
                            ? `${form.errors.license_expiry}`
                            : null
                        }
                      />
                    </Group>
                    <Group position="right" align="flex-start">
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
                </ScrollArea>
              </Card>
            </Stack>
          )}
        </>
      )}
    </React.Fragment>
    // <Modal
    //   opened={opened}
    //   onClose={onClose}
    //   title={title}
    //   radius="md"
    //   size={"md"}
    //   withinPortal
    //   withOverlay
    //   overlayProps={modalOverlayPropsHelper(theme)}
    // >

    // </Modal>
  );
  // }
};
export default UpdateDriver;
