import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import CollectionManager, { QUALIFICATION_FIELDS } from "./CollectionManager";
import { apiRequest } from "../../api";

vi.mock("../../api", () => ({ apiRequest: vi.fn() }));

const qualifications = [
  { _id: "q1", title: "Software Engineering Technology", institution: "Centennial College", date: "2026" },
  { _id: "q2", title: "Bachelor’s · Computer Software", institution: "SAMA College", date: "Completed" },
];

function renderManager({ isAdmin }) {
  const onItemsChange = vi.fn();
  render(
    <CollectionManager
      endpoint="/api/qualifications"
      fields={QUALIFICATION_FIELDS}
      noun="qualification"
      describe={(q) => q.institution}
      token="test-token"
      isAdmin={isAdmin}
      initialItems={qualifications}
      onItemsChange={onItemsChange}
      onUnauthorized={vi.fn()}
    />,
  );
  return { onItemsChange };
}

describe("CollectionManager (Education)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // GET /api/qualifications returns the list.
    apiRequest.mockImplementation((path, options = {}) =>
      Promise.resolve(options.method ? {} : qualifications),
    );
  });

  it("a regular user can only view entries", async () => {
    const user = userEvent.setup();
    renderManager({ isAdmin: false });

    expect(screen.queryByRole("button", { name: /Add qualification/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Edit/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Delete/ })).not.toBeInTheDocument();

    await user.click(screen.getAllByRole("button", { name: /View/ })[0]);
    const title = screen.getByLabelText(/Title/);
    expect(title).toHaveValue("Software Engineering Technology");
    expect(title).toHaveAttribute("readonly");
    expect(screen.queryByRole("button", { name: /Save/ })).not.toBeInTheDocument();
  });

  it("an admin can add a qualification (POST with the token)", async () => {
    const user = userEvent.setup();
    const { onItemsChange } = renderManager({ isAdmin: true });

    await user.click(screen.getByRole("button", { name: /Add qualification/ }));
    await user.type(screen.getByLabelText(/Title/), "Full-Stack Certificate");
    await user.type(screen.getByLabelText(/Institution/), "Online course");
    await user.type(screen.getByLabelText(/Subjects/), "React{Enter}Express");
    await user.click(screen.getByRole("button", { name: "Add qualification" }));

    expect(apiRequest).toHaveBeenCalledWith(
      "/api/qualifications",
      expect.objectContaining({ method: "POST", token: "test-token" }),
    );
    const body = JSON.parse(apiRequest.mock.calls.find(([, o]) => o?.method === "POST")[1].body);
    expect(body).toMatchObject({
      title: "Full-Stack Certificate",
      institution: "Online course",
      subjects: ["React", "Express"],
    });
    expect(await screen.findByText("“Full-Stack Certificate” was added.")).toBeInTheDocument();
    expect(onItemsChange).toHaveBeenCalled();
  });

  it("an admin must confirm before an entry is deleted", async () => {
    const user = userEvent.setup();
    renderManager({ isAdmin: true });

    const firstRow = screen.getByText("Software Engineering Technology").closest("li");
    await user.click(within(firstRow).getByRole("button", { name: /Delete/ }));

    const dialog = screen.getByRole("alertdialog");
    expect(dialog).toHaveTextContent("Delete this qualification?");
    expect(apiRequest).not.toHaveBeenCalledWith("/api/qualifications/q1", expect.anything());

    await user.click(within(dialog).getByRole("button", { name: "Delete" }));
    expect(apiRequest).toHaveBeenCalledWith("/api/qualifications/q1", {
      method: "DELETE",
      token: "test-token",
    });
    expect(await screen.findByText("“Software Engineering Technology” was deleted.")).toBeInTheDocument();
  });
});
