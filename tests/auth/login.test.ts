import { IUser } from "@shared/types/auth";
import {
  buildLoginUser,
  buildRegisterUser,
} from "@tests/helpers/factories/user.factory";
import { TestCase } from "@tests/types";
import request from "supertest";
import app from "../../src/app";
import { ErrorTypes } from "@shared/enums";
import UsersModel from "@db/models/users.model";
import { StatusCodes } from "http-status-codes";

describe("POST /auth/login", () => {
  const cases: TestCase<Partial<IUser>>[] = [
    [
      "missing email",
      {
        overwrites: { email: undefined },
        expectedStatus: StatusCodes.BAD_REQUEST,
        expectedErrorMessage: "Invalid data",
        expectedErrorType: ErrorTypes.ValidationError,
      },
    ],
    [
      "missing password",
      {
        overwrites: { password: undefined },
        expectedStatus: StatusCodes.BAD_REQUEST,
        expectedErrorMessage: "Invalid data",
        expectedErrorType: ErrorTypes.ValidationError,
      },
    ],
    [
      "malformed email",
      {
        overwrites: { email: "not-an-email" },
        expectedStatus: StatusCodes.BAD_REQUEST,
        expectedErrorMessage: "Invalid data",
        expectedErrorType: ErrorTypes.ValidationError,
      },
    ],
    [
      "Invalid Email",
      {
        overwrites: { email: "invalid@mail.com" },
        expectedStatus: StatusCodes.UNAUTHORIZED,
        expectedErrorMessage: "Email or password is invalid",
        expectedErrorType: ErrorTypes.AuthenticationError,
      },
    ],
    [
      "Invalid password",
      {
        overwrites: { password: "invalidPass" },
        expectedStatus: StatusCodes.UNAUTHORIZED,
        expectedErrorMessage: "Email or password is invalid",
        expectedErrorType: ErrorTypes.AuthenticationError,
      },
    ],
  ];

  test.each(cases)(
    "failed for %s",
    async (
      _,
      { overwrites, expectedStatus, expectedErrorMessage, expectedErrorType },
    ) => {
      const body = buildLoginUser(overwrites);

      const response = await request(app).post("/auth/login").send(body);

      expect(response.status).toBe(expectedStatus);
      expect(response.body).toMatchObject({
        success: false,
        message: expectedErrorMessage,
        data: { code: expectedErrorType },
      });
    },
  );

  test("should log in successfully", async () => {
    const body = buildLoginUser({});

    const user = new UsersModel(buildRegisterUser({}));
    await user.save();

    const response = await request(app).post("/auth/login").send(body);

    expect(response.status).toBe(StatusCodes.OK);
    expect(response.body).toMatchObject({
      success: true,
      message: "Log in successful",
      data: {
        name: expect.any(String),
        email: expect.any(String),
        username: expect.any(String),
        accessToken: expect.any(String),
      },
    });
    const forbidden = ["password", "hash", "__v", "_id"];
    forbidden.forEach((field) =>
      expect(response.body.data).not.toHaveProperty(field),
    );
  });
});
