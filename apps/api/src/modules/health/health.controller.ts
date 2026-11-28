import { Controller, Get } from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import { HealthService } from "./health.service.js";

@ApiTags("Health")
@Controller("health")
export class HealthController {
  constructor(private readonly health: HealthService) {}

  @Get("live")
  @ApiOperation({ summary: "Liveness probe" })
  @ApiOkResponse({ description: "The API process is running." })
  live(): { status: "ok"; service: "clutch-api" } {
    return { status: "ok", service: "clutch-api" };
  }

  @Get("ready")
  @ApiOperation({ summary: "Readiness probe" })
  @ApiOkResponse({ description: "Required infrastructure dependencies are reachable." })
  ready() {
    return this.health.readiness();
  }
}
