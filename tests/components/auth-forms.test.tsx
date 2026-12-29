// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const actions = vi.hoisted(() => ({
  signInAction: vi.fn(),
  signUpAction: vi.fn(),
}));

vi.mock("@/lib/auth/actions", () => actions);

import { LoginForm } from "@/components/auth/login-form";
import { SignUpForm } from "@/components/auth/signup-form";

beforeEach(() => {
  actions.signInAction.mockReset();
  actions.signUpAction.mockReset();
});

afterEach(cleanup);

function submitLogin() {
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: "ada@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: "wrong password" },
  });

  fireEvent.click(screen.getByRole("button", { name: "Log in" }));
}

function submitSignUp() {
  fireEvent.change(screen.getByLabelText("Display name"), {
    target: { value: "Ada Lovelace" },
  });
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: "ada@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: "correct horse" },
  });

  fireEvent.click(screen.getByRole("button", { name: "Create account" }));
}

describe("LoginForm", () => {
  it("renders the fields, the notice, and a sign-up link that keeps next", () => {
    render(<LoginForm next="/collection" notice="Log in to continue." />);

    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByText("Log in to continue.")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Create an account" }),
    ).toHaveAttribute("href", "/signup?next=%2Fcollection");
  });

  it("shows the error returned by the server action", async () => {
    actions.signInAction.mockResolvedValue({
      status: "error",
      message: "Incorrect email or password.",
    });

    render(<LoginForm />);
    submitLogin();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Incorrect email or password.",
    );
  });

  it("shows field errors returned by the server action", async () => {
    actions.signInAction.mockResolvedValue({
      status: "error",
      fieldErrors: { email: "Enter a valid email address" },
    });

    render(<LoginForm />);
    submitLogin();

    expect(
      await screen.findByText("Enter a valid email address"),
    ).toBeInTheDocument();
  });
});

describe("SignUpForm", () => {
  it("renders the three fields and a login link", () => {
    render(<SignUpForm next="/learning" />);

    expect(screen.getByLabelText("Display name")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Log in" })).toHaveAttribute(
      "href",
      "/login?next=%2Flearning",
    );
  });

  it("shows the confirmation message after a successful sign-up", async () => {
    actions.signUpAction.mockResolvedValue({
      status: "success",
      message: "Check your inbox for a confirmation link, then log in.",
    });

    render(<SignUpForm />);
    submitSignUp();

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Check your inbox for a confirmation link",
    );
  });

  it("shows field errors returned by the server action", async () => {
    actions.signUpAction.mockResolvedValue({
      status: "error",
      fieldErrors: { email: "Enter a valid email address" },
    });

    render(<SignUpForm />);
    submitSignUp();

    expect(
      await screen.findByText("Enter a valid email address"),
    ).toBeInTheDocument();
  });
});
