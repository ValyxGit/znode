import { useWorkspaceDemoState } from "@/hooks/useWorkspaceDemoState";
import { DEMO_SEGMENTS } from "./fixtures/segments";
import { sameSegmentRules } from "./model/segments";

export function useCustomerSegments() {
  const [segments, setSegments] = useWorkspaceDemoState("segmentsByWorkspaceV1", DEMO_SEGMENTS, []);
  const resolved = segments.map((segment) => {
    if (segment.customerIds) return segment;
    const seed = DEMO_SEGMENTS.find(({ id }) => id === segment.id);
    return seed?.customerIds && sameSegmentRules(segment, seed)
      ? { ...segment, customerIds: seed.customerIds, customerCount: seed.customerIds.length }
      : segment;
  });
  return [resolved, setSegments] as const;
}
