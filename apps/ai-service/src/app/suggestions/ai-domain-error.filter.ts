import {
  Catch,
  HttpStatus,
  type ArgumentsHost,
  type ExceptionFilter,
} from '@nestjs/common';
import { NoOrganizationContextError } from '@helpdesk-ai/security';
import {
  AiDomainError,
  ForbiddenAiActionError,
  ProviderOutputError,
  ProviderUnavailableError,
  TicketAccessUnauthorizedError,
  TicketNotFoundError,
  TicketSourceUnavailableError,
  UsageLimitReachedError,
  UsageLimitUnavailableError,
} from '../../domain/errors';

interface JsonResponse {
  status(code: number): JsonResponse;
  setHeader(name: string, value: string): void;
  json(body: unknown): void;
}

/**
 * Maps AI domain errors to HTTP.
 *
 * The distinctions are the point: a caller needs to know whether to fix
 * their request (403/404), refresh their session (401), wait (429), retry
 * later (503) or report a defect (502). Collapsing them into 500 would make every
 * failure look like the same outage.
 *
 * NoOrganizationContextError comes from @helpdesk-ai/security (the shared
 * requireOrganization helper throws it), so it is caught by name next to the
 * domain hierarchy. Its message is a fixed literal, which is why living
 * outside the redacting AiDomainError base is acceptable.
 */
@Catch(AiDomainError, NoOrganizationContextError)
export class AiDomainErrorFilter implements ExceptionFilter {
  catch(
    exception: AiDomainError | NoOrganizationContextError,
    host: ArgumentsHost,
  ): void {
    const response = host.switchToHttp().getResponse<JsonResponse>();
    const { status, error } = classify(exception);

    const retryAfterSeconds =
      exception instanceof UsageLimitReachedError
        ? exception.retryAfterSeconds
        : undefined;
    if (retryAfterSeconds !== undefined) {
      response.setHeader('Retry-After', String(retryAfterSeconds));
    }

    response.status(status).json({
      statusCode: status,
      error,
      // The STABLE fact, beside the English sentence. `error`
      // above is only the HTTP reason phrase — a restatement of statusCode that
      // no client reads. This is what a localized client switches on, and the
      // message is what it falls back to when it does not know the code.
      code: exception.code,
      message: exception.message,
      // In the body too: the BFF forwards bodies, not headers.
      ...(retryAfterSeconds === undefined ? {} : { retryAfterSeconds }),
    });
  }
}

function classify(exception: AiDomainError | NoOrganizationContextError): {
  status: number;
  error: string;
} {
  if (
    exception instanceof ForbiddenAiActionError ||
    exception instanceof NoOrganizationContextError
  ) {
    return { status: HttpStatus.FORBIDDEN, error: 'Forbidden' };
  }
  if (exception instanceof TicketNotFoundError) {
    return { status: HttpStatus.NOT_FOUND, error: 'Not Found' };
  }
  if (exception instanceof TicketAccessUnauthorizedError) {
    return { status: HttpStatus.UNAUTHORIZED, error: 'Unauthorized' };
  }
  if (
    exception instanceof TicketSourceUnavailableError ||
    exception instanceof ProviderUnavailableError ||
    exception instanceof UsageLimitUnavailableError
  ) {
    return {
      status: HttpStatus.SERVICE_UNAVAILABLE,
      error: 'Service Unavailable',
    };
  }
  if (exception instanceof UsageLimitReachedError) {
    return {
      status: HttpStatus.TOO_MANY_REQUESTS,
      error: 'Too Many Requests',
    };
  }
  if (exception instanceof ProviderOutputError) {
    // The provider answered; what it said was unusable. That is upstream of
    // us and not a transient condition, so it is not a 503.
    return { status: HttpStatus.BAD_GATEWAY, error: 'Bad Gateway' };
  }
  return {
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    error: 'Internal Server Error',
  };
}
