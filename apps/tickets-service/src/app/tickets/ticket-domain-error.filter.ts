import {
  Catch,
  HttpStatus,
  type ArgumentsHost,
  type ExceptionFilter,
} from '@nestjs/common';
import { NoOrganizationContextError } from '@helpdesk-ai/security';
import {
  BranchNotFoundError,
  ForbiddenTicketActionError,
  InvalidAssigneeError,
  InvalidBranchError,
  InvalidStationError,
  InvalidStatusTransitionError,
  InvalidTeamContextError,
  MembershipVerificationUnavailableError,
  TicketDomainError,
  TicketNotFoundError,
} from '../../domain/errors';

interface JsonResponse {
  status(code: number): { json(body: unknown): void };
}

/**
 * Maps ticket domain errors to HTTP without leaking domain internals.
 *
 * Every error is listed explicitly and the fallback is 500, deliberately.
 * This used to default to 404, which meant a domain error nobody had mapped
 * yet silently became "not found" — and it did: a caller with no organization
 * got a 404 for a ticket they were in the middle of creating.
 *
 * NoOrganizationContextError lives in @helpdesk-ai/security now (it is the
 * shared requireOrganization helper that throws it), so it is caught by name
 * next to the domain hierarchy rather than through it.
 */
@Catch(TicketDomainError, NoOrganizationContextError)
export class TicketDomainErrorFilter implements ExceptionFilter {
  catch(
    exception: TicketDomainError | NoOrganizationContextError,
    host: ArgumentsHost,
  ): void {
    const response = host.switchToHttp().getResponse<JsonResponse>();
    const { status, error } = describe(exception);

    response.status(status).json({
      statusCode: status,
      error,
      // The STABLE fact, beside the English sentence (Sprint 10.9). `error`
      // above is only the HTTP reason phrase — a restatement of statusCode that
      // no client reads. This is what a localized client switches on, and the
      // message is what it falls back to when it does not know the code.
      code: exception.code,
      message: exception.message,
    });
  }
}

function describe(exception: TicketDomainError | NoOrganizationContextError): {
  status: number;
  error: string;
} {
  if (exception instanceof TicketNotFoundError) {
    return { status: HttpStatus.NOT_FOUND, error: 'Not Found' };
  }
  if (exception instanceof BranchNotFoundError) {
    // The stations picker's answer for a missing, archived or foreign
    // branch — one status for all three, because confirming a branch exists
    // in another tenant is the leak.
    return { status: HttpStatus.NOT_FOUND, error: 'Not Found' };
  }
  if (exception instanceof ForbiddenTicketActionError) {
    return { status: HttpStatus.FORBIDDEN, error: 'Forbidden' };
  }
  if (exception instanceof InvalidStatusTransitionError) {
    return { status: HttpStatus.CONFLICT, error: 'Conflict' };
  }
  if (exception instanceof NoOrganizationContextError) {
    // Authenticated, but entitled to nothing yet. 403 rather than 404: there
    // is no ticket to hide, and the caller should be told why.
    return { status: HttpStatus.FORBIDDEN, error: 'Forbidden' };
  }
  if (exception instanceof InvalidAssigneeError) {
    // A well-formed request naming an unusable assignee. Not 404: the
    // ticket was found, and the deliberately generic message confirms
    // nothing about who exists where.
    return {
      status: HttpStatus.UNPROCESSABLE_ENTITY,
      error: 'Unprocessable Entity',
    };
  }
  if (
    exception instanceof InvalidBranchError ||
    exception instanceof InvalidStationError ||
    exception instanceof InvalidTeamContextError
  ) {
    // The assignee reasoning, applied to places and to the group that
    // resolves the work: a well-formed request naming an unusable branch,
    // station or support team. Each error's single generic message covers
    // nonexistent, archived, out-of-scope and foreign alike — confirming
    // existence is the leak.
    //
    // The team arm was missing until Sprint 9.13. Sprint 9.12 built the
    // refusal and tested it at the use case, where it never crossed this
    // filter, so routing to an archived team answered 500 over HTTP while
    // the sprint documented a 422. The fallback below is what made that
    // visible rather than turning it into a plausible 404 — which is the
    // argument for keeping the fallback at 500.
    return {
      status: HttpStatus.UNPROCESSABLE_ENTITY,
      error: 'Unprocessable Entity',
    };
  }
  if (exception instanceof MembershipVerificationUnavailableError) {
    // The caller's request was fine; the verification dependency was not.
    // 503 invites a retry, which a 4xx would wrongly discourage.
    return {
      status: HttpStatus.SERVICE_UNAVAILABLE,
      error: 'Service Unavailable',
    };
  }
  return {
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    error: 'Internal Server Error',
  };
}
