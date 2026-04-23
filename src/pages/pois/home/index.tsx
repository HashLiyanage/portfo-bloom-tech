import React from "react";
import { useStyles } from "./styles";
import {
  Button,
  Card,
  Center,
  Flex,
  Grid,
  Group,
  Image,
  Loader,
  Modal,
  Radio,
  ScrollArea,
  Stack,
  Text,
  TextInput,
  UnstyledButton,
  rem,
} from "@mantine/core";
import { GoogleMap, StandaloneSearchBox, useJsApiLoader } from "@react-google-maps/api";
import { useAuthContext } from "@contexts";
import { GOOGLE_API_KEY, GOOGLE_MAP_LIBRARIES } from "@api";
import { useDisclosure } from "@mantine/hooks";
import { addPoi, getPoiCounts, getPoiList, reverseGeocode, updatePoi } from "@services";
import { notify } from "@utility";
import { colors } from "@theme";
import { PoiTypesColor } from "@constants";
import { _PoiListCard, _PoiMarker } from "../components";
import * as yup from "yup";
import { FormikHelpers, useFormik } from "formik";
import { images, oldIconColors, oldIconNames } from "@markers";
import { IconCheck, IconSearch } from "@tabler/icons-react";

interface OwnProps {}

interface IForm {
  name: string;
  iconName: string;
  color: string;
  colorName: string;
  latitude: number;
  longitude: number;
  poiType: string;
  address: string;
}
const schema: yup.ObjectSchema<IForm> = yup.object().shape({
  name: yup.string().required("Name is required"),
  iconName: yup.string().required("Icon is required"),
  color: yup.string().required("Color is required"),
  colorName: yup.string().required("Color is required"),
  latitude: yup.number().required("Latitude is required"),
  longitude: yup.number().required("Longitude is required"),
  poiType: yup.string().required("POI Type is required"),
  address: yup.string().required("Address is required"),
});

const Pois: React.FC<OwnProps> = () => {
  const { theme, classes } = useStyles();
  const {
    state: { token },
  } = useAuthContext();
  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: GOOGLE_API_KEY,
    libraries: GOOGLE_MAP_LIBRARIES,
  });
  const [center, setCenter] = React.useState({
    lat: 37.78825,
    lng: -122.4324,
  });

  const [isLoading, setIsLoading] = React.useState(false);
  const [isFetching, setIsFetching] = React.useState(false);
  const [fetchAddress, setFetchAddress] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [pois, setPois] = React.useState<IPOI[]>([]);
  const [searchedPois, setSearchedPois] = React.useState<IPOI[]>([]);
  const [addPoiOpened, { close: addPoiClose, open: addPoiOpen }] = useDisclosure();
  const [editingPoi, setEditingPoi] = React.useState<IPOI | null>(null);
  const [isEditMode, setIsEditMode] = React.useState(false);
  const [poiCounts, setPoiCounts] = React.useState<IServiceCount>({
    business: 0,
    private: 0,
    total: 0,
  });

  const mapRef = React.useRef<google.maps.Map>();
  const searchBoxRef = React.useRef<google.maps.places.SearchBox>();

  const onMapLoad = React.useCallback((map: google.maps.Map) => {
    mapRef.current = map;
  }, []);

  const onSearchBoxLoad = React.useCallback((ref: google.maps.places.SearchBox) => {
    searchBoxRef.current = ref;
  }, []);

  const handleCloseModal = () => {
    addPoiClose();
    setEditingPoi(null);
    setIsEditMode(false);
    form.resetForm();
  };

  const handleCreatePoi = () => {
    setEditingPoi(null);
    setIsEditMode(false);
    form.resetForm();
    // Set default values for new POI
    form.setValues({
      color: colors.primary,
      iconName: "building",
      name: "",
      colorName: "black",
      latitude: center.lat,
      longitude: center.lng,
      poiType: "1",
      address: "",
    });
    addPoiOpen();
  };

  const handleEditPoi = (poi: IPOI) => {
    setEditingPoi(poi);
    setIsEditMode(true);
    // Populate form with existing POI data
    form.setValues({
      name: poi.poi_name,
      iconName: poi.marker_shape,
      color: poi.color === "black" ? colors.primary : poi.color, // Map color
      colorName: poi.color,
      latitude: parseFloat(poi.latitude),
      longitude: parseFloat(poi.longitude),
      poiType: poi.poi_type.toString(),
      address: poi.address || "",
    });
    addPoiOpen();
  };

  const onChangeSearch = (query: string) => {
    setSearchQuery(query);
    const fops = pois.filter(
      (value) =>
        value.address?.toLowerCase().includes(query.toLowerCase()) ||
        value.poi_name.toLowerCase().includes(query.toLowerCase())
    );
    setSearchedPois(fops);
  };

  const handleDblClickMap = (e: google.maps.MapMouseEvent) => {
    const lat = e.latLng?.lat();
    const lng = e.latLng?.lng();
    if (!lat || !lng) {
      notify("Lat Lng", "Invalid latitude & longitude", "error");
      return;
    }
    form.setValues((prev) => ({
      ...prev,
      latitude: lat,
      longitude: lng,
    }));
    addPoiOpen();
    setFetchAddress(true);
  };

  const onPlacesChanged = () => {
    const places = searchBoxRef?.current?.getPlaces();
    if (places?.length === 0 || places === undefined) return;
    const nextCenter = places[0].geometry?.location;
    if (nextCenter === undefined) return;
    setCenter({ lat: nextCenter.lat(), lng: nextCenter.lng() });
  };

  const goToPoi = React.useCallback(
    (lat: number, lng: number) => {
      mapRef?.current?.panTo({ lat, lng });
    },
    [mapRef]
  );

  const addMarker = (values: IForm, helpers: FormikHelpers<IForm>) => {
    setIsLoading(true);
    console.log("inside addMarker");
    addPoi(token, {
      address: values.address,
      marker_shape: values.iconName,
      color: values.colorName,
      latitude: values.latitude.toString(),
      longitude: values.longitude.toString(),
      poi_name: values.name,
      poi_type: parseInt(values.poiType, 10),
      company_name: "company_name",
      company_id: "company_id",
      person: "person",
      phone_no: "0123456",
      mobile_no: "0123456",
      email: "person@example.com",
      // zone_id: 3,
    })
      .then((res) => {
        console.log(res);
        notify("Poi", res?.message || "", res.success ? "success" : "error");
        if (res.success) {
          helpers.resetForm();
          handleCloseModal();
        }
      })
      .catch((_err) => {
        notify("Poi", "An error occurred", "error");
      })
      .finally(() => {
        setIsLoading(false);
        fetchPois();
      });
  };

  const updateMarker = (values: IForm, helpers: FormikHelpers<IForm>) => {
    if (!editingPoi) {
      notify("Poi", "No POI selected for editing", "error");
      return;
    }
    setIsLoading(true);
    console.log("inside updateMarker");
    updatePoi(token, {
      id: editingPoi.id,
      address: values.address,
      marker_shape: values.iconName,
      color: values.colorName,
      latitude: values.latitude.toString(),
      longitude: values.longitude.toString(),
      poi_name: values.name,
      poi_type: parseInt(values.poiType, 10),
    })
      .then((res) => {
        console.log(res);
        notify("Poi", res?.message || "", res.success ? "success" : "error");
        if (res.success) {
          helpers.resetForm();
          handleCloseModal();
        }
      })
      .catch((_err) => {
        notify("Poi", "An error occurred", "error");
      })
      .finally(() => {
        setIsLoading(false);
        fetchPois();
      });
  };

  const form = useFormik<IForm>({
    initialValues: {
      color: colors.primary,
      iconName: "building",
      name: "",
      colorName: "black",
      latitude: 0,
      longitude: 0,
      poiType: "1",
      address: "",
    },
    onSubmit: (values, helpers) => {
      console.log(values);
      if (isEditMode) {
        console.log("before updateMarker");
        updateMarker(values, helpers);
      } else {
      console.log("before addMarker");
      addMarker(values, helpers);
      }
    },
    validationSchema: schema,
  });

  const fetchPoiCounts = React.useCallback(() => {
    getPoiCounts(token)
      .then((res) => {
        if (res.success) {
          const counts: IServiceCount = {
            business: 0,
            private: 0,
            total: 0,
          };
          res.data.forEach((item) => {
            if (item.poi_type === 1) {
              counts.private = item.total;
            } else if (item.poi_type === 2) {
              counts.business = item.total;
            }
            counts.total = counts.private + counts.business;
          });
          setPoiCounts(counts);
        }
      })
      .catch((_err) => {
        notify("Poi Counts", "An Error occurred", "error");
        console.log(_err?.message);
      });
  }, [token]);

  const fetchPois = React.useCallback(() => {
    setIsFetching(true);
    getPoiList(token)
      .then((res) => {
        if (res.success) {
          setPois((_prev) => res.data.rows);
        }
      })
      .catch((_err) => {
        notify("Poi", "An Error occurred", "error");
      })
      .finally(() => {
        setIsFetching(false);
      });
  }, [token]);

  React.useEffect(() => {
    if (!fetchAddress) {
      return;
    }
    reverseGeocode({ lat: form.values.latitude, lng: form.values.longitude })
      .then((res) => {
        console.log("returned response =>", res);
        setFetchAddress(false);
        if (res.length > 0) {
          form.setValues((prev) => ({
            ...prev,
            address: res[0].address,
          }));
        } else {
          notify("Address", "No address found", "error");
        }
      })
      .catch((_err) => {
        notify("Poi", "An Error occurred", "error");
      })
      .finally(() => {
        setFetchAddress(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchAddress]);

  React.useEffect(() => {
    if (pois.length === 0) return;
    const lat = parseFloat(pois[0].latitude);
    const lng = parseFloat(pois[0].longitude);
    setCenter({ lat, lng });
    setSearchedPois(pois);
  }, [pois]);

  React.useEffect(() => {
    fetchPois();
    fetchPoiCounts();
  }, [fetchPois, fetchPoiCounts]);

  const rows = isFetching ? (
    <Stack>
      <Center>
        <Loader variant="dots" />
      </Center>
    </Stack>
  ) : (
    <>
      {searchedPois.length === 0 ? (
        <Stack>
          <Center>
            <Text>No Pois</Text>
          </Center>
        </Stack>
      ) : (
        <React.Fragment>
          {searchedPois.map((poi) => {
            return (
              <_PoiListCard
                key={poi.id}
                poi={poi}
                goToPoi={goToPoi}
                fetchPois={fetchPois}
                onEdit={handleEditPoi}
                onCreate={handleCreatePoi}
              />
            );
          })}
        </React.Fragment>
      )}
    </>
  );

  return (
    <Grid>
      <Grid.Col sm={12} md={3.5}>
        <Card shadow="sm" mb={"xs"} px={"xl"} py={"xs"} radius={"md"}>
          <Flex direction={"row"} justify={"space-between"}>
            <Stack align="center" spacing={"xs"}>
              <Text fw={"bold"} fz={rem(32)} color={colors.titleText}>
                {poiCounts.private}
              </Text>
              <Text color={PoiTypesColor.private}>Private</Text>
            </Stack>
            <Stack align="center" spacing={"xs"}>
              <Text fw={"bold"} fz={rem(32)} color={colors.titleText}>
                {poiCounts.business}
              </Text>
              <Text color={PoiTypesColor.business}>Business</Text>
            </Stack>
            <Stack align="center" spacing={"xs"}>
              <Text fw={"bold"} fz={rem(32)} color={colors.titleText}>
                {poiCounts.total}
              </Text>
              <Text color={PoiTypesColor.total}>Total</Text>
            </Stack>
          </Flex>
        </Card>

        <Flex gap={"md"} className={classes.searchContainer}>
          <TextInput
            placeholder="Search by any field"
            color={colors.titleText}
            mb="md"
            radius={"md"}
            icon={<IconSearch size={14} color={colors.borderColor} />}
            value={searchQuery}
            onChange={(e) => onChangeSearch(e.target?.value)}
            className={classes.searchInput}
            styles={{
              input: {
                color: colors.titleText,
              },
              label: {
                color: colors.titleText,
              },
            }}
          />
        </Flex>

        <ScrollArea type="scroll" h={{ md: "66vh" }}>
          {rows}
        </ScrollArea>
      </Grid.Col>

      <Grid.Col sm={12} md={8.5}>
        <Modal
          radius={"md"}
          opened={addPoiOpened}
          onClose={handleCloseModal}
          centered
          withCloseButton={false}
          title={isEditMode ? "Edit POI" : "Add POI"}
        >
          <Stack spacing={rem(6)}>
            <Radio.Group
              value={form.values.poiType}
              onChange={(value) => {
                form.setValues((prev) => ({ ...prev, poiType: value }));
              }}
              defaultValue={"1"}
            >
              <div className={classes.radioContainer}>
                <Radio value={"1"} label="Private" />
                <Radio value={"2"} label="Business" />
              </div>
            </Radio.Group>
            <TextInput
              required
              radius="md"
              withAsterisk={false}
              label="Name"
              name="name"
              id="name"
              value={form.values.name}
              placeholder="Name"
              onChange={form.handleChange}
              onBlur={form.handleBlur}
              error={form.touched.name && form.errors.name ? `${form.errors.name}` : null}
            />
            <TextInput
              required
              radius="md"
              withAsterisk={false}
              label="Latitude"
              name="latitude"
              id="latitude"
              value={form.values.latitude}
              placeholder="Latitude"
              onChange={form.handleChange}
              onBlur={form.handleBlur}
              error={
                form.touched.latitude && form.errors.latitude ? `${form.errors.latitude}` : null
              }
            />
            <TextInput
              required
              radius="md"
              withAsterisk={false}
              label="Longitude"
              name="longitude"
              id="longitude"
              value={form.values.longitude}
              placeholder="Longitude"
              onChange={form.handleChange}
              onBlur={form.handleBlur}
              error={
                form.touched.longitude && form.errors.longitude ? `${form.errors.longitude}` : null
              }
            />
            <TextInput
              required
              radius="md"
              withAsterisk={false}
              label="Address"
              name="address"
              id="address"
              value={form.values.address}
              placeholder="Address"
              onChange={form.handleChange}
              onBlur={form.handleBlur}
              error={form.touched.address && form.errors.address ? `${form.errors.address}` : null}
            />
            {/* <Flex direction={"row"} gap={"xs"} wrap={"wrap"}>
              {Object.entries(iconColors).map((value, index) => {
                const checked = value[1] === form.values.color;
                return (
                  <UnstyledButton
                    key={index}
                    onClick={() =>
                      form.setValues((prev) => ({
                        ...prev,
                        color: value[1],
                        colorName: value[0],
                      }))
                    }
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: theme.spacing.xs,
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      backgroundColor: value[1],
                      opacity: 0.7,
                    }}
                  >
                    {checked && (
                      <IconCheck
                        name="check"
                        size={22}
                        stroke={1.3}
                        color={colors.white}
                        style={{ opacity: 0.7 }}
                      />
                    )}
                  </UnstyledButton>
                );
              })}
            </Flex>

            <Flex direction={"row"} gap={"xs"} wrap={"wrap"}>
              {Object.entries(iconNames).map((value, index) => {
                console.log(value);
                return (
                  <UnstyledButton
                    key={index}
                    onClick={() =>
                      form.setValues((prev) => ({
                        ...prev,
                        iconName: value[1],
                      }))
                    }
                  >
                    <Image
                      src={images[`${value[1]}-${form.values.colorName}`]}
                      style={{
                        width: 32,
                        height: 32,
                      }}
                    />
                  </UnstyledButton>
                );
              })}
            </Flex> */}

            <Flex direction={"row"} gap={"xs"} wrap={"wrap"}>
              {Object.entries(oldIconColors).map((value, index) => {
                const checked = value[1] === form.values.color;
                return (
                  <UnstyledButton
                    key={index}
                    onClick={() =>
                      form.setValues((prev) => ({
                        ...prev,
                        color: value[1],
                        colorName: value[0],
                      }))
                    }
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: theme.spacing.xs,
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      backgroundColor: value[1],
                      opacity: 1,
                    }}
                  >
                    {checked && (
                      <IconCheck
                        name="check"
                        size={22}
                        stroke={1.3}
                        color={colors.white}
                        style={{ opacity: 0.7 }}
                      />
                    )}
                  </UnstyledButton>
                );
              })}
            </Flex>

            <Flex direction={"row"} gap={"xs"} wrap={"wrap"}>
              {Object.entries(oldIconNames).map((value, index) => {
                console.log(value);
                return (
                  <UnstyledButton
                    key={index}
                    onClick={() =>
                      form.setValues((prev) => ({
                        ...prev,
                        iconName: value[1],
                      }))
                    }
                  >
                    <Image
                      src={images[`${value[1]}-${form.values.colorName}`]}
                      style={{
                        width: 24,
                        height: 24,
                      }}
                    />
                  </UnstyledButton>
                );
              })}
            </Flex>
            <Group position="right">
              <Button
                radius={"md"}
                variant="outline"
                type="button"
                onClick={() => {
                  form.resetForm();
                  addPoiClose();
                }}
              >
                Cancel
              </Button>
              <Button
                radius={"md"}
                variant="filled"
                type="button"
                onClick={() => form.handleSubmit()}
                loading={isLoading}
              >
                {isEditMode ? "Update" : "Add"}
              </Button>
            </Group>
          </Stack>
        </Modal>
        {isLoaded ? (
          <GoogleMap
            center={center}
            onLoad={onMapLoad}
            mapContainerStyle={{
              width: "100%",
              height: "88vh",
              borderRadius: theme.radius.md,
            }}
            zoom={15}
            onDblClick={handleDblClickMap}
          >
            {searchedPois.map((poi) => {
              return <_PoiMarker key={poi.id} poi={poi} />;
            })}
            <StandaloneSearchBox onLoad={onSearchBoxLoad} onPlacesChanged={onPlacesChanged}>
              <input type="text" placeholder="Search" className={classes.input} />
            </StandaloneSearchBox>
          </GoogleMap>
        ) : (
          <div>Loading...</div>
        )}
      </Grid.Col>
    </Grid>
  );
};

export { Pois };
