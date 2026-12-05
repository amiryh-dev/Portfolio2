import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { useConfirm } from "./ConfirmDialog";

// A small component that asks for confirmation and shows the answer.
function DeleteButton() {
  const [confirm, dialog] = useConfirm();
  const [answer, setAnswer] = useState("none");
  async function ask() {
    const ok = await confirm("“Editools” will be permanently deleted.", {
      title: "Delete this project?",
      confirmLabel: "Delete",
      danger: true,
    });
    setAnswer(ok ? "confirmed" : "cancelled");
  }
  return (
    <>
      <button onClick={ask}>Delete project</button>
      <p>Answer: {answer}</p>
      {dialog}
    </>
  );
}

describe("useConfirm / ConfirmDialog", () => {
  it("shows the dialog with its title and message", async () => {
    const user = userEvent.setup();
    render(<DeleteButton />);

    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Delete project" }));

    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(screen.getByText("Delete this project?")).toBeInTheDocument();
    expect(screen.getByText("“Editools” will be permanently deleted.")).toBeInTheDocument();
  });

  it("resolves true when the user confirms", async () => {
    const user = userEvent.setup();
    render(<DeleteButton />);

    await user.click(screen.getByRole("button", { name: "Delete project" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));

    expect(screen.getByText("Answer: confirmed")).toBeInTheDocument();
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("resolves false on Cancel and on Escape", async () => {
    const user = userEvent.setup();
    render(<DeleteButton />);

    await user.click(screen.getByRole("button", { name: "Delete project" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByText("Answer: cancelled")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Delete project" }));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(screen.getByText("Answer: cancelled")).toBeInTheDocument();
  });
});
