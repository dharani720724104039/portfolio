const request = require("supertest");
const app = require("../src/app");

describe("portfolio API", () => {
  test("health endpoint returns a successful response", async () => {
    const response = await request(app).get("/api/health");
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  test("contact endpoint rejects invalid input before database access", async () => {
    const response = await request(app).post("/api/contact").send({
      name: "x", email: "bad", subject: "x", message: "short"
    });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errors).toBeDefined();
  });
});
