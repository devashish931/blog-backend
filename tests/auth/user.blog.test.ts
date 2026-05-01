import {
  buildBlog,
  buildLoginUser,
  buildRegisterUser,
} from "@tests/helpers/factories/user.factory";
import { TestCase } from "@tests/types";
import request from "supertest";
import app from "../../src/app";
import { ErrorTypes } from "@shared/enums";
import UsersModel from "@db/models/auth.model";
import { StatusCodes } from "http-status-codes";
import { IBlog } from "@shared/types/blog";
import { loginUser } from "@modules/auth/auth.service";

describe("POST /my/blog", () => {
  const cases: TestCase<Partial<IBlog>>[] = [
    [
      "missing title",
      {
        overwrites: { title: undefined },
        expectedStatus: StatusCodes.BAD_REQUEST,
        expectedErrorMessage: "Invalid data",
        expectedErrorType: ErrorTypes.ValidationError,
      },
    ],
    [
      "missing content",
      {
        overwrites: { content: undefined },
        expectedStatus: StatusCodes.BAD_REQUEST,
        expectedErrorMessage: "Invalid data",
        expectedErrorType: ErrorTypes.ValidationError,
      },
    ],
    [
      "short title",
      {
        overwrites: { title: "short" },
        expectedStatus: StatusCodes.BAD_REQUEST,
        expectedErrorMessage: "Invalid data",
        expectedErrorType: ErrorTypes.ValidationError,
      },
    ],
    [
      "short content",
      {
        overwrites: { content: "short content" },
        expectedStatus: StatusCodes.BAD_REQUEST,
        expectedErrorMessage: "Invalid data",
        expectedErrorType: ErrorTypes.ValidationError,
      },
    ],
  ];

  let token: string | undefined;

  test.each(cases)(
    "failed for %s",
    async (
      _,
      { overwrites, expectedStatus, expectedErrorMessage, expectedErrorType },
    ) => {
      if (!token) {
        const user = new UsersModel(buildRegisterUser({}));
        await user.save();
        token = (await loginUser(buildLoginUser({})))?.token;
      }

      const body = buildBlog(overwrites);

      const response = await request(app)
        .post("/my/blog")
        .set("Authorization", `Bearer ${token}`)
        .send(body);

      expect(response.status).toBe(expectedStatus);
      expect(response.body).toMatchObject({
        success: false,
        message: expectedErrorMessage,
        data: { code: expectedErrorType },
      });
    },
  );

  test("should blog created", async () => {
    const body = buildBlog({});

    const { token } = await loginUser(buildLoginUser({}));

    const response = await request(app)
      .post("/my/blog")
      .set("Authorization", `Bearer ${token}`)
      .send(body);

    expect(response.status).toBe(StatusCodes.OK);
    expect(response.body).toMatchObject({
      success: true,
      message: "Blog created successfully",
      data: {
        title: expect.any(String),
        content: expect.any(String),
        slug: expect.any(String),
      },
    });
    const forbidden = ["__v", "_id"];
    forbidden.forEach((field) =>
      expect(response.body.data).not.toHaveProperty(field),
    );
  });
});
