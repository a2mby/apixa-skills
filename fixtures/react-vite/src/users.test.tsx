import { fireEvent, render, screen } from "@testing-library/react";
import { resetMock } from "apixa/core";
import { expect, test } from "vitest";
import { api } from "./api";
import { UsersScreen } from "./users";

test("creating a user refreshes the list", async () => {
  resetMock(api);
  render(<UsersScreen />);
  expect(await screen.findByText("Ada")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Add" }));
  expect(await screen.findByText("Grace")).toBeTruthy();
});
