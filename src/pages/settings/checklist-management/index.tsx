import React from "react";
import { useStyles } from "./styles";
import {
  ActionIcon,
  Button,
  Card,
  Center,
  Flex,
  Group,
  Loader,
  Modal,
  ScrollArea,
  Stack,
  Table,
  Text,
  TextInput,
  rem,
} from "@mantine/core";
import { colors } from "../../../theme";
import { FormikHelpers, useFormik } from "formik";
import * as yup from "yup";
import {
  addChecklistItem,
  deleteChecklistItem,
  getCheckList,
  updateChecklistItem,
} from "@services";
import { useAuthContext } from "@contexts";
import { notify } from "@utility";
import { IconPencil, IconTrash } from "@tabler/icons-react";
import { openDeleteModalHelper } from "@helpers";
import { useDisclosure } from "@mantine/hooks";

interface OwnProps {}
interface IForm {
  name: string;
}
interface IFormUpdate {
  id: number;
  name: string;
}

const schema: yup.ObjectSchema<IForm> = yup.object().shape({
  name: yup.string().required("Checklist Item name is required"),
});

const ChecklistManagement: React.FC<OwnProps> = () => {
  const { theme } = useStyles();
  const {
    state: { token },
  } = useAuthContext();
  const [isLoading, setIsLoading] = React.useState(false);
  const [isQuerying, setIsQuerying] = React.useState(false);
  const [isQueryingUpdate, setIsQueryingUpdate] = React.useState(false);
  const [isQueryingDelete, setIsQueryingDelete] = React.useState(false);
  const [checklist, setChecklist] = React.useState<IChecklist[]>([]);
  const [opened, { open, close }] = useDisclosure();

  const handleDeleteChecklistItem = (checklistItem: number) => {
    setIsQueryingDelete(true);
    deleteChecklistItem(token, checklistItem)
      .then((res) => {
        notify("Delete Checklist Item", res?.message, res?.success ? "success" : "error");
      })
      .catch((_err) => {
        notify("Delete Checklist Item", "An error occurred", "error");
      })
      .finally(() => {
        setIsQueryingDelete(false);
        fetchChecklist();
      });
  };

  const handleDelete = (checklistItemId: number) => {
    openDeleteModalHelper({
      title: "Delete Checklist Item",
      theme: theme,
      loading: isQueryingDelete,
      description: (
        <Text fw={"normal"} fs={"normal"} fz={"sm"} color={colors.titleText}>
          Are you sure you want to delete this checklist item?
        </Text>
      ),
      cancelLabel: "Cancel",
      confirmLabel: "Delete",
      onConfirm: () => handleDeleteChecklistItem(checklistItemId),
      onCancel: () => notify("Delete Checklist Item", "Operation canceled!", "error"),
    });
  };

  const handleAdd = (values: IForm, helpers: FormikHelpers<IForm>) => {
    setIsQuerying(true);
    addChecklistItem(token, {
      name: values.name,
    })
      .then((res) => {
        notify("Create Checklist Item", res?.message, res?.success ? "success" : "error");
        if (res.success) {
          helpers.resetForm();
        }
      })
      .catch((_err) => {
        notify("Create Checklist Item", "An error occurred", "error");
      })
      .finally(() => {
        setIsQuerying(false);
        fetchChecklist();
      });
  };

  const openEditModal = (item: IChecklist) => {
    modalForm.setValues((prev) => ({ ...prev, name: item.name, id: item.id }));
    open();
  };

  const handleEdit = (values: IFormUpdate, helpers: FormikHelpers<IFormUpdate>) => {
    setIsQueryingUpdate(true);
    updateChecklistItem(token, {
      id: values.id,
      name: values.name,
    })
      .then((res) => {
        notify("Update Checklist Item", res?.message, res?.success ? "success" : "error");
        if (res.success) {
          helpers.resetForm();
        }
      })
      .catch((_err) => {
        notify("Update Checklist Item", "An error occurred", "error");
      })
      .finally(() => {
        setIsQueryingUpdate(false);
        fetchChecklist();
        close();
      });
  };

  const form = useFormik<IForm>({
    initialValues: {
      name: "",
    },
    onSubmit: (values, helpers) => {
      handleAdd(values, helpers);
    },
    validationSchema: schema,
  });

  const modalForm = useFormik<IFormUpdate>({
    initialValues: {
      id: 0,
      name: "",
    },
    onSubmit: (values, helpers) => {
      handleEdit(values, helpers);
    },
    validationSchema: schema,
  });

  const fetchChecklist = React.useCallback(
    (withLoader = true) => {
      setIsLoading(withLoader);
      getCheckList(token)
        .then((res) => {
          if (res.success) {
            setChecklist(res.data);
          }
        })
        .catch((_err) => {
          notify("Fetch Checklist", "An error occurred", "error");
        })
        .finally(() => {
          setIsLoading(false);
        });
    },
    [token]
  );

  React.useEffect(() => {
    fetchChecklist();
  }, [fetchChecklist]);

  const rows =
    checklist.length === 0 ? (
      <tr>
        <td colSpan={3}>
          <Center>
            <Text color={colors.titleText}>No Data</Text>
          </Center>
        </td>
      </tr>
    ) : (
      <>
        {checklist.map((item, index) => (
          <tr key={index}>
            <td>
              <Text color={colors.titleText}>{index + 1}</Text>
            </td>
            <td>
              <Text color={colors.titleText}>{item.name}</Text>
            </td>
            <td>
              <Group>
                <ActionIcon onClick={() => openEditModal(item)}>
                  <IconPencil size={18} stroke={1.2} color={colors.titleText} />
                </ActionIcon>
                <ActionIcon onClick={() => handleDelete(item.id)}>
                  <IconTrash size={18} stroke={1.2} color="red" />
                </ActionIcon>
              </Group>
            </td>
          </tr>
        ))}
      </>
    );

  return (
    <Card radius={"md"} shadow="md" h={"92vh"} py={"xs"} mb={"xs"}>
      <Stack>
        <Text fz={rem(25)} color={colors.titleText}>
          Checklist Management
        </Text>

        <Modal radius={"md"} opened={opened} onClose={close} centered withCloseButton={false}>
          <Stack>
            <Flex direction={"column"} justify={"flex-start"}>
              <TextInput
                radius="md"
                label="Checklist Item"
                name="name"
                id="name"
                value={modalForm.values.name}
                placeholder="Checklist Item"
                onChange={modalForm.handleChange}
                onBlur={modalForm.handleBlur}
                error={
                  modalForm.touched.name && modalForm.errors.name
                    ? `${modalForm.errors.name}`
                    : null
                }
                styles={{
                  root: {
                    flex: 1,
                  },
                }}
              />
              <Button
                loading={isQueryingUpdate}
                mt={"xl"}
                radius={"md"}
                variant="filled"
                type="button"
                onClick={() => modalForm.handleSubmit()}
              >
                Update
              </Button>
            </Flex>
          </Stack>
        </Modal>

        <Flex direction={"row"} justify={"flex-start"} align={"flex-start"}>
          <TextInput
            radius="md"
            label="Checklist Item"
            name="name"
            id="name"
            value={form.values.name}
            placeholder="Checklist Item Name"
            onChange={form.handleChange}
            onBlur={form.handleBlur}
            error={form.touched.name && form.errors.name ? `${form.errors.name}` : null}
            styles={{
              root: {
                flex: 1,
              },
            }}
          />
          <Button
            loading={isQuerying}
            mt={"xl"}
            ml={"md"}
            radius={"md"}
            variant="filled"
            type="button"
            onClick={() => form.handleSubmit()}
          >
            Add
          </Button>
        </Flex>

        <ScrollArea>
          <Table>
            <thead>
              <tr>
                <th>#</th>
                <th>Job Type</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={3}>
                    <Center mt={rem(15)}>
                      <Loader variant="dots" />
                    </Center>
                  </td>
                </tr>
              ) : (
                rows
              )}
            </tbody>
          </Table>
        </ScrollArea>
      </Stack>
    </Card>
  );
};

export default ChecklistManagement;
