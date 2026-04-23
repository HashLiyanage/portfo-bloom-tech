import { Flex, Tooltip } from "@mantine/core";
import { colors } from "@theme";
import { BiSolidCarCrash, BiInfoCircle } from "react-icons/bi";
import { LuPower, LuPowerOff } from "react-icons/lu";
import { MdBattery20, MdOutlineQuestionMark } from "react-icons/md";
import { TbBellFilled, TbEngine, TbEngineOff, TbClockCheck, TbClockX } from "react-icons/tb";
import styles from "./_VehicleListCardInfoSection.module.css";

interface OwnProps {
  alarms: IReduxAlarm[];
  hasAlarms: boolean;
  setHasAlarms: React.Dispatch<React.SetStateAction<boolean>>;
}
export const _RecentAlarms: React.FC<OwnProps> = ({ alarms, hasAlarms, setHasAlarms }) => {
  return (
    <Flex columnGap={"xs"} mr={"xs"}>
      {alarms.map((alarm, index) => {
        let icon = <TbBellFilled size={22} color={colors.error} />;
        if (alarm.command_type_id === 6) {
          icon = (
            <TbEngine
              size={22}
              color={index === 0 && hasAlarms ? colors.error : colors.titleText}
              className={index === 0 && hasAlarms ? styles.alarm : ""}
            />
          );
        } else if (alarm.command_type_id === 7) {
          icon = (
            <TbEngineOff
              size={22}
              color={index === 0 && hasAlarms ? colors.error : colors.titleText}
              className={index === 0 && hasAlarms ? styles.alarm : ""}
            />
          );
        } else if (alarm.command_type_id === 3) {
          icon = (
            <LuPower
              size={22}
              color={index === 0 && hasAlarms ? colors.error : colors.titleText}
              className={index === 0 && hasAlarms ? styles.alarm : ""}
            />
          );
        } else if (alarm.command_type_id === 4) {
          icon = (
            <LuPowerOff
              size={22}
              color={index === 0 && hasAlarms ? colors.error : colors.titleText}
              className={index === 0 && hasAlarms ? styles.alarm : ""}
            />
          );
        } else if (alarm.command_type_id === 14) {
          icon = (
            <TbClockCheck
              size={22}
              color={index === 0 && hasAlarms ? colors.error : colors.titleText}
              className={index === 0 && hasAlarms ? styles.alarm : ""}
            />
          );
        } else if (alarm.command_type_id === 15) {
          icon = (
            <TbClockX
              size={22}
              color={index === 0 && hasAlarms ? colors.error : colors.titleText}
              className={index === 0 && hasAlarms ? styles.alarm : ""}
            />
          );
        } else if (alarm.command_type_id === 16) {
          icon = (
            <BiSolidCarCrash
              size={22}
              color={index === 0 && hasAlarms ? colors.error : colors.titleText}
              className={index === 0 && hasAlarms ? styles.alarm : ""}
            />
          );
        } else if (alarm.command_type_id === 13) {
          icon = (
            <BiInfoCircle
              size={22}
              color={index === 0 && hasAlarms ? colors.error : colors.titleText}
              className={index === 0 && hasAlarms ? styles.alarm : ""}
            />
          );
        } else if (alarm.command_type_id === 5) {
          icon = (
            <MdBattery20
              size={22}
              color={index === 0 && hasAlarms ? colors.error : colors.titleText}
              className={index === 0 && hasAlarms ? styles.alarm : ""}
            />
          );
        } else {
          icon = (
            <MdOutlineQuestionMark
              size={22}
              color={index === 0 && hasAlarms ? colors.error : colors.titleText}
              className={index === 0 && hasAlarms ? styles.alarm : ""}
            />
          );
        }
        return (
          <Tooltip label={alarm.alarm_name || "N/A"}>
            <Flex onClick={() => setHasAlarms(false)}>{icon}</Flex>
          </Tooltip>
        );
      })}
    </Flex>
  );
};
