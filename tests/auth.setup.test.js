require("ts-node/register/transpile-only");
require("tsconfig-paths/register");

const http = require("http");
const request = require("supertest");

const app = require("../src/app").default;

describe("test setup", () => {
  let server;

  beforeAll(() => {
    server = http.createServer(app);
    server.listen(0);
  });

  afterAll((done) => {
    server.close(done);
  });

  it("returns a validation error for an invalid auth request", async () => {
    const response = await request(server).post("/auth/login").send({});

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({
      success: false,
      message: "Invalid data",
      data: {
        code: "VALIDATION_ERROR",
      },
    });
    expect(Array.isArray(response.body.data.errors)).toBe(true);
  });
});
