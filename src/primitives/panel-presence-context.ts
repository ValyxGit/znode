import { createContext } from "react";

export const PanelPresenceContext = createContext<{
  open: boolean;
  onExitComplete: () => void;
} | null>(null);
