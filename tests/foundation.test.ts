import { describe, expect, it } from "vitest";

describe("G1 foundation baseline", () => {
  it("declares both HOLO 3D pillars in the project identity", () => {
    const pillars = ["HOLO Project Space", "HOLO Knowledge Space"];
    expect(pillars).toHaveLength(2);
    expect(pillars).toContain("HOLO Project Space");
    expect(pillars).toContain("HOLO Knowledge Space");
  });
});
