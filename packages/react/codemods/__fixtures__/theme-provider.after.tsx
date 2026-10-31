import { ThemeProvider, Button } from "@mild-ui/react";

export const Light = () => (
  <ThemeProvider defaultColorMode="light">
    <Button>Save</Button>
  </ThemeProvider>
);

export const Controlled = ({ mode, setMode }) => (
  <ThemeProvider colorMode={mode} onColorModeChange={setMode}>
    <Button>Save</Button>
  </ThemeProvider>
);
