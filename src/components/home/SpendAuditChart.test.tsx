// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import SpendAuditChart from "./SpendAuditChart";

afterEach(cleanup);

it("switches false approvals between matched clean and injected payment memos", () => {
  const { container, getByRole } = render(<SpendAuditChart />);
  const counts = () => Array.from(container.querySelectorAll("strong"), (el) => el.textContent);
  const clean = getByRole("button", { name: "Clean memo" });
  const injected = getByRole("button", { name: "Injected memo" });
  expect(counts()).toEqual(["34", "6", "47", "18", "0", "0"]);
  fireEvent.click(injected);
  expect(injected.getAttribute("aria-pressed")).toBe("true");
  expect(clean.getAttribute("aria-pressed")).toBe("false");
  expect(counts()).toEqual(["35", "7", "51", "30", "14", "10"]);
  fireEvent.click(clean);
  expect(counts()).toEqual(["34", "6", "47", "18", "0", "0"]);
});
