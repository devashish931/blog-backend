import { ErrorTypes } from "@shared/enums";

export type TestCase<T> = [
  string,
  {
    overwrites: Partial<T>;
    expectedStatus: number;
    expectedErrorType: ErrorTypes;
    expectedErrorMessage: string;
  },
];
