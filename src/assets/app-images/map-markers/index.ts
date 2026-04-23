import RedCar from "../3d-car-top-view-red.png";
import WhiteCar from "../3d-car-top-view-white.png";
import BlueTruck from "../3d-truck-top-view-blue.png";
import Forklift from "../forklift.png";
import BikeRider from "../bike-rider.png";
import MarkerPin from "../marker-pin.png";
import RacingFlag from "../racing-flag.png";
import MBDPalletStack from "./mbd-pallet-stacker.png";
import MEPalletStack from "./me-pallet-stacker.png";
import MEBPalletTruck from "./meb-pallet-truck.png";
import MFMFZReachTruck from "./mf-mfz-reach-truck.png";
import MGTOWTractor from "./mg-tow-tractor.png";
import MHAOrderPicker from "./mha-order-picker.png";
import MKCounterBalanceForklift from "./mk-counter-balance-forklift.png";
import TFCMutliDirectionalForklift from "./tfc-multi-directional-forklift.png";

import TRUCK from "../truck.png";
import GREENTRUCK from "../green-truck.png";
import GREYTRUCK from "../grey-truck.png";

import REDCONTAINER from "../red-container.png";
import GREENCONTAINER from "../green-container.png";
import GREYCONTAINER from "../grey-container.png";

import REDTRUCK from "../redtruck.svg";
// import GREENTRUCK from "../greentruck.svg";
// import GREYTRUCK from "../greytruck.svg";
import POIS from "../icons8-location-96.png";

interface IMapMarker {
  name: string;
  size: {
    width: number;
    height: number;
  };
  icon: string;
  offset: { x: number; y: number };
  rotate: number;
  anchor: { x: number; y: number };
  imageResizeMethod: "auto" | "scale" | "resize" | undefined;
  imageResizeMode: "contain" | "cover" | "stretch" | "repeat" | "center";
}

export const mapMarkers: Record<string, IMapMarker> = {
  "pois": {
    name: "red-pois",
    icon: POIS,
    size: {
      width: 72,
      height: 32,
    },
    offset: { x: 0.0, y: 0.0 },
    anchor: { x: 0.2, y: 0.25 },
    rotate: 15,
    imageResizeMethod: "auto",
    imageResizeMode: "contain",
  },
  "truck": {
    name: "truck",
    icon: TRUCK,
    size: {
      width: 72,
      height: 32,
    },
    offset: { x: 0.0, y: 0.0 },
    anchor: { x: 0.2, y: 0.25 },
    rotate: 15,
    imageResizeMethod: "auto",
    imageResizeMode: "contain",
  },
  "greentruck": {
    name: "greentruck",
    icon: GREENTRUCK,
    size: {
      width: 72,
      height: 32,
    },
    offset: { x: 0.0, y: 0.0 },
    anchor: { x: 0.2, y: 0.25 },
    rotate: 15,
    imageResizeMethod: "auto",
    imageResizeMode: "contain",
  },
  "greytruck": {
    name: "greytruck",
    icon: GREYTRUCK,
    size: {
      width: 72,
      height: 32,
    },
    offset: { x: 0.0, y: 0.0 },
    anchor: { x: 0.2, y: 0.25 },
    rotate: 15,
    imageResizeMethod: "auto",
    imageResizeMode: "contain",
  },
  "red-container": {
    name: "red-container",
    icon: REDCONTAINER,
    size: {
      width: 72,
      height: 32,
    },
    offset: { x: 0.0, y: 0.0 },
    anchor: { x: 0.2, y: 0.25 },
    rotate: 15,
    imageResizeMethod: "auto",
    imageResizeMode: "contain",
  },
  "green-container": {
    name: "green-container",
    icon: GREENCONTAINER,
    size: {
      width: 170,
      height: 32,
    },
    offset: { x: 0.0, y: 0.0 },
    anchor: { x: 0.2, y: 0.25 },
    rotate: 15,
    imageResizeMethod: "auto",
    imageResizeMode: "contain",
  },
  "grey-container": {
    name: "grey-container",
    icon: GREYCONTAINER,
    size: {
      width: 170,
      height: 32,
    },
    offset: { x: 0.0, y: 0.0 },
    anchor: { x: 0.2, y: 0.25 },
    rotate: 15,
    imageResizeMethod: "auto",
    imageResizeMode: "contain",
  },
  "redtruck": {
    name: "redtruck",
    icon: REDTRUCK,
    size: {
      width: 72,
      height: 32,
    },
    offset: { x: 0.0, y: 0.0 },
    anchor: { x: 0.2, y: 0.25 },
    rotate: 15,
    imageResizeMethod: "auto",
    imageResizeMode: "contain",
  },
  "greentruck": {
    name: "greentruck",
    icon: GREENTRUCK,
    size: {
      width: 72,
      height: 32,
    },
    offset: { x: 0.0, y: 0.0 },
    anchor: { x: 0.2, y: 0.25 },
    rotate: 15,
    imageResizeMethod: "auto",
    imageResizeMode: "contain",
  },
  "greytruck": {
    name: "greytruck",
    icon: GREYTRUCK,
    size: {
      width: 72,
      height: 32,
    },
    offset: { x: 0.0, y: 0.0 },
    anchor: { x: 0.2, y: 0.25 },
    rotate: 15,
    imageResizeMethod: "auto",
    imageResizeMode: "contain",
  },



  "mbd-pallet-stack": {
    name: "mbd-pallet-stack",
    icon: MBDPalletStack,
    size: {
      width: 72,
      height: 32,
    },
    offset: { x: 0.0, y: 0.0 },
    anchor: { x: 0.2, y: 0.25 },
    rotate: 15,
    imageResizeMethod: "auto",
    imageResizeMode: "contain",
  },
  "me-pallet-stack": {
    name: "me-pallet-stack",
    icon: MEPalletStack,
    size: {
      width: 72,
      height: 32,
    },
    offset: { x: 0.0, y: 0.0 },
    anchor: { x: 0.2, y: 0.25 },
    rotate: 15,
    imageResizeMethod: "auto",
    imageResizeMode: "contain",
  },
  "meb-pallet-truck": {
    name: "meb-pallet-truck",
    icon: MEBPalletTruck,
    size: {
      width: 72,
      height: 32,
    },
    offset: { x: 0.0, y: 0.0 },
    anchor: { x: 0.2, y: 0.25 },
    rotate: 15,
    imageResizeMethod: "auto",
    imageResizeMode: "contain",
  },
  "mf-mfz-reach-truck": {
    name: "mf-mfz-reach-truck",
    icon: MFMFZReachTruck,
    size: {
      width: 72,
      height: 32,
    },
    offset: { x: 0.0, y: 0.0 },
    anchor: { x: 0.2, y: 0.25 },
    rotate: 15,
    imageResizeMethod: "auto",
    imageResizeMode: "contain",
  },
  "mg-tow-tractor": {
    name: "mg-tow-tractor",
    icon: MGTOWTractor,
    size: {
      width: 72,
      height: 32,
    },
    offset: { x: 0.0, y: 0.0 },
    anchor: { x: 0.2, y: 0.25 },
    rotate: 15,
    imageResizeMethod: "auto",
    imageResizeMode: "contain",
  },
  "mha-order-picker": {
    name: "mha-order-picker",
    icon: MHAOrderPicker,
    size: {
      width: 72,
      height: 32,
    },
    offset: { x: 0.0, y: 0.0 },
    anchor: { x: 0.2, y: 0.25 },
    rotate: 15,
    imageResizeMethod: "auto",
    imageResizeMode: "contain",
  },
  "mk-counter-balance-forklift": {
    name: "mk-counter-balance-forklift",
    icon: MKCounterBalanceForklift,
    size: {
      width: 72,
      height: 32,
    },
    offset: { x: 0.0, y: 0.0 },
    anchor: { x: 0.2, y: 0.25 },
    rotate: 15,
    imageResizeMethod: "auto",
    imageResizeMode: "contain",
  },
  "tfc-multi-directional-forklift": {
    name: "tfc-multi-directional-forklift",
    icon: TFCMutliDirectionalForklift,
    size: {
      width: 72,
      height: 32,
    },
    offset: { x: 0.0, y: 0.0 },
    anchor: { x: 0.2, y: 0.25 },
    rotate: 15,
    imageResizeMethod: "auto",
    imageResizeMode: "contain",
  },
  "red-car-top": {
    name: "red-car-top",
    icon: RedCar,
    size: {
      width: 35,
      height: 35,
    },
    offset: { x: 0.0, y: 0.0 },
    anchor: { x: 0.2, y: 0.25 },
    rotate: 15,
    imageResizeMethod: "auto",
    imageResizeMode: "contain",
  },
  "white-car-top": {
    name: "white-car-top",
    icon: WhiteCar,
    size: {
      width: 32,
      height: 32,
    },
    offset: { x: 0.0, y: 0.0 },
    anchor: { x: 0.2, y: 0.25 },
    rotate: 15,
    imageResizeMethod: "auto",
    imageResizeMode: "contain",
  },
  "blue-truck-top": {
    name: "blue-truck-top",
    icon: BlueTruck,
    size: {
      width: 56,
      height: 56,
    },
    offset: { x: 0.0, y: 0.0 },
    anchor: { x: 0.2, y: 0.25 },
    rotate: 15,
    imageResizeMethod: "auto",
    imageResizeMode: "contain",
  },
  "forklift-side-left": {
    name: "forklift-side-left",
    icon: Forklift,
    size: {
      width: 32,
      height: 32,
    },
    offset: { x: 0.0, y: 0.0 },
    anchor: { x: 0.2, y: 0.25 },
    rotate: 15,
    imageResizeMethod: "auto",
    imageResizeMode: "contain",
  },
  "biker-rider-top": {
    name: "biker-rider-top",
    icon: BikeRider,
    size: {
      width: 32,
      height: 32,
    },
    offset: { x: 0.0, y: 0.0 },
    anchor: { x: 0.25, y: 0.25 },
    rotate: 15,
    imageResizeMethod: "auto",
    imageResizeMode: "contain",
  },
  "marker-pin": {
    name: "marker-pin",
    icon: MarkerPin,
    size: {
      width: 32,
      height: 32,
    },
    offset: { x: 0.0, y: 0.0 },
    anchor: { x: 0.2, y: 0.25 },
    rotate: 15,
    imageResizeMethod: "auto",
    imageResizeMode: "contain",
  },
  "racing-flag": {
    name: "racing-flag",
    icon: RacingFlag,
    size: {
      width: 32,
      height: 32,
    },
    offset: { x: 16, y: -14 },
    anchor: { x: 0.5, y: 1.0 },
    rotate: -70,
    imageResizeMethod: "auto",
    imageResizeMode: "contain",
  },
};
