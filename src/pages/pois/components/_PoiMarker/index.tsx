import React from "react";
import { useStyles } from "./styles";
import { InfoWindow, Marker } from "@react-google-maps/api";
import { images } from "@markers";

interface OwnProps {
  poi: IPOI;
}

const _PoiMarker: React.FC<OwnProps> = ({ poi }) => {
  useStyles();
  const [selected, setSelected] = React.useState<IPOI | null>(null);
  const lat = parseFloat(poi.latitude);
  const lng = parseFloat(poi.longitude);
  return (
    <Marker
      position={{
        lat: lat,
        lng: lng,
      }}
      icon={{
        url: images[`${poi.marker_shape}-${poi.color}`],
        scaledSize: new window.google.maps.Size(32, 32),
      }}
      // icon={{
      //   url: `data:image/svg+xml,${encodeURIComponent(svg_path)}`,
      //   fillColor: colors.primary,
      //   strokeColor: colors.primary,
      //   fillOpacity: 1,
      //   scaledSize: new window.google.maps.Size(50, 50),
      // }}
      onClick={() => {
        setSelected(poi);
      }}
    >
      {selected ? (
        <InfoWindow
          onCloseClick={() => {
            setSelected(null);
          }}
        >
          <div>
            <h2>{selected.poi_name}</h2>
          </div>
        </InfoWindow>
      ) : null}
    </Marker>
  );
};

export { _PoiMarker };
