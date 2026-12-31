import { jest } from "@jest/globals";
import { UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Test } from "@nestjs/testing";
import * as bcrypt from "bcrypt";
import { UserService } from "../user/user.service.js";
import { AuthService } from "./auth.service.js";

describe("AuthService.login", () => {
  let service: AuthService;
  let users: {
    findByEmail: jest.Mock<(email: string) => Promise<any>>;
    registerLogin: jest.Mock<(user: any) => Promise<void>>;
  };
  let jwt: { sign: jest.Mock<(payload: any) => string> };
  let user: { id: string; email: string; password: string; active: boolean };

  beforeEach(async () => {
    user = {
      id: "user-id",
      email: "admin@example.test",
      password: await bcrypt.hash("right-password", 4),
      active: true,
    };
    users = {
      findByEmail: jest
        .fn<(email: string) => Promise<any>>()
        .mockResolvedValue(user),
      registerLogin: jest
        .fn<(u: any) => Promise<void>>()
        .mockResolvedValue(undefined),
    };
    jwt = {
      sign: jest.fn<(payload: any) => string>().mockReturnValue("signed-token"),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UserService, useValue: users },
        { provide: JwtService, useValue: jwt },
      ],
    }).compile();

    service = moduleRef.get(AuthService);
  });

  it("registers the last login and returns a token on success", async () => {
    const result = await service.login({
      email: user.email,
      password: "right-password",
    });

    expect(users.registerLogin).toHaveBeenCalledWith(user);
    expect(jwt.sign).toHaveBeenCalledWith({ sub: "user-id" });
    expect(result).toEqual({ token: "signed-token" });
  });

  it("rejects a wrong password without registering the login", async () => {
    await expect(
      service.login({ email: user.email, password: "wrong" }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(users.registerLogin).not.toHaveBeenCalled();
    expect(jwt.sign).not.toHaveBeenCalled();
  });

  it("rejects an unknown e-mail without registering the login", async () => {
    users.findByEmail.mockResolvedValueOnce(null);

    await expect(
      service.login({ email: "nobody@example.test", password: "x" }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(users.registerLogin).not.toHaveBeenCalled();
  });
});
