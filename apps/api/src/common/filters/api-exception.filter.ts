import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from "@nestjs/common";
import type { Request, Response } from "express";
import type { RequestWithId } from "../middleware/request-id.middleware.js";

interface ErrorPayload {
  status: number;
  code: string;
  message: string;
  details?: Record<string, unknown>;
  requestId: string;
}

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<RequestWithId | Request>();

    const status = exception instanceof HttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    const raw = exception instanceof HttpException ? exception.getResponse() : undefined;
    const rawObject = typeof raw === "object" && raw !== null
      ? raw as Record<string, unknown>
      : undefined;

    const defaultMessage = status >= 500 ? "Internal server error." : "Request failed.";
    const messageValue = rawObject?.message;
    const message = typeof messageValue === "string"
      ? messageValue
      : Array.isArray(messageValue)
        ? messageValue.join("; ")
        : typeof raw === "string"
          ? raw
          : defaultMessage;

    const codeValue = rawObject?.code;
    const payload: ErrorPayload = {
      status,
      code: typeof codeValue === "string" ? codeValue : status >= 500 ? "INTERNAL_ERROR" : "REQUEST_ERROR",
      message: status >= 500 ? defaultMessage : message,
      requestId: "requestId" in request && typeof request.requestId === "string"
        ? request.requestId
        : "unavailable",
    };

    if (status < 500 && rawObject?.details && typeof rawObject.details === "object") {
      payload.details = rawObject.details as Record<string, unknown>;
    }

    response.status(status).json(payload);
  }
}
