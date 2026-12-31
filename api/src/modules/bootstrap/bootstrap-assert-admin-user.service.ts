import { Injectable, Logger, OnApplicationBootstrap } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { SYSTEM_ACTOR } from "../../common/types/actor.js";
import { UserService } from "../user/user.service.js";

@Injectable()
export class BootstrapService implements OnApplicationBootstrap {
  private readonly logger = new Logger(BootstrapService.name);

  constructor(
    private readonly userService: UserService,
    private readonly config: ConfigService,
  ) {}

  // Só em banco vazio: procurar pelo e-mail recriaria a conta depois de o dono trocá-lo
  async onApplicationBootstrap(): Promise<void> {
    if ((await this.userService.count()) > 0) return;

    await this.userService.create(
      {
        name: this.config.getOrThrow<string>("USER_NAME"),
        email: this.config.getOrThrow<string>("USER_EMAIL"),
        password: this.config.getOrThrow<string>("USER_PASSWORD"),
      },
      SYSTEM_ACTOR,
    );
    this.logger.log("First user created");
  }
}
