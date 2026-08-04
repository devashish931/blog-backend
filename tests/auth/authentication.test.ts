import { AppConfigs } from "@configs/env";
import { ErrorTypes } from "@shared/enums";
import {
  buildBlog,
  buildLoginUser,
} from "@tests/helpers/factories/user.factory";
import {
  createExpiredAuthToken,
  ensureTestUser,
} from "@tests/helpers/auth.helper";
import { StatusCodes } from "http-status-codes";
import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../../src/app";

describe("Authentication", () => {
  const expectUnauthorized = (response: request.Response) => {
    expect(response.status).toBe(StatusCodes.UNAUTHORIZED);
    expect(response.body).toMatchObject({
      success: false,
      message: "Unauthorized access",
      data: { code: ErrorTypes.AuthenticationError },
    });
  };

  describe("JWT", () => {
    test("login returns a valid JWT with the user id and email", async () => {
      await ensureTestUser();

      const response = await request(app)
        .post("/auth/login")
        .send(buildLoginUser({}));

      expect(response.status).toBe(StatusCodes.OK);

      const decoded = jwt.verify(
        response.body.data.accessToken,
        AppConfigs.JWT_SECRET,
      ) as {
        userId: string;
        email: string;
      };

      expect(decoded).toMatchObject({
        userId: expect.any(String),
        email: buildLoginUser({}).email,
      });
    });
  });

  describe("protected routes", () => {
    const protectedRoute = () =>
      request(app).post("/my/blog").send(buildBlog({}));

    test("rejects requests without an authorization header", async () => {
      const response = await protectedRoute();

      expectUnauthorized(response);
    });

    test("rejects requests without the Bearer scheme", async () => {
      const response = await protectedRoute().set(
        "Authorization",
        "Token invalid-token",
      );

      expectUnauthorized(response);
    });

    test("rejects malformed JWTs", async () => {
      const response = await protectedRoute().set(
        "Authorization",
        "Bearer invalid-token",
      );

      expectUnauthorized(response);
    });

    test("rejects expired JWTs", async () => {
      const response = await protectedRoute().set(
        "Authorization",
        `Bearer ${createExpiredAuthToken()}`,
      );

      expectUnauthorized(response);
    });
  });
});
