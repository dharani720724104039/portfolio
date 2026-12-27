const { validateContact } = require("../src/validation");

describe("contact form validation", () => {
  test("accepts valid contact data", () => {
    const result = validateContact({
      name: "Dharani",
      email: "hello@example.com",
      subject: "Internship opportunity",
      message: "I would like to discuss an internship opportunity."
    });
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual({});
  });

  test("rejects an invalid email address", () => {
    const result = validateContact({
      name: "Dharani",
      email: "not-an-email",
      subject: "Hello",
      message: "This is a sufficiently long message."
    });
    expect(result.valid).toBe(false);
    expect(result.errors.email).toBeDefined();
  });

  test("rejects fields that are too short", () => {
    const result = validateContact({ name: "D", email: "x", subject: "a", message: "short" });
    expect(result.valid).toBe(false);
    expect(result.errors.name).toBeDefined();
    expect(result.errors.subject).toBeDefined();
    expect(result.errors.message).toBeDefined();
  });

  test("trims whitespace and normalizes email", () => {
    const result = validateContact({
      name: "  Dharani  ",
      email: " HELLO@EXAMPLE.COM ",
      subject: "  Hello there  ",
      message: "  This is a valid message body.  "
    });
    expect(result.valid).toBe(true);
    expect(result.data.name).toBe("Dharani");
    expect(result.data.email).toBe("hello@example.com");
  });
});
