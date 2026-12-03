import { useApp } from "../context/AppContext";

export function useShowAccounting(): boolean {
  const { activeCustomerId } = useApp();
  return activeCustomerId !== "fynd";
}
