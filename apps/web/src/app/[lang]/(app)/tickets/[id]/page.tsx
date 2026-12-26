'use client';

import { ApiError, describeError } from '../../../../../lib/api-error';
import { LocaleLink } from '../../../../../components/locale-link';
import { useDictionary } from '../../../../../components/dictionary-context';
import {
  format,
  historyDetail,
  historyLabel,
} from '../../../../../lib/dictionaries';
import { useParams } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { AssignTicket } from '../../../../../components/assign-ticket';
import { AiSuggestions } from '../../../../../components/ai-suggestions';
import { useAuth } from '../../../../../components/auth-context';
import { listAssignees, type Assignee } from '../../../../../lib/assignees';
import { can, PERMISSIONS } from '../../../../../lib/permissions';
import { Button, ButtonLink } from '../../../../../components/ui/button';
import { Card } from '../../../../../components/ui/card';
import { EmptyState } from '../../../../../components/ui/empty-state';
import { FormError, Textarea } from '../../../../../components/ui/field';
import { LoadError } from '../../../../../components/ui/load-error';
import {
  ArrowLeftIcon,
  CheckIcon,
  LockIcon,
  SendIcon,
} from '../../../../../components/ui/icons';
import { Skeleton } from '../../../../../components/ui/skeleton';
import { PriorityDot } from '../../../../../components/ui/status';
import { formatDateTime, relativeTime } from '../../../../../lib/format';
import {
  addComment,
  changePriority,
  changeStatus,
  getTicket,
  listBranches,
  listStations,
  type TicketDetails,
  type TicketPriority,
  type TicketStatus,
} from '../../../../../lib/tickets';
import { TicketRouting } from './ticket-routing';
import { SimilarTickets } from '../../../../../components/similar-tickets';
import { PageBand } from '../../../../../components/ui/page-band';
import { RequestProgress } from '../../../../../components/ui/request-route';
import styles from './page.module.css';

/** Legal next statuses, mirrored from the domain for button rendering only. */
const NEXT_STATUSES: Record<TicketStatus, TicketStatus[]> = {
  open: ['in_progress', 'closed'],
  in_progress: ['resolved', 'open'],
  resolved: ['closed', 'open'],
  closed: [],
};

function DetailSkeleton() {
  const dict = useDictionary();
  return (
    <div
      role="status"
      aria-label={dict.ticketDetail.loading}
      className={styles.loading}
    >
      <Skeleton width="55%" height="1.75rem" />
      <Skeleton width="16rem" height="1.25rem" />
      <Skeleton height="6rem" />
    </div>
  );
}

export default function TicketDetailPage() {
  const dict = useDictionary();
  const params = useParams<{ id: string }>();
  const { status, session } = useAuth();
  const [details, setDetails] = useState<TicketDetails | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [place, setPlace] = useState('');
  const [comment, setComment] = useState('');
  const [people, setPeople] = useState<Assignee[] | null>(null);
  const [statusNote, setStatusNote] = useState('');
  const titleRef = useRef<HTMLHeadingElement>(null);

  // One key per control, matching the permission each use case checks
  // server-side (ADR 0020). The staff boolean these replace keyed on the
  // legacy roles array and was already wrong: a branch_manager holds
  // tickets.change_status but has no 'agent' role name, so the transition
  // buttons were hidden from someone the API would have allowed.
  const canChangeStatus = can(session, PERMISSIONS.TICKETS_CHANGE_STATUS);
  const canSeeInternalWork = can(session, PERMISSIONS.TICKETS_NOTE_INTERNAL);

  const load = useCallback(async () => {
    if (!session) {
      return;
    }
    try {
      setDetails(await getTicket(session.accessToken, params.id));
      setError(null);
    } catch (loadError) {
      setError(
        loadError instanceof ApiError && loadError.status === 404
          ? dict.ticketDetail.notFound
          : describeError(dict, loadError, dict.ticketDetail.loadFailed),
      );
    }
  }, [session, params.id, dict]);

  useEffect(() => {
    if (status === 'authenticated') {
      void load();
    }
  }, [status, load]);

  const canAssign = can(session, PERMISSIONS.TICKETS_ASSIGN_SELF);

  useEffect(() => {
    if (!session || !canAssign) {
      return;
    }
    // Without names the ticket still says whether somebody has it.
    listAssignees(session).then(setPeople, () => setPeople([]));
  }, [session, canAssign]);

  useEffect(() => {
    // Arriving from "Ask for news" on the Today screen. A draft, never a
    // comment sent on somebody's behalf.
    if (new URLSearchParams(window.location.search).get('ask') === 'news') {
      setComment(dict.today.newsDraft);
    }
  }, [dict]);

  const ready = details !== null;
  useEffect(() => {
    if (ready && window.location.hash === '#comment') {
      document.getElementById('comment')?.focus();
    }
  }, [ready]);

  const accessToken = session?.accessToken;
  const branchId = details?.ticket.branchId;
  const stationId = details?.ticket.operationalStationId;

  useEffect(() => {
    if (!accessToken || !branchId) {
      return;
    }
    let cancelled = false;
    // Where to go is worth showing but never worth an error: an archived
    // branch is no longer in these lists, and then the line is left out.
    Promise.all([
      listBranches(accessToken),
      stationId ? listStations(accessToken, branchId).catch(() => []) : [],
    ])
      .then(([branches, stations]) => {
        if (cancelled) {
          return;
        }
        const names = [
          branches.find(({ id }) => id === branchId)?.name,
          stations.find(({ id }) => id === stationId)?.name,
        ];
        setPlace(names.filter(Boolean).join(' · '));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [accessToken, branchId, stationId]);

  if (status === 'loading') {
    return <DetailSkeleton />;
  }

  if (status === 'anonymous') {
    return (
      <EmptyState
        icon={<LockIcon size={22} />}
        title={dict.ticketDetail.signedOutTitle}
        hint={dict.ticketDetail.signedOutBody}
        action={
          <ButtonLink href="/login">{dict.ticketDetail.signIn}</ButtonLink>
        }
      />
    );
  }

  async function submitComment(event: FormEvent) {
    event.preventDefault();
    if (!session || !comment.trim()) {
      return;
    }
    try {
      await addComment(session.accessToken, params.id, comment.trim());
      setComment('');
      await load();
    } catch (commentError) {
      setError(
        describeError(dict, commentError, dict.ticketDetail.commentFailed),
      );
    }
  }

  async function moveTo(next: TicketStatus) {
    if (!session) {
      return;
    }
    try {
      await changeStatus(session.accessToken, params.id, next);
      await load();
      // The activated button unmounts with the transition — announce the
      // result and park keyboard focus on the ticket title.
      setStatusNote(
        format(dict.tickets.statusChanged, { status: dict.ticketStatus[next] }),
      );
      titleRef.current?.focus();
    } catch (statusError) {
      setError(
        describeError(dict, statusError, dict.ticketDetail.updateFailed),
      );
    }
  }

  async function applyPriority(priority: TicketPriority) {
    if (!session) {
      return;
    }
    try {
      await changePriority(session.accessToken, params.id, priority);
      await load();
      setStatusNote(
        format(dict.ai.priorityApplied, {
          priority: dict.ticketPriority[priority].toLowerCase(),
        }),
      );
    } catch (failure) {
      setError(describeError(dict, failure, dict.ticketDetail.updateFailed));
    }
  }

  function takeDraft(text: string) {
    // Added below whatever was already written, never over it.
    setComment((written) =>
      written.trim() ? `${written.trimEnd()}\n\n${text}` : text,
    );
    setStatusNote(dict.ai.draftUsed);
    document.getElementById('comment')?.focus();
  }

  const ticket = details?.ticket;
  // Requesters get exactly one lifecycle action: closing their resolved ticket.
  const requesterCanClose =
    !canChangeStatus &&
    ticket !== undefined &&
    session !== null &&
    ticket.requesterId === session.user.id &&
    ticket.status === 'resolved';
  const created = ticket
    ? relativeTime(ticket.createdAt, dict.common.languageTag)
    : '';

  const holderName = people?.find(
    ({ userId }) => userId === ticket?.assigneeId,
  )?.name;
  const holder = !ticket?.assigneeId
    ? dict.ticketAssignee.nobody
    : ticket.assigneeId === session?.user.id
      ? dict.ticketAssignee.youHave
      : holderName
        ? format(dict.ticketAssignee.has, { name: holderName })
        : dict.ticketAssignee.someone;

  return (
    <div className={styles.page}>
      <PageBand>
        <LocaleLink href="/tickets" className={styles.back}>
          <ArrowLeftIcon size={15} />
          {dict.ticketDetail.back}
        </LocaleLink>
        {ticket ? (
          <>
            <h1 ref={titleRef} tabIndex={-1} className={styles.title}>
              {ticket.title}
            </h1>
            <div className={styles.badges}>
              {place ? <span className={styles.place}>{place}</span> : null}
              <PriorityDot priority={ticket.priority} />
              <span className={styles.meta}>{holder}</span>
              {created ? (
                <span className={styles.meta}>
                  {format(dict.ticketDetail.created, { when: created })}
                </span>
              ) : null}
            </div>
          </>
        ) : null}
      </PageBand>

      {error && details ? <FormError>{error}</FormError> : null}
      {error && !details ? (
        <LoadError
          message={error}
          onRetry={() => {
            setError(null);
            void load();
          }}
        />
      ) : null}
      {!details && !error ? <DetailSkeleton /> : null}
      <p className="sr-only" role="status">
        {statusNote}
      </p>

      {details && ticket ? (
        <>
          <Card>
            <RequestProgress status={ticket.status} history={details.history} />
          </Card>

          <Card className={styles.description}>{ticket.description}</Card>

          {session &&
          canAssign &&
          (ticket.status === 'open' || ticket.status === 'in_progress') ? (
            <SimilarTickets
              accessToken={session.accessToken}
              described={ticket}
              title={dict.ticketDetail.similarTitle}
              hint={dict.ticketDetail.similarHint}
            />
          ) : null}

          {session && canAssign && ticket.status !== 'closed' ? (
            <Card className={styles.assignee}>
              <p>{holder}</p>
              <AssignTicket
                session={session}
                ticket={ticket}
                people={people}
                onAssigned={(_, message) => {
                  setStatusNote(message);
                  void load();
                }}
              />
            </Card>
          ) : null}

          {canChangeStatus && NEXT_STATUSES[ticket.status].length > 0 ? (
            <div
              className={styles.actions}
              role="group"
              aria-label={dict.ticketDetail.changeStatus}
            >
              {NEXT_STATUSES[ticket.status].map((next) => (
                <Button
                  key={next}
                  variant="secondary"
                  size="sm"
                  onClick={() => void moveTo(next)}
                >
                  {dict.ticketTransition[next]}
                </Button>
              ))}
            </div>
          ) : null}
          {requesterCanClose ? (
            <div className={styles.actions}>
              <Button onClick={() => void moveTo('closed')}>
                <CheckIcon size={16} />
                {dict.ticketDetail.confirmAndClose}
              </Button>
            </div>
          ) : null}

          {/* Which group owns resolving this. Renders itself away for
              anybody who neither routes nor reads by team — a requester has
              no business knowing the internal structure. */}
          {session ? (
            <TicketRouting
              session={session}
              ticketId={params.id}
              assignedTeamId={ticket.assignedTeamId}
              onRouted={(message) => {
                setStatusNote(message);
                void load();
              }}
            />
          ) : null}

          {/* tickets.note_internal is the key the AI endpoints check: the
              suggestions are derived from the full conversation a requester
              cannot see, so the two travel together. The API refuses everyone
              else regardless of what is rendered here. */}
          {canSeeInternalWork && session ? (
            <AiSuggestions
              ticketId={params.id}
              accessToken={session.accessToken}
              currentPriority={ticket.priority}
              onApplyPriority={
                canChangeStatus && ticket.status !== 'closed'
                  ? applyPriority
                  : undefined
              }
              onUseDraft={takeDraft}
            />
          ) : null}

          <section
            className={styles.section}
            aria-label={dict.ticketDetail.comments}
          >
            <h2 className={styles.sectionTitle}>
              {dict.ticketDetail.comments}
            </h2>
            {details.comments.length === 0 ? (
              <p className={styles.emptyNote}>{dict.ticketDetail.noComments}</p>
            ) : null}
            {details.comments.length > 0 ? (
              <ul className={styles.comments}>
                {details.comments.map((entry) => {
                  const own = entry.authorId === session?.user.id;
                  const commentClasses = [
                    styles.comment,
                    entry.internal ? styles.internal : '',
                    own && !entry.internal ? styles.own : '',
                  ]
                    .filter(Boolean)
                    .join(' ');
                  const when = relativeTime(
                    entry.createdAt,
                    dict.common.languageTag,
                  );
                  return (
                    <li key={entry.id}>
                      <Card className={commentClasses}>
                        {entry.internal ? (
                          <p className={styles.internalTag}>
                            <LockIcon size={12} />
                            {dict.ticketDetail.internalNote}
                          </p>
                        ) : null}
                        <p className={styles.commentBody}>{entry.body}</p>
                        {own || when ? (
                          <p className={styles.commentMeta}>
                            {own ? dict.ticketDetail.you : null}
                            {own && when ? ' · ' : null}
                            {when || null}
                          </p>
                        ) : null}
                      </Card>
                    </li>
                  );
                })}
              </ul>
            ) : null}
            <form
              onSubmit={submitComment}
              aria-label={dict.ticketDetail.commentFormLabel}
              className={styles.commentForm}
            >
              <Textarea
                id="comment"
                label={dict.ticketDetail.addComment}
                required
                maxLength={5000}
                value={comment}
                onChange={(event) => setComment(event.target.value)}
              />
              <Button type="submit" className={styles.commentSubmit}>
                <SendIcon size={15} />
                {dict.ticketDetail.submitComment}
              </Button>
            </form>
          </section>

          <section
            className={styles.section}
            aria-label={dict.ticketDetail.history}
          >
            <h2 className={styles.sectionTitle}>{dict.ticketDetail.history}</h2>
            <ol className={styles.timeline}>
              {details.history.map((entry, index) => {
                const when = formatDateTime(
                  entry.createdAt,
                  dict.common.languageTag,
                );
                const detail = historyDetail(dict, entry);
                return (
                  <li
                    key={`${entry.createdAt}-${index}`}
                    className={styles.timelineItem}
                  >
                    <span className={styles.timelineDot} aria-hidden="true" />
                    <div className={styles.timelineBody}>
                      <p className={styles.timelineAction}>
                        {historyLabel(dict, entry.action)}
                        {detail ? (
                          <span className={styles.timelineDetail}>
                            {' '}
                            — {detail}
                          </span>
                        ) : null}
                      </p>
                      {when ? (
                        <p className={styles.timelineTime}>{when}</p>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        </>
      ) : null}
    </div>
  );
}
