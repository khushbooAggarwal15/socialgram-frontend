import { setLogin } from "state";
import { store } from "state/store";
import * as api from "./index";

const session = (token) =>
  store.dispatch(setLogin({ token, user: { _id: "1" } }));

/** Answers the next requests with "status" and records what was sent. */
let sent;
const reply = (status, data) => {
  sent = {};
  jest
    .spyOn(XMLHttpRequest.prototype, "setRequestHeader")
    .mockImplementation((key, value) => {
      sent[key] = value;
    });
  jest.spyOn(XMLHttpRequest.prototype, "send").mockImplementation(function () {
    Object.defineProperties(this, {
      status: { value: status },
      readyState: { value: 4 },
      responseText: { value: JSON.stringify(data) },
      response: { value: JSON.stringify(data) },
    });
    this.onloadend();
  });
};

afterEach(() => {
  jest.restoreAllMocks();
});

test("the session token is sent as a header", async () => {
  session("abc");
  reply(200, { posts: [] });
  expect(await api.fetchFeed()).toEqual({ posts: [] });
  expect(sent.Authorization).toBe("Bearer abc");
});

test("an expired session logs the user out", async () => {
  session("abc");
  reply(401, { message: "Expired" });
  await expect(api.fetchFeed()).rejects.toMatchObject({
    message: "Expired",
    status: 401,
  });
  expect(store.getState().token).toBeNull();
});

test("the verification token is a header, not part of the form", async () => {
  reply(201, {});
  await api.register({ email: "a@example.com" }, "proof");
  expect(sent["X-Verification-Token"]).toBe("proof");
  const body = XMLHttpRequest.prototype.send.mock.calls[0][0];
  expect([...body.keys()]).toEqual(["email"]);
});
