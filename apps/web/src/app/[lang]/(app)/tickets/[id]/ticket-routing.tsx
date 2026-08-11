'use client';

import { useCallback, useEffect, useState } from 'react';
import { useDictionary } from '../../../../../components/dictionary-context';
import { format } from '../../../../../lib/dictionaries';
import { Button } from '../../../../../components/ui/button';
import { Card } from '../../../../../components/ui/card';
import { FormError, Select } from '../../../../../components/ui/field';
import { can, PERMISSIONS } from '../../../../../lib/permissions';
import type { BrowserSession } from '../../../../../lib/session';
import {
  listMyTeams,
  listTeams,
  type SupportTeam,
} from '../../../../../lib/teams';
import { routeTicket } from '../../../../../lib/tickets';
import styles from './page.module.css';

export interface TicketRoutingProps {
  session: BrowserSession;
  ticketId: string;
  assignedTeamId: string | null;
  onRouted: (message: string) => void;
}

/**
 * Which support team owns resolving this ticket, and — for whoever may
 * change it — the control that moves it.
 *
 * Two different reads feed the same panel, on purpose:
 *
 * A `routing.manage` holder needs every team the organization has, and gets
 * it from the administration listing, because every template that can route
 * can also administer teams (Sprint 9.13, D4 — a test in
 * organizations-service pins that premise). Somebody who merely holds
 * `tickets.read_team` gets their OWN teams, which is all they need to turn
 * the id on the ticket into a name and all their token entitles them to.
 *
 * Anybody else sees nothing here at all. A requester has no business knowing
 * which internal group is handling their request, and an organization that
 * has configured no teams shows this panel to nobody — it renders only when
 * there is something to say.
 */
export function TicketRouting({
  session,
  ticketId,
  assignedTeamId,
  onRouted,
}: TicketRoutingProps) {
  const dict = useDictionary();
  const canRoute = can(session, PERMISSIONS.ROUTING_MANAGE);
  const canReadTeams = can(session, PERMISSIONS.TICKETS_READ_TEAM);
  // Normalized once: a ticket serialized before this field existed sends no
  // key at all, and "undefined" must read as unrouted rather than as a team
  // whose name could not be found.
  const routedTo = assignedTeamId ?? null;

  const [teams, setTeams] = useState<SupportTeam[] | null>(null);
  const [choice, setChoice] = useState<string>(routedTo ?? '');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const { accessToken } = session;

  const load = useCallback(async () => {
    try {
      setTeams(
        canRoute
          ? await listTeams(accessToken)
          : await listMyTeams(accessToken),
      );
    } catch {
      // A refused or failed listing leaves the panel able to name nothing;
      // it says so below rather than showing a picker with no options.
      setTeams(null);
    }
  }, [accessToken, canRoute]);

  useEffect(() => {
    if (!canRoute && !canReadTeams) {
      return;
    }
    void load();
  }, [canRoute, canReadTeams, load]);

  useEffect(() => {
    setChoice(routedTo ?? '');
  }, [routedTo]);

  if (!canRoute && !canReadTeams) {
    return null;
  }

  const current = teams?.find((team) => team.teamId === routedTo);
  // Nothing to say and nothing to do: an organization with no teams should
  // not be asked about a concept it has not configured (ADR 0016).
  if (!canRoute && (teams === null || teams.length === 0)) {
    return null;
  }

  // Archived teams stay in the administration listing so they can be
  // reopened, but a ticket cannot be routed to one — offering it would
  // produce a refusal the picker could have prevented.
  const routable = (teams ?? []).filter((team) => team.status === 'active');

  async function save(teamId: string | null) {
    setBusy(true);
    setError(null);
    try {
      await routeTicket(accessToken, ticketId, teamId);
      onRouted(
        teamId === null
          ? dict.ticketRouting.cleared
          : format(dict.ticketRouting.routed, {
              team:
                routable.find((team) => team.teamId === teamId)?.name ??
                dict.ticketRouting.theTeam,
            }),
      );
    } catch (failure) {
      // The server answers one generic 422 for archived, foreign, out of
      // scope and branchless-ticket alike. Render its message; guessing which
      // one it was would put words in its mouth.
      setError(
        failure instanceof Error && failure.message
          ? failure.message
          : dict.ticketRouting.routeFailed,
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className={styles.routing}>
      <h2 className={styles.sectionTitle}>{dict.ticketRouting.heading}</h2>
      <p className={styles.routingCurrent}>
        {routedTo === null
          ? dict.ticketRouting.notRouted
          : (current?.name ?? dict.ticketRouting.routedInvisible)}
      </p>

      {canRoute ? (
        <div className={styles.routingForm}>
          <Select
            id="ticket-team"
            label={dict.ticketRouting.routeTo}
            value={choice}
            disabled={busy}
            onChange={(event) => setChoice(event.target.value)}
          >
            <option value="">{dict.ticketRouting.noTeam}</option>
            {routable.map((team) => (
              <option key={team.teamId} value={team.teamId}>
                {team.name}
              </option>
            ))}
          </Select>
          <Button
            type="button"
            size="sm"
            loading={busy}
            disabled={choice === (routedTo ?? '')}
            onClick={() => void save(choice === '' ? null : choice)}
          >
            {dict.ticketRouting.save}
          </Button>
        </div>
      ) : null}

      {canRoute && routable.length === 0 ? (
        <p className={styles.routingHint}>{dict.ticketRouting.noTeamsHint}</p>
      ) : null}

      {/* Said where the refusal would otherwise be a surprise: a team scoped
          to certain branches cannot take work from anywhere else, and a
          ticket filed under no branch cannot go to a scoped team at all
          (ADR 0022). */}
      {canRoute && routable.length > 0 ? (
        <p className={styles.routingHint}>{dict.ticketRouting.scopeHint}</p>
      ) : null}

      {error ? <FormError>{error}</FormError> : null}
    </Card>
  );
}
