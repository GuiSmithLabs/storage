import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service.js";
import { CreateUserDTO, UpdateUserDTO, UserListItemDTO } from "./user.dto.js";
import {
  PaginatedResponse,
  PaginationQueryDto,
} from "../../common/dtos/pagination.dto.js";
import { User } from "../../generated/prisma/client.js";
import {
  paginate,
  paginateOutput,
} from "../../common/utils/pagination.utils.js";
import * as bcrypt from "bcrypt";
import { AuditService } from "../audit/audit.service.js";
import type { Actor } from "../../common/types/actor.js";
import { userChanges } from "./user-changes.js";

@Injectable()
export class UserService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async getHashedPassword(password: string): Promise<string> {
    return await bcrypt.hash(password, 12);
  }

  private select = {
    id: true,
    active: true,
    name: true,
    email: true,
    createdAt: true,
    updatedAt: true,
    lastLoggedAt: true,
    language: true,
  };

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: {
        email,
      },
    });
  }

  // Registra o último acesso sem alterar updatedAt (login não é edição do cadastro)
  async registerLogin(user: User): Promise<void> {
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoggedAt: new Date(), updatedAt: user.updatedAt },
    });
  }

  count(): Promise<number> {
    return this.prisma.user.count();
  }

  async create(
    userData: CreateUserDTO,
    actor: Actor,
  ): Promise<UserListItemDTO> {
    const user = await this.prisma.$transaction(async (tx) => {
      const existingEmail = await tx.user.findUnique({
        where: { email: userData.email },
      });

      if (existingEmail) {
        throw new ConflictException(
          "This e-mail is already being used by another user",
        );
      }

      const hashedPassword = await this.getHashedPassword(userData.password);

      const newUser = await tx.user.create({
        data: {
          name: userData.name,
          email: userData.email,
          language: userData.language,
          password: hashedPassword,
        },
        select: this.select,
      });

      await this.audit.record(tx, actor, {
        action: "CREATE",
        entityType: "user",
        entityId: newUser.id,
        entityName: newUser.name,
      });

      return newUser;
    });

    return user;
  }

  async findAll(
    query: PaginationQueryDto,
  ): Promise<PaginatedResponse<UserListItemDTO>> {
    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        ...paginate(query),
        select: this.select,
        orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      }),
      this.prisma.user.count(),
    ]);

    return paginateOutput<UserListItemDTO>(users, total, query);
  }

  async findOne(id: string): Promise<UserListItemDTO> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: this.select,
    });

    if (!user) {
      throw new NotFoundException();
    }

    return user;
  }

  async update(
    id: string,
    userData: UpdateUserDTO,
    actor: Actor,
  ): Promise<UserListItemDTO> {
    const user = await this.prisma.$transaction(async (tx) => {
      const existingUser = await tx.user.findUnique({ where: { id } });

      if (!existingUser) {
        throw new NotFoundException();
      }

      // Evita que o último acesso ao painel se tranque do lado de fora
      if (userData.active === false && actor.id === id.toLowerCase()) {
        throw new BadRequestException("You cannot deactivate your own user");
      }

      if (userData.email && existingUser.email !== userData.email) {
        const existingEmail = await tx.user.findUnique({
          where: {
            email: userData.email,
            NOT: { id },
          },
        });

        if (existingEmail) {
          throw new ConflictException(
            "This email is already being used by another user",
          );
        }
      }

      const changes = userChanges(existingUser, userData);

      if (userData.password) {
        userData.password = await this.getHashedPassword(userData.password);
      }

      const updatedUser = await tx.user.update({
        where: { id },
        data: {
          name: userData.name,
          email: userData.email,
          language: userData.language,
          password: userData.password,
          active: userData.active,
          // Sem mudança, a data de atualização também fica como estava
          updatedAt: Object.keys(changes).length
            ? undefined
            : existingUser.updatedAt,
        },
        select: this.select,
      });

      await this.audit.record(tx, actor, {
        action: "UPDATE",
        entityType: "user",
        entityId: id,
        entityName: updatedUser.name,
        changes,
      });

      return updatedUser;
    });

    return user;
  }
}
