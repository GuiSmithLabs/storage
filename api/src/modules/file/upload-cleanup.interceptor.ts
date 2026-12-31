import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from "@nestjs/common";
import { finalize } from "rxjs";
import { DiskService } from "./disk.service.js";

// Vale também quando a validação do corpo recusa a requisição depois de o arquivo ter sido gravado
@Injectable()
export class UploadCleanupInterceptor implements NestInterceptor {
  constructor(private readonly disk: DiskService) {}

  intercept(context: ExecutionContext, next: CallHandler) {
    const { file } = context
      .switchToHttp()
      .getRequest<{ file?: { path: string } }>();
    // Depois de um envio aceito o temporário já foi movido, e apagar não faz nada
    return next
      .handle()
      .pipe(finalize(() => file && void this.disk.delete(file.path)));
  }
}
