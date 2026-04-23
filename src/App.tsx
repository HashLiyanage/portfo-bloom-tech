import React from "react";
import { Notifications } from "@mantine/notifications";
import { DatesProvider } from "@mantine/dates";
import { ModalsProvider } from "@mantine/modals";
import { MantineProvider } from "@mantine/core";
import { AuthProvider } from "@contexts";
import { MainApp } from "@routes";
import { _DataLoader, _SocketWrapper } from "@components";

type PrimaryColorChoice =
  | "primary"
  | "dark"
  | "gray"
  | "red"
  | "pink"
  | "grape"
  | "violet"
  | "indigo"
  | "blue"
  | "cyan"
  | "teal"
  | "green"
  | "lime"
  | "yellow"
  | "orange";
interface ThemeColorContext {
  setColor: React.Dispatch<React.SetStateAction<PrimaryColorChoice>>;
  color: PrimaryColorChoice;
}
const ThemeColorContext = React.createContext<ThemeColorContext>({
  setColor: () => {},
  color: "primary",
});

// eslint-disable-next-line react-refresh/only-export-components
export const useThemeColorContext = () => React.useContext(ThemeColorContext);

function App() {
  const [primaryColor, setPrimaryColor] =
    React.useState<PrimaryColorChoice>("primary");
  return (
    <MantineProvider
      withGlobalStyles
      withNormalizeCSS
      withCSSVariables
      theme={{
        colorScheme: "light",
        fontFamily:
          "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        headings: {
          fontFamily:
            "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          fontWeight: 700,
        },
        defaultRadius: "md",
        colors: {
          primary: [
            "#E6FBEE", // 0
            "#C2F4D3", // 1
            "#9CEBB7", // 2
            "#6FE19A", // 3
            "#3DD67D", // 4
            "#1ACE6B", // 5
            "#00C853", // 6 — brand primary (used as primaryShade)
            "#00A847", // 7 — hover
            "#00833A", // 8
            "#05330D", // 9 — deep brand (used for headers/nav)
          ],
          brandDark: [
            "#E8F0EA",
            "#C9DCCD",
            "#9CBEA4",
            "#6F9F78",
            "#4A8455",
            "#2D6A38",
            "#1A5224",
            "#0E4118",
            "#083810",
            "#05330D",
          ],
          accent: [
            "#FFF1E0",
            "#FFD9B3",
            "#FFC080",
            "#FFA64D",
            "#FF8E26",
            "#FF7A0D",
            "#FF6D00", // 6 — brand accent
            "#E55F00",
            "#CC5400",
            "#A34300",
          ],
        },
        primaryColor: primaryColor,
        primaryShade: { light: 6, dark: 6 },
        focusRing: "never",
        components: {
          Paper: {
            defaultProps: {
              radius: "md",
            },
          },
          Card: {
            defaultProps: {
              radius: "md",
              shadow: "sm",
              withBorder: true,
            },
            styles: {
              root: {
                transition:
                  "transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease",
              },
            },
          },
          Button: {
            defaultProps: {
              radius: "md",
            },
            styles: {
              root: {
                fontWeight: 600,
                transition:
                  "transform 120ms ease, box-shadow 120ms ease, background-color 120ms ease",
              },
            },
          },
          ActionIcon: {
            styles: {
              root: {
                transition: "background-color 120ms ease, color 120ms ease",
              },
            },
          },
          TextInput: { defaultProps: { radius: "md" } },
          PasswordInput: { defaultProps: { radius: "md" } },
          Select: { defaultProps: { radius: "md" } },
          NumberInput: { defaultProps: { radius: "md" } },
          Textarea: { defaultProps: { radius: "md" } },
          Badge: { defaultProps: { radius: "sm" } },
          Modal: { defaultProps: { radius: "md", shadow: "xl" } },
        },
      }}
    >
      {/* <Notifications position="top-right" zIndex={2077} /> */}
      <DatesProvider settings={{ locale: "en-US" }}>
        <ThemeColorContext.Provider
          value={{ setColor: setPrimaryColor, color: primaryColor }}
        >
          <ModalsProvider>
            <AuthProvider>
              {/* <AuthInit>
                <DevicesReducerProvider>
                  <DevicesProvider>
                    <AllUsersProvider>
                      <OperatorsProvider>
                        <ServicesProvider>
                          <AlarmDescProvider> */}
              <_DataLoader>
                <MainApp />
              </_DataLoader>
              {/* </AlarmDescProvider>
                        </ServicesProvider>
                      </OperatorsProvider>
                    </AllUsersProvider>
                  </DevicesProvider>
                </DevicesReducerProvider>
              </AuthInit> */}
            </AuthProvider>
          </ModalsProvider>
        </ThemeColorContext.Provider>
      </DatesProvider>
    </MantineProvider>
  );
}

export default App;
