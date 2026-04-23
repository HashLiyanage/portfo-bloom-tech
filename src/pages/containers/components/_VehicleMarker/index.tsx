import React from "react";
import { useStyles } from "./styles";
import { InfoWindow, Marker, MarkerF } from "@react-google-maps/api";
import { mapMarkers } from "@map-markers";
import { Drawer } from "@mantine/core";
import { _SelectedVehicleInfoCard } from "..";
import { useDisclosure } from "@mantine/hooks";

interface OwnProps {
  vehicle: IVehicleWithDevice | undefined;
  location: { lat: number; lng: number } | undefined;
  withInfoDrawer?: boolean;
}

const _VehicleMarker: React.FC<OwnProps> = ({ vehicle, location, withInfoDrawer = false }) => {
  useStyles();
  console.log(location);
  const [selected, setSelected] = React.useState<IVehicle | null>(null);
  const [opened, { open, close }] = useDisclosure(false);

  if (vehicle === undefined || location === undefined) {
    return null;
  }
  return (
    <MarkerF
      position={{
        lat: location.lat,
        lng: location.lng,
      }}
      // mapMarkers[`${vehicle.icon}`].icon
      icon={{
        url: vehicle.type=='truck' ? 
        mapMarkers['truck'].icon :
        vehicle.status=='ready' ? mapMarkers['green-container'].icon : mapMarkers['red-container'].icon,
        
        
        
        // mapMarkers[`${vehicle.icon}`]
        //   ? mapMarkers[`${vehicle.icon}`].icon
        //   : mapMarkers["marker-pin"].icon,
        scaledSize: new google.maps.Size(vehicle.type=='truck'?72:52, 56),
      }}
      onClick={() => {
        if (!withInfoDrawer) {
          setSelected(vehicle);
        }
        open();
      }}
    >
      {withInfoDrawer && (
        <Drawer
          withinPortal
          withCloseButton
          withOverlay
          opened={opened}
          onClose={close}
          title="Info"
        >
          <_SelectedVehicleInfoCard item={vehicle} onClick={() => {}} />
        </Drawer>
      )}
      {selected ? (
        <InfoWindow
          onCloseClick={() => {
            setSelected(null);
          }}
        >
          <div>
            <h2>{selected.reg_no}</h2>
          </div>
        </InfoWindow>
      ) : null}
    </MarkerF>
  );
};

export { _VehicleMarker };
