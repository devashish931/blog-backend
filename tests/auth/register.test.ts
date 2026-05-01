import request from "supertest";
import app from "../../src/app";
import { buildRegisterUser } from "@tests/helpers/factories/user.factory";
import { IUser } from "@shared/types/auth";
import { ErrorTypes } from "@shared/enums";
import { TestCase } from "@tests/types";
import { StatusCodes } from "http-status-codes";

describe("POST /auth/register", () => {
  test("should register successfully", async () => {
    const body = buildRegisterUser({});
    const response = await request(app).post("/auth/register").send(body);

    expect(response.status).toBe(StatusCodes.CREATED);
    expect(response.body).toMatchObject({
      success: true,
      message: "User registered successfully",
    });
  });

  const cases: TestCase<IUser>[] = [
    [
      "missing name",
      {
        overwrites: { name: undefined },
        expectedStatus: StatusCodes.BAD_REQUEST,
        expectedErrorType: ErrorTypes.ValidationError,
        expectedErrorMessage: "Invalid data",
      },
    ],
    [
      "missing email",
      {
        overwrites: { email: undefined },
        expectedStatus: StatusCodes.BAD_REQUEST,
        expectedErrorType: ErrorTypes.ValidationError,
        expectedErrorMessage: "Invalid data",
      },
    ],
    [
      "missing username",
      {
        overwrites: { username: undefined },
        expectedStatus: StatusCodes.BAD_REQUEST,
        expectedErrorType: ErrorTypes.ValidationError,
        expectedErrorMessage: "Invalid data",
      },
    ],
    [
      "missing password",
      {
        overwrites: { password: undefined },
        expectedStatus: StatusCodes.BAD_REQUEST,
        expectedErrorType: ErrorTypes.ValidationError,
        expectedErrorMessage: "Invalid data",
      },
    ],
    [
      "short name",
      {
        overwrites: { name: "ab" },
        expectedStatus: StatusCodes.BAD_REQUEST,
        expectedErrorType: ErrorTypes.ValidationError,
        expectedErrorMessage: "Invalid data",
      },
    ],
    [
      "long name",
      {
        overwrites: { name: "ab".repeat(26) },
        expectedStatus: StatusCodes.BAD_REQUEST,
        expectedErrorType: ErrorTypes.ValidationError,
        expectedErrorMessage: "Invalid data",
      },
    ],
    [
      "short username",
      {
        overwrites: { username: "ab" },
        expectedStatus: StatusCodes.BAD_REQUEST,
        expectedErrorType: ErrorTypes.ValidationError,
        expectedErrorMessage: "Invalid data",
      },
    ],
    [
      "long username",
      {
        overwrites: { username: "ab".repeat(26) },
        expectedStatus: StatusCodes.BAD_REQUEST,
        expectedErrorType: ErrorTypes.ValidationError,
        expectedErrorMessage: "Invalid data",
      },
    ],
    [
      "wrong email",
      {
        overwrites: { email: "testUser.com" },
        expectedStatus: StatusCodes.BAD_REQUEST,
        expectedErrorType: ErrorTypes.ValidationError,
        expectedErrorMessage: "Invalid data",
      },
    ],
    [
      "short password",
      {
        overwrites: { password: "12345" },
        expectedStatus: StatusCodes.BAD_REQUEST,
        expectedErrorType: ErrorTypes.ValidationError,
        expectedErrorMessage: "Invalid data",
      },
    ],
    [
      "long password",
      {
        overwrites: { password: "12".repeat(17) },
        expectedStatus: StatusCodes.BAD_REQUEST,
        expectedErrorType: ErrorTypes.ValidationError,
        expectedErrorMessage: "Invalid data",
      },
    ],
    [
      "duplicate user",
      {
        overwrites: {},
        expectedStatus: StatusCodes.CONFLICT,
        expectedErrorType: ErrorTypes.ConflictError,
        expectedErrorMessage: "The username is already in use.",
      },
    ],
  ];

  test.each(cases)(
    "should fail for %s",
    async (
      _,
      { overwrites, expectedStatus, expectedErrorType, expectedErrorMessage },
    ) => {
      const body = buildRegisterUser(overwrites as Record<string, any>);
      const response = await request(app).post("/auth/register").send(body);
      expect(response.status).toBe(expectedStatus);
      expect(response.body).toMatchObject({
        success: false,
        message: expectedErrorMessage,
        data: { code: expectedErrorType },
      });
    },
  );
});
