import { envValidationSchema } from "./env.validation.js";

const valid = {
  DATABASE_URL: "postgresql://u:p@localhost:5432/db",
  PUBLIC_URL: "https://storage.example.com",
  JWT_SECRET_KEY: "a".repeat(64),
  USER_NAME: "Admin",
  USER_EMAIL: "admin@example.com",
  USER_PASSWORD: "123456",
};

describe("envValidationSchema", () => {
  it("accepts a complete environment and defaults the port", () => {
    const { error, value } = envValidationSchema.validate(valid);
    expect(error).toBeUndefined();
    expect(value.PORT).toBe(3000);
  });

  it("stores the first user e-mail in lowercase", () => {
    const { value } = envValidationSchema.validate({
      ...valid,
      USER_EMAIL: "Admin@Example.com",
    });
    expect(value.USER_EMAIL).toBe("admin@example.com");
  });

  it.each(["DATABASE_URL", "PUBLIC_URL", "JWT_SECRET_KEY", "USER_EMAIL"])(
    "requires %s",
    (key) => {
      const { [key as keyof typeof valid]: _omitted, ...rest } = valid;
      expect(envValidationSchema.validate(rest).error).toBeDefined();
    },
  );
});
