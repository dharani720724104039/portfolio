function validateContact(body = {}) {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const subject = typeof body.subject === "string" ? body.subject.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  const errors = {};
  if (name.length < 2 || name.length > 80) errors.name = "Name must be 2–80 characters.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    errors.email = "Enter a valid email address.";
  }
  if (subject.length < 3 || subject.length > 120) {
    errors.subject = "Subject must be 3–120 characters.";
  }
  if (message.length < 10 || message.length > 3000) {
    errors.message = "Message must be 10–3000 characters.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    data: { name, email, subject, message }
  };
}

module.exports = { validateContact };
