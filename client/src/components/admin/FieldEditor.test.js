import { describe, expect, it } from "vitest";
import { humanize, mergeShape } from "./FieldEditor";

describe("humanize", () => {
  it("turns field keys into readable labels", () => {
    expect(humanize("shortName")).toBe("Short Name");
    expect(humanize("skillGroups")).toBe("Skill Groups");
    expect(humanize("image_alt")).toBe("Image alt");
    expect(humanize("title")).toBe("Title");
  });
});

describe("mergeShape", () => {
  it("combines the keys of two objects", () => {
    expect(mergeShape({ title: "A" }, { title: "B", tags: ["x"] })).toEqual({
      title: "A",
      tags: ["x"],
    });
  });

  it("builds one sample from every item of a list", () => {
    const shape = mergeShape(
      [{ title: "Editools" }],
      [{ title: "UpHub", subjects: ["React"] }],
    );
    expect(shape).toEqual([{ title: "Editools", subjects: ["React"] }]);
  });

  it("keeps the other value when one side is missing", () => {
    expect(mergeShape(undefined, "text")).toBe("text");
    expect(mergeShape(["a"], undefined)).toEqual(["a"]);
  });
});
