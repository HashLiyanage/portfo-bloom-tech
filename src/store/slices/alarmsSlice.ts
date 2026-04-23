import { createSlice } from "@reduxjs/toolkit";
import {
  idlingOn,
  idlingOff,
  ignitionOn,
  ignitionOff,
  mainPowerOn,
  mainPowerOff,
  crash,
  batterLow,
  batteryInfo,
} from "./devicesSlice";
import { DateTime } from "luxon";

interface State {
  alarms: IReduxAlarm[];
}

const initialState: State = {
  alarms: [],
};

const alarmsSlice = createSlice({
  name: "alarms",
  initialState: initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(idlingOn, (state, action) => {
      const data = action.payload;
      state.alarms.unshift({
        IMEI: data.IMEI,
        alarm_name: data.alarm_name,
        command_type_id: data.command_type_id,
        device_name: data.device_name,
        gps_time: data.gps_time,
      });
    });
    builder.addCase(idlingOff, (state, action) => {
      const data = action.payload;
      state.alarms.unshift({
        IMEI: data.IMEI,
        alarm_name: data.alarm_name,
        command_type_id: data.command_type_id,
        device_name: data.device_name,
        gps_time: data.gps_time,
      });
    });

    builder.addCase(ignitionOn, (state, action) => {
      const data = action.payload;
      state.alarms.unshift({
        IMEI: data.IMEI,
        alarm_name: data.alarm_name,
        command_type_id: data.command_type_id,
        device_name: data.device_name,
        gps_time: data.gps_time,
      });
    });
    builder.addCase(ignitionOff, (state, action) => {
      const data = action.payload;
      state.alarms.unshift({
        IMEI: data.IMEI,
        alarm_name: data.alarm_name,
        command_type_id: data.command_type_id,
        device_name: data.device_name,
        gps_time: data.gps_time,
      });
    });

    builder.addCase(mainPowerOn, (state, action) => {
      const data = action.payload;
      state.alarms.unshift({
        IMEI: data.IMEI,
        alarm_name: data.alarm_name,
        command_type_id: data.command_type_id,
        device_name: data.device_name,
        gps_time: data.gps_time,
      });
    });
    builder.addCase(mainPowerOff, (state, action) => {
      const data = action.payload;
      state.alarms.unshift({
        IMEI: data.IMEI,
        alarm_name: data.alarm_name,
        command_type_id: data.command_type_id,
        device_name: data.device_name,
        gps_time: data.gps_time,
      });
    });

    builder.addCase(crash, (state, action) => {
      const data = action.payload;
      state.alarms.unshift({
        IMEI: data.IMEI,
        alarm_name: data.alarm_name,
        command_type_id: data.command_type_id,
        device_name: data.device_name,
        gps_time: data.gps_time,
      });
    });
    builder.addCase(batterLow, (state, action) => {
      const data = action.payload;
      state.alarms.unshift({
        IMEI: data.IMEI,
        alarm_name: data.alarm_name,
        command_type_id: data.command_type_id,
        device_name: data.device_name,
        gps_time: data.gps_time,
      });
    });
    builder.addCase(batteryInfo, (state, action) => {
      const data = action.payload;
      state.alarms.unshift({
        IMEI: data.IMEI,
        alarm_name: "Battery Info",
        command_type_id: data.command_type_id,
        device_name: "",
        gps_time: DateTime.now().toUTC().toString(),
      });
    });
  },
});

export { alarmsSlice };
// export const {} = alarmsSlice.actions;
export const alarmsReducer = alarmsSlice.reducer;
