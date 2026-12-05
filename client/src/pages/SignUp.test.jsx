import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import SignUp from "./SignUp";
import { apiRequest } from "../api";

// The API and the auth context are replaced with test doubles.
vi.mock("../api", () => ({ apiRequest: vi.fn() }));
const signIn = vi.fn();
vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({ signIn, user: null, checking: false }),
}));

function renderSignUp() {
  return render(
    <MemoryRouter initialEntries={["/signup"]}>
      <Routes>
        <Route path="/signup" element={<SignUp />} />
        <Route path="/dashboard" element={<h1>Dashboard page</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

async function fillForm(user, { password, confirm }) {
  await user.type(screen.getByLabelText("Name"), "John Demo");
  await user.type(screen.getByLabelText("Email address"), "john@portfolio.test");
  await user.type(screen.getByLabelText("Password"), password);
  await user.type(screen.getByLabelText("Confirm password"), confirm);
}

describe("SignUp page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the sign up form", () => {
    renderSignUp();
    expect(screen.getByRole("heading", { name: "Create an account" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign up" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/signin");
  });

  it("shows an error and does not call the API when the passwords don't match", async () => {
    const user = userEvent.setup();
    renderSignUp();

    await fillForm(user, { password: "secret123", confirm: "secret999" });
    await user.click(screen.getByRole("button", { name: "Sign up" }));

    expect(screen.getByRole("alert")).toHaveTextContent("The passwords don't match.");
    expect(apiRequest).not.toHaveBeenCalled();
  });

  it("creates the account, signs in and opens the dashboard", async () => {
    apiRequest.mockResolvedValueOnce({ message: "Successfully signed up!" });
    signIn.mockResolvedValueOnce({ email: "john@portfolio.test", role: "user" });
    const user = userEvent.setup();
    renderSignUp();

    await fillForm(user, { password: "secret123", confirm: "secret123" });
    await user.click(screen.getByRole("button", { name: "Sign up" }));

    expect(apiRequest).toHaveBeenCalledWith("/api/users", {
      method: "POST",
      body: JSON.stringify({ name: "John Demo", email: "john@portfolio.test", password: "secret123" }),
    });
    expect(signIn).toHaveBeenCalledWith("john@portfolio.test", "secret123");
    expect(await screen.findByRole("heading", { name: "Dashboard page" })).toBeInTheDocument();
  });

  it("shows the server's error message, e.g. for a duplicate email", async () => {
    apiRequest.mockRejectedValueOnce(new Error("Email already exists"));
    const user = userEvent.setup();
    renderSignUp();

    await fillForm(user, { password: "secret123", confirm: "secret123" });
    await user.click(screen.getByRole("button", { name: "Sign up" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Email already exists");
    expect(signIn).not.toHaveBeenCalled();
  });
});
