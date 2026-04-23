import React from "react";
import { useStyles } from "./styles";
import * as yup from "yup";
import { FormikHelpers, useFormik } from "formik";
import { addService, getServiceTypes } from "@services";
import {
  Stack,
  rem,
  Card,
  Flex,
  ScrollArea,
  FileButton,
  Button,
  Center,
  Select,
  Textarea,
  Group,
  Text,
  Image,
} from "@mantine/core";
import { IconPhotoUp } from "@tabler/icons-react";
import { colors } from "@theme";
import { notify } from "@utility";
import { useAuthContext } from "@contexts";
import { DateTime } from "luxon";
import { DAY_MM_DD_YYYY_HH_MM_SS_A } from "@constants";
import { useParams } from "react-router-dom";
import { useAppDispatch } from "@store";
import { fetchServices } from "@thunks";

interface OwnProps {
  vehicleId?: string;
  onSuccess?: () => void;
}

interface IForm {
  type: string;
  description: string;
}

const schema: yup.ObjectSchema<IForm> = yup.object().shape({
  type: yup.string().required("Please select a type"),
  description: yup.string().required("Description is required"),
});

const RequestService: React.FC<OwnProps> = ({ vehicleId: propVehicleId, onSuccess }) => {
  const { classes } = useStyles();
  const { vehicleId: routeVehicleId } = useParams();
  const vehicleId = propVehicleId ?? routeVehicleId;
  const {
    state: { token },
  } = useAuthContext();
  const dispatch = useAppDispatch();
  const [isLoading, setIsLoading] = React.useState(false);
  const [files, setFiles] = React.useState<File[]>([]);
  const [base64DataUri, setBase64DataUri] = React.useState<string[]>([]);
  const [_fileUri, setFileUri] = React.useState<string[]>([]);
  const [_hasImage, setHasImage] = React.useState<boolean>(false);
  const [date, _setDate] = React.useState<Date>(new Date());
  const [typeDropDownList, setTypeDropDownList] = React.useState([
    { label: "Breakdown", value: "breakdown" },
    { label: "Scheduled", value: "scheduled" },
    { label: "Warranty", value: "warranty" },
  ]);

  const form = useFormik<IForm>({
    initialValues: {
      description: "",
      type: "",
    },
    onSubmit: (values, helpers) => {
      console.log(values);
      if (!vehicleId) {
        notify("Service", "Vehicle id is required", "error");
        return;
      }
      reqService(values, helpers, vehicleId);
    },
    validationSchema: schema,
  });

  const reqService = (values: IForm, helpers: FormikHelpers<IForm>, id: string) => {
    setIsLoading(true);
    addService(token, {
      vehicle_id: parseInt(id, 10),
      type_id: parseInt(values.type, 10),
      description: values.description,
      pictures: base64DataUri,
      service_date: DateTime.now().toFormat("yyyy-MM-dd"),
    })
      .then((res) => {
        console.log(res);
        notify("Service", res?.message || "", res?.success ? "success" : "error");
        //TODO - fetch services when success solved.
        dispatch(fetchServices(token));
        if (res?.success && onSuccess) {
          onSuccess();
        }
      })
      .catch((_err) => {
        notify("Service", "An error occurred!", "error");
      })
      .finally(() => {
        setIsLoading(false);
        helpers.resetForm();
      });
  };

  const handleFileChange = (file: File) => {
    console.log(file.name);
    if (files.length > 4) {
      notify("Image Upload", "Only 4 images are allowed", "error");
      return;
    }
    setHasImage(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUri = e?.target?.result as string;
      if (dataUri) {
        // console.log("base 64", dataUri);
        setBase64DataUri((prev) => [...prev, dataUri]);
      }
    };
    reader.readAsDataURL(file);
    setFileUri((prev) => [...prev, URL.createObjectURL(file)]);
    setFiles((prev) => [...prev, file]);
  };

  const fetchServiceTypes = React.useCallback(() => {
    getServiceTypes(token)
      .then((res) => {
        if (res.success) {
          const types = res.data.map((item) => {
            return { label: item.type_name, value: item.id.toString() };
          });
          console.log(types);
          setTypeDropDownList(types);
        }
      })
      .catch((_err) => {
        notify("Service", "An error occurred!", "error");
      });
  }, [token]);

  React.useEffect(() => {
    fetchServiceTypes();
  }, [fetchServiceTypes]);
  return (
    <Stack>
      <Text fz={rem(25)} color={colors.titleText}>
        Request Service
      </Text>
      <Card
        mt={-2}
        mb={"xs"}
        p="xs"
        shadow="sm"
        className={classes.card}
        radius={"md"}
        sx={{ minHeight: "100vh" }}
      >
        <Stack>
          <Flex direction={"row"} justify={"space-between"} align={"flex-start"}>
            <ScrollArea w={"100%"}>
              <Flex direction={"row"} align={"flex-start"}>
                {base64DataUri.length > 0 &&
                  base64DataUri.map((file, index) => (
                    <Image key={index} src={file} width={75} height={75} radius={"md"} mr={"xs"} />
                  ))}
                {files.length < 4 ? (
                  <FileButton onChange={handleFileChange} accept="image/png,image/jpeg">
                    {(props) => (
                      <Button
                        color="teal"
                        radius={"md"}
                        variant="outline"
                        sx={{
                          borderStyle: "dashed",
                        }}
                        className={classes.imgBtn}
                        {...props}
                      >
                        <Center>
                          <IconPhotoUp size={22} />
                        </Center>
                      </Button>
                    )}
                  </FileButton>
                ) : null}
              </Flex>
            </ScrollArea>
          </Flex>
          <Flex direction={"row"} justify={"space-between"} align={"center"} my={rem(2)}>
            <Text className={classes.headerText}>Request Date/Time</Text>
            <Text className={classes.descText}>
              {DateTime.fromJSDate(date).toFormat(DAY_MM_DD_YYYY_HH_MM_SS_A) || "N/A"}
            </Text>
          </Flex>
          <Select
            required
            withAsterisk={false}
            radius="md"
            withinPortal
            label="Job Type"
            placeholder="Select Job Type"
            data={typeDropDownList}
            maxDropdownHeight={300}
            defaultValue={"1"}
            nothingFound="Nothing found"
            onBlur={form.handleBlur}
            onChange={(value) => {
              if (!value) return;
              form.setValues((prev) => ({ ...prev, type: value }));
            }}
            error={form.touched.type && form.errors.type ? `${form.errors.type}` : null}
          />
          <Textarea
            minRows={3}
            maxRows={4}
            required
            radius="md"
            withAsterisk={false}
            label="Description"
            name="description"
            id="description"
            value={form.values.description}
            placeholder="Description"
            onChange={form.handleChange}
            onBlur={form.handleBlur}
            error={
              form.touched.description && form.errors.description
                ? `${form.errors.description}`
                : null
            }
          />
          <Group position="right">
            <Button
              size="xs"
              radius="md"
              type="submit"
              loading={isLoading}
              onClick={() => form.handleSubmit()}
            >
              Request
            </Button>
          </Group>
        </Stack>
      </Card>
    </Stack>
  );
};

export default RequestService;
