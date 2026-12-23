import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import * as api from "api";
import { store } from "state/store";
import LoginPage from "./index";

jest.mock("api");

const click = (name) =>
  fireEvent.click(screen.getByRole("button", { name }));
const type = (input, value) => fireEvent.change(input, { target: { value } });

const signUp = async () => {
  render(
    <Provider store={store}>
      <LoginPage />
    </Provider>
  );
  click("Sign up");

  type(screen.getByLabelText("Email"), "ann@example.com");
  click("Next");
  const code = await screen.findByLabelText("Confirmation code");
  expect(screen.getByRole("button", { name: /Resend code in/ })).toBeDisabled();
  type(code, "111111");
  click("Next");
  expect(await screen.findByText("That code is not correct")).toBeVisible();
  click("Next");

  const again = await screen.findByLabelText("Re-enter password");
  type(screen.getByLabelText("Password"), "Secret123!");
  type(again, "different");
  type(screen.getByLabelText("Password"), "secret123!");
  click("Next");
  expect(await screen.findByText(/one uppercase letter \(/)).toBeVisible();
  type(screen.getByLabelText("Password"), "Secret123!");
  await waitFor(() => expect(screen.queryByText(/one uppercase/)).toBeNull());
  expect(screen.getByText("Passwords do not match")).toBeVisible();
  type(again, "Secret123!");
  await waitFor(() => expect(screen.queryByText(/do not match/)).toBeNull());
  click("Next");

  type(await screen.findByLabelText("First name"), "Ann");
  type(screen.getByLabelText("Last name"), "Tester");
  click("Next");
  await screen.findByText("Add a profile picture");
  click("Create account");
};

beforeEach(() => {
  api.sendCode.mockResolvedValue({ requestId: "request", resendIn: 60 });
  api.verifyCode
    .mockRejectedValueOnce(new Error("That code is not correct"))
    .mockResolvedValueOnce({ verificationToken: "token" });
  api.register.mockResolvedValue({});
});

test("sign up verifies the email, creates the account and logs in", async () => {
  api.login.mockResolvedValue({ token: "session", user: { _id: "1" } });
  await signUp();
  await waitFor(() => expect(store.getState().token).toBe("session"));
  expect(api.verifyCode).toHaveBeenLastCalledWith(
    "request",
    "ann@example.com",
    "111111"
  );
  expect(api.register).toHaveBeenCalledWith(
    {
      firstName: "Ann",
      lastName: "Tester",
      email: "ann@example.com",
      password: "Secret123!",
      picture: null,
    },
    "token"
  );
});

test("if logging in fails after sign up, the login form is shown", async () => {
  api.login.mockRejectedValue(new Error("offline"));
  await signUp();
  expect(await screen.findByText(/Account created/)).toBeVisible();
  expect(screen.getByLabelText("Email")).toHaveValue("ann@example.com");
});
