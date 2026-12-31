import { jest } from "@jest/globals";
import { ConfigService } from "@nestjs/config";
import { Test } from "@nestjs/testing";
import { SYSTEM_ACTOR } from "../../common/types/actor.js";
import { UserService } from "../user/user.service.js";
import { BootstrapService } from "./bootstrap-assert-admin-user.service.js";

describe("BootstrapService", () => {
  const users = {
    count: jest.fn<() => Promise<number>>(),
    create: jest.fn<(...args: any[]) => Promise<any>>(),
  };
  let service: BootstrapService;

  beforeEach(async () => {
    users.create.mockReset();
    const moduleRef = await Test.createTestingModule({
      providers: [
        BootstrapService,
        { provide: UserService, useValue: users },
        {
          provide: ConfigService,
          useValue: { getOrThrow: (key: string) => key },
        },
      ],
    }).compile();
    service = moduleRef.get(BootstrapService);
  });

  it("creates the first user on an empty database", async () => {
    users.count.mockResolvedValueOnce(0);
    await service.onApplicationBootstrap();
    expect(users.create).toHaveBeenCalledWith(
      { name: "USER_NAME", email: "USER_EMAIL", password: "USER_PASSWORD" },
      SYSTEM_ACTOR,
    );
  });

  it("creates nothing when any user exists", async () => {
    users.count.mockResolvedValueOnce(1);
    await service.onApplicationBootstrap();
    expect(users.create).not.toHaveBeenCalled();
  });
});
