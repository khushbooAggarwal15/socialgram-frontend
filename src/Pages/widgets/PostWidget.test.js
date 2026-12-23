import { fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import * as api from "api";
import { setLogin, setPosts } from "state";
import { store } from "state/store";
import PostWidget from "./PostWidget";

jest.mock("api");

const comment = (id, text) => ({ _id: id, userId: "2", name: "Bob", text });

test("comments load when opened, page by page, and new ones are added", async () => {
  const post = { _id: "p", userId: "1", firstName: "Ann", lastName: "T", commentCount: 2 };
  store.dispatch(setLogin({ token: "abc", user: { _id: "1", friends: [] } }));
  store.dispatch(setPosts({ posts: [post] }));
  api.fetchComments
    .mockResolvedValueOnce({ comments: [comment("b", "Newer")], hasMore: true })
    .mockResolvedValueOnce({ comments: [{ _id: "a", text: "Older" }], hasMore: false });
  api.addComment.mockResolvedValue({ comment: comment("c", "Mine"), commentCount: 3 });

  render(
    <Provider store={store}>
      <MemoryRouter>
        <PostWidget post={post} />
      </MemoryRouter>
    </Provider>
  );
  expect(api.fetchComments).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText("View all 2 comments"));
  expect(await screen.findByText("Newer")).toBeInTheDocument();
  fireEvent.click(await screen.findByText("Load older comments"));
  expect(await screen.findByText("Older")).toBeInTheDocument();
  expect(api.fetchComments).toHaveBeenLastCalledWith("p", "b");

  fireEvent.change(screen.getByLabelText("Add a comment"), { target: { value: "Mine" } });
  fireEvent.click(screen.getByText("Post"));
  await screen.findByText("Mine");
  const items = screen.getAllByRole("listitem", { hidden: true }).map((item) => item.textContent);
  expect(items.map((text) => text.match(/Older|Newer|Mine/)[0])).toEqual(["Older", "Newer", "Mine"]);
  expect(store.getState().posts[0].commentCount).toBe(3);
});
