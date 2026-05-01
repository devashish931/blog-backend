import { buildBlog } from "@tests/helpers/factories/user.factory";
import { TestCase } from "@tests/types";
import request from "supertest";
import app from "../../src/app";
import { ErrorTypes } from "@shared/enums";
import { StatusCodes } from "http-status-codes";
import { IBlog } from "@shared/types/blog";
import { createAuthHeader } from "@tests/helpers/auth.helper";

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

  let authHeader: string | undefined;

  test.each(cases)(
    "failed for %s",
    async (
      _,
      { overwrites, expectedStatus, expectedErrorMessage, expectedErrorType },
    ) => {
      if (!authHeader) {
        authHeader = await createAuthHeader();
      }

      const body = buildBlog(overwrites);

      const response = await request(app)
        .post("/my/blog")
        .set("Authorization", authHeader)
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

    const authHeader = await createAuthHeader();

    const response = await request(app)
      .post("/my/blog")
      .set("Authorization", authHeader)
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
