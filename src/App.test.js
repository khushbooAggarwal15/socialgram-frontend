import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { store } from "state/store";
import App from "./App";

test("a visitor sees the login form", () => {
  render(
    <Provider store={store}>
      <App />
    </Provider>
  );
  expect(screen.getByRole("button", { name: "Log in" })).toBeInTheDocument();
});
