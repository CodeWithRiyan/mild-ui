import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { componentDirectoryFor, partialsFromSource } from "./size-css.mjs";

const PARTIALS = new Set(["button", "modal", "input", "input-group", "toast"]);
const DIRECTORIES = ["Dialog", "AlertDialog", "Input", "InputGroup", "Button"];

describe("componentDirectoryFor", () => {
  it("maps a part to the longest directory that prefixes its name", () => {
    assert.equal(componentDirectoryFor("AlertDialogBody", DIRECTORIES), "AlertDialog");
    assert.equal(componentDirectoryFor("DialogCloseButton", DIRECTORIES), "Dialog");
    assert.equal(componentDirectoryFor("InputGroup", DIRECTORIES), "InputGroup");
  });

  it("returns null when no directory matches", () => {
    assert.equal(componentDirectoryFor("Zebra", DIRECTORIES), null);
  });
});

describe("partialsFromSource", () => {
  it("finds the stylesheet partial behind a BEM class, longest prefix first", () => {
    const source =
      'cx("mild-modal-overlay--blur", "mild-input-group__item", "mild-button--primary")';
    assert.deepEqual([...partialsFromSource(source, PARTIALS)].sort(), [
      "button",
      "input-group",
      "modal",
    ]);
  });

  it("ignores classes without a partial", () => {
    assert.deepEqual([...partialsFromSource('"mild-ui-react" "mild-u-flex"', PARTIALS)], []);
  });
});
