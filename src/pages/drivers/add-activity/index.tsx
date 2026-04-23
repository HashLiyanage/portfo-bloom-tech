import React from "react";
import { useStyles } from "./styles";
import { BASE_URL } from "@api";
import { Group, Avatar, Text, Stack, Select, Card, rem, Button, Textarea } from "@mantine/core";
import { useAuthContext } from "@contexts";
import { addDriverBehavior, getDrivers, getEventTypes } from "@services";
import { colors } from "@theme";
import * as yup from "yup";
import { useFormik } from "formik";
import { DateTime } from "luxon";
import { notify } from "@utility";
import { DatePickerInput, DateValue } from "@mantine/dates";

interface OwnProps {}

interface IDriverDropDown {
  image: string;
  label: string;
  value: string;
  description: string;
}

interface IForm {
  driver_id: string;
  event_type_id: string;
  behavior_date: string;
  description: string;
}

const scheme: yup.ObjectSchema<IForm> = yup.object().shape({
  driver_id: yup.string().required("Required"),
  behavior_date: yup.string().required("Date is required"),
  description: yup.string().required("Description is required"),
  event_type_id: yup.string().required("Event Type is required"),
});

const AddActivity: React.FC<OwnProps> = () => {
  useStyles();
  const {
    state: { token },
  } = useAuthContext();
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [driversDropdownList, setDriversDropdownList] = React.useState<IDriverDropDown[]>([]);
  const [eventDropDownList, setEventDropDownList] = React.useState<
    {
      label: string;
      value: string;
    }[]
  >([]);

  const form = useFormik<IForm>({
    initialValues: {
      driver_id: "",
      behavior_date: DateTime.now().toFormat("yyyy-MM-dd"),
      description: "",
      event_type_id: "",
    },
    onSubmit: (values, helpers) => {
      console.log(values);
      setIsLoading(true);
      addDriverBehavior(token, {
        driver_id: parseInt(values.driver_id, 10),
        behavior_date: values.behavior_date,
        description: values.description,
        event_type_id: parseInt(values.event_type_id, 10),
      })
        .then((res) => {
          notify("Activity", res?.message || "", res.success ? "success" : "error");
          if (res.success) {
            helpers.resetForm();
          }
        })
        .catch((_err) => {
          notify("Activity", "Something went wrong while creating activity", "error");
          console.log(_err.message);
        })
        .finally(() => {
          setIsLoading(false);
        });
    },
    validationSchema: scheme,
  });

  const handelChangeStartDateTime = (value: DateValue) => {
    if (!value) return;
    const millis = value?.getTime();
    const strDateTime = DateTime.fromMillis(millis, {
      zone: "utc",
    }).toISO();
    form.setFieldValue("startDateTime", strDateTime);
  };

  const fetchDrivers = React.useCallback(() => {
    getDrivers(token)
      .then((res) => {
        if (res.success) {
          const dropdown: IDriverDropDown[] = res.data.rows.map((driver) => ({
            image: driver.picture,
            label: driver.name,
            value: driver.id.toString(),
            description: driver.email,
          }));
          setDriversDropdownList(dropdown);
        }
      })
      .catch((_err) => {
        notify("Drivers", "Something went wrong while fetching drivers", "error");
      });
  }, [token]);

  const fetchEventTypes = React.useCallback(() => {
    console.log("🔄 Fetching event types...");
    getEventTypes(token)
      .then((res) => {
        console.log("✅ Event types response:", res);
        if (res.success && res.data) {
          // Check if res.data is an array
          const eventTypesArray = Array.isArray(res.data) ? res.data : [];
          const list = eventTypesArray.map((value) => ({
            label: value.name.toString(),
            value: value.id.toString(),
          }));
          console.log("📋 Event types list:", list);
          setEventDropDownList(list);
        } else {
          console.error("❌ Event types API returned unsuccessful response:", res);
          notify("Event Types", "Failed to fetch event types", "error");
        }
      })
      .catch((_err) => {
        console.error("❌ Error fetching event types:", _err);
        console.error("Error details:", _err?.response?.data || _err?.message);
        notify("Event Types", "Something went wrong while fetching event types", "error");
      });
  }, [token]);

  React.useEffect(() => {
    if (!token) {
      return;
    }
    fetchDrivers();
    fetchEventTypes();
  }, [token, fetchDrivers, fetchEventTypes]);

  return (
    <Stack>
      <Text fz={rem(25)} color={colors.titleText}>
        Add Activity
      </Text>
      <Card radius={"md"} shadow="md" mih={"92vh"} py={"xs"} mb={"xs"}>
        <Stack>
          <Group grow>
            <Select
              radius="md"
              withinPortal
              label="Driver"
              placeholder="Select driver"
              itemComponent={SelectItem}
              data={driversDropdownList}
              searchable
              value={form.values.driver_id}
              maxDropdownHeight={300}
              onBlur={form.handleBlur}
              nothingFound="Nothing found"
              error={
                form.touched?.driver_id && form.errors?.driver_id
                  ? `${form.errors?.driver_id}`
                  : null
              }
              onChange={(value) => {
                if (!value) return;
                form.setValues((prev) => ({
                  ...prev,
                  driver_id: value,
                }));
              }}
              filter={(value, item) =>
                item.value.toLowerCase().includes(value.toLowerCase().trim())
              }
            />
            <Select
              radius="md"
              withinPortal
              label="Event Type"
              placeholder="Select event type"
              data={eventDropDownList}
              searchable
              value={form.values.event_type_id}
              maxDropdownHeight={300}
              onBlur={form.handleBlur}
              nothingFound="Nothing found"
              error={
                form.touched?.event_type_id && form.errors?.event_type_id
                  ? `${form.errors?.event_type_id}`
                  : null
              }
              onChange={(value) => {
                if (!value) return;
                form.setValues((prev) => ({
                  ...prev,
                  event_type_id: value,
                }));
              }}
              filter={(value, item) =>
                item.value.toLowerCase().includes(value.toLowerCase().trim())
              }
            />
          </Group>
          <Group grow>
            <DatePickerInput
              defaultValue={new Date()}
              valueFormat="DD MMMM YYYY"
              label="Behavior Date"
              placeholder="Pick date"
              mx="auto"
              onChange={handelChangeStartDateTime}
            />
          </Group>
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
          <Group position="right" align="flex-start">
            <Button variant="outline" radius={"md"} onClick={() => form.resetForm()}>
              Reset
            </Button>
            <Button
              loading={isLoading}
              variant="filled"
              radius={"md"}
              onClick={() => {
                form.handleSubmit();
                console.log("save");
              }}
            >
              Save
            </Button>
          </Group>
        </Stack>
      </Card>
    </Stack>
  );
};

export default AddActivity;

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
