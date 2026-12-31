import { Module } from "@nestjs/common";
import { CurrentProjectController } from "./current-project.controller.js";
import { ProjectController } from "./project.controller.js";
import { ProjectService } from "./project.service.js";

@Module({
  // A ordem importa: `projects/current` precisa ser registrada antes de `projects/:id`
  controllers: [CurrentProjectController, ProjectController],
  providers: [ProjectService],
  exports: [ProjectService],
})
export class ProjectModule {}
