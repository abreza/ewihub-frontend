import { strict as assert } from "node:assert";
import { test } from "node:test";
import { getAddUserErrorMessage } from "./addUserError";

test("shows which account field caused a conflict", () => {
  for (const field of ["email", "username"]) {
    const message = `A user with this ${field} already exists`;
    assert.equal(getAddUserErrorMessage({ status: 409, data: { message } }), message);
  }
});

test("shows each validation error on its own line", () => {
  const message = ["email must be an email", "username must be longer than or equal to 3 characters"];
  assert.equal(getAddUserErrorMessage({ status: 400, data: { message } }), message.join("\n"));
});

test("handles missing messages and unexpected failures without exposing internal details", () => {
  const fallback = "Could not add the user. Please try again.";
  assert.equal(getAddUserErrorMessage({ status: 400, data: { message: [null, " "] } }), fallback);
  assert.equal(getAddUserErrorMessage({ status: 500, data: { message: "Database error" } }), fallback);
  assert.match(getAddUserErrorMessage({ status: "FETCH_ERROR", error: "Failed to fetch" }), /connection/);
});
