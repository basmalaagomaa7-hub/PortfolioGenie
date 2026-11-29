import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "../App";
import { AuthProvider } from "../context/AuthContext";

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );
}

async function fillRegister(user: ReturnType<typeof userEvent.setup>, password = "abcd1234", confirm = "abcd1234") {
  await user.type(screen.getByLabelText("Full name"), "Maryooma");
  await user.type(screen.getByLabelText("Email"), "mary@example.com");
  await user.type(screen.getByLabelText("Password"), password);
  await user.type(screen.getByLabelText("Confirm password"), confirm);
}

describe("authentication flow", () => {
  it("TC-01: shows errors when the register form is submitted empty", async () => {
    const user = userEvent.setup();
    renderAt("/register");
    await user.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByText("Enter your full name.")).toBeInTheDocument();
    expect(screen.getByText("Enter your email address.")).toBeInTheDocument();
  });

  it("TC-02: shows an error when passwords don't match", async () => {
    const user = userEvent.setup();
    renderAt("/register");
    await fillRegister(user, "abcd1234", "different1");
    await user.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByText("Passwords don't match.")).toBeInTheDocument();
  });

  it("TC-03: registers and lands on the profile page", async () => {
    const user = userEvent.setup();
    renderAt("/register");
    await fillRegister(user);
    await user.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByRole("heading", { name: "Profile form" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Log out" })).toBeInTheDocument();
  });

  it("TC-04: shows an error for wrong login credentials", async () => {
    const user = userEvent.setup();
    renderAt("/login");
    await user.type(screen.getByLabelText("Email"), "nobody@example.com");
    await user.type(screen.getByLabelText("Password"), "abcd1234");
    await user.click(screen.getByRole("button", { name: "Log in" }));
    expect(await screen.findByText("Email or password is incorrect.")).toBeInTheDocument();
  });

  it("TC-05: redirects a logged-out visitor from a protected page to login", async () => {
    renderAt("/profile");
    expect(await screen.findByRole("heading", { name: "Welcome back" })).toBeInTheDocument();
    expect(screen.getByText("Log in to open that page.")).toBeInTheDocument();
  });

  it("TC-06: log out returns to the home page with login links", async () => {
    const user = userEvent.setup();
    renderAt("/register");
    await fillRegister(user);
    await user.click(screen.getByRole("button", { name: "Create account" }));
    await user.click(await screen.findByRole("button", { name: "Log out" }));
    expect(await screen.findByRole("link", { name: "Get started" })).toBeInTheDocument();
  });
});
