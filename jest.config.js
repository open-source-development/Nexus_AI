/** Jest configuration.
 *
 * Jest + ts-jest are pure JavaScript, so the suite runs even on machines where
 * native test-runner binaries are blocked by an application-control policy.
 */
module.exports = {
  testEnvironment: "node",
  testMatch: ["<rootDir>/tests/**/*.test.ts"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/$1",
  },
  transform: {
    "^.+\\.ts$": [
      "ts-jest",
      {
        tsconfig: "<rootDir>/tsconfig.test.json",
        diagnostics: { warnOnly: true },
      },
    ],
  },
  collectCoverageFrom: ["lib/**/*.ts"],
};
