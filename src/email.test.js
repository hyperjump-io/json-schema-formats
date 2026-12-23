// The validity of address literals is tested in test-suite/tests. Throwing can't be written in the test suite's
// format.
import { describe, test, expect } from "vitest";
import { isEmail, isIdnEmail } from "./index.js";

describe("An address literal with an unknown tag", () => {
  test("throws, since whether it's valid can't be known", () => {
    expect(() => isEmail("a@[x-y:abc]")).to.throw("Encountered unknown Address Literal Tag: x-y");
    expect(() => isIdnEmail("a@[x-y:abc]")).to.throw("Encountered unknown Address Literal Tag: x-y");
  });
});

// If a label can match in two ways, a domain that doesn't match takes twice as long for each label it has. Then these
// take seconds instead of microseconds.
describe("An invalid domain with many labels", () => {
  test.each([
    ["ASCII labels, then a character that isn't allowed", `a@${"a.".repeat(27)}a!`],
    ["ASCII labels, then a trailing dot", `a@${"a.".repeat(28)}`],
    ["non-ASCII labels, then a character that isn't allowed", `a@${"é.".repeat(27)}é!`],
    ["mixed labels, then a character that isn't allowed", `a@${"aéa.".repeat(27)}aéa!`]
  ])("doesn't take exponential time: %s", (_description, email) => {
    const start = performance.now();
    expect(isEmail(email)).to.equal(false);
    expect(isIdnEmail(email)).to.equal(false);
    expect(performance.now() - start).to.be.lessThan(1000);
  });
});
