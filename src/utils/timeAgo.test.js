import { timeAgo } from "./timeAgo";

test("shows the largest whole unit", () => {
  const now = Date.parse("2026-01-15T12:00:00Z");
  expect(timeAgo("2026-01-15T11:59:30Z", now)).toBe("now");
  expect(timeAgo("2026-01-15T11:55:00Z", now)).toBe("5m");
  expect(timeAgo("2026-01-13T11:00:00Z", now)).toBe("2d");
  expect(timeAgo("2026-01-01T12:00:00Z", now)).toBe("2w");
  expect(timeAgo(undefined, now)).toBe("");
});
