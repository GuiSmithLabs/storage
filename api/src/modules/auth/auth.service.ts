import { Injectable, UnauthorizedException } from "@nestjs/common";
import { UserService } from "../user/user.service.js";
import * as bcrypt from "bcrypt";
import { LoginDTO, LoginResponseDTO } from "./auth.dto.js";
import { JwtService } from "@nestjs/jwt";

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly userService: UserService,
  ) {}

  async login(data: LoginDTO): Promise<LoginResponseDTO> {
    const user = await this.userService.findByEmail(data.email);

    if (!user?.active) {
      throw new UnauthorizedException();
    }

    const passwordMatch: boolean = await bcrypt.compare(
      data.password,
      user.password,
    );

    if (passwordMatch == false) {
      throw new UnauthorizedException();
    }

    await this.userService.registerLogin(user);

    return {
      token: this.jwtService.sign({
        sub: user.id,
      }),
    };
  }
}
