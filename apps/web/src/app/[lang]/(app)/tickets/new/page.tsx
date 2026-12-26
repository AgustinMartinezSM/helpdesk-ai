'use client';

import { describeError } from '../../../../../lib/api-error';
import { useRouter } from 'next/navigation';
import { useDictionary } from '../../../../../components/dictionary-context';
import { withLocale } from '../../../../../lib/locale';
import { useLocale } from '../../../../../components/locale-link';
import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '../../../../../components/auth-context';
import { Button, ButtonLink } from '../../../../../components/ui/button';
import { Card } from '../../../../../components/ui/card';
import { EmptyState } from '../../../../../components/ui/empty-state';
import {
  FormError,
  Input,
  Select,
  Textarea,
} from '../../../../../components/ui/field';
import { LockIcon } from '../../../../../components/ui/icons';
import { PriorityDot } from '../../../../../components/ui/status';
import {
  clearStationContext,
  loadStationContext,
  saveStationContext,
} from '../../../../../lib/station-context';
import {
  createTicket,
  listBranches,
  listStations,
  TicketsApiError,
  type BranchOption,
  type StationOption,
  type TicketPriority,
} from '../../../../../lib/tickets';
import { SimilarTickets } from '../../../../../components/similar-tickets';
import { PageBand } from '../../../../../components/ui/page-band';
import styles from './page.module.css';

const PRIORITIES: TicketPriority[] = ['low', 'medium', 'high', 'urgent'];

export default function NewTicketPage() {
  const { status, session } = useAuth();
  const dict = useDictionary();
  const router = useRouter();
  const locale = useLocale();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('medium');
  // Location context. An organization with no branches gets exactly the
  // old form: `branches` stays empty and nothing below renders.
  const [branches, setBranches] = useState<BranchOption[]>([]);
  const [stations, setStations] = useState<StationOption[]>([]);
  const [branchId, setBranchId] = useState('');
  const [stationId, setStationId] = useState('');
  const [remembered, setRemembered] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!session) {
      return;
    }
    let cancelled = false;
    listBranches(session.accessToken)
      .then((loaded) => {
        if (cancelled) {
          return;
        }
        setBranches(loaded);
        // Prefill from what this machine remembers — but only if the
        // remembered branch still exists here: a stale or foreign id is
        // dropped (and forgotten) rather than submitted to certain refusal.
        const stored = loadStationContext();
        if (stored && loaded.some((branch) => branch.id === stored.branchId)) {
          setBranchId(stored.branchId);
          if (stored.stationId) {
            setStationId(stored.stationId);
          }
          setRemembered(true);
        } else if (stored) {
          clearStationContext();
        }
      })
      .catch(() => {
        // The picker is a convenience; a failed load leaves the plain form.
      });
    return () => {
      cancelled = true;
    };
  }, [session]);

  useEffect(() => {
    if (!session || !branchId) {
      setStations([]);
      return;
    }
    let cancelled = false;
    listStations(session.accessToken, branchId)
      .then((loaded) => {
        if (cancelled) {
          return;
        }
        setStations(loaded);
        // A remembered station that no longer exists under the branch is
        // dropped silently; the branch itself already validated.
        setStationId((current) =>
          current && !loaded.some((station) => station.id === current)
            ? ''
            : current,
        );
      })
      .catch(() => {
        if (!cancelled) {
          setStations([]);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [session, branchId]);

  if (status === 'anonymous') {
    return (
      <EmptyState
        icon={<LockIcon size={22} />}
        title={dict.newTicket.signedOutTitle}
        hint={dict.newTicket.signedOutBody}
        action={<ButtonLink href="/login">{dict.newTicket.signIn}</ButtonLink>}
      />
    );
  }

  function forgetLocation() {
    clearStationContext();
    setBranchId('');
    setStationId('');
    setRemembered(false);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    // aria-disabled submit stays focusable — guard against re-entry.
    if (!session || submitting) {
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const ticket = await createTicket(session.accessToken, {
        title,
        description,
        priority,
        ...(branchId ? { branchId } : {}),
        ...(branchId && stationId ? { stationId } : {}),
      });
      if (branchId) {
        const branch = branches.find((option) => option.id === branchId);
        const station = stations.find((option) => option.id === stationId);
        // Remember the PLACE for the next request from this machine —
        // ids and labels only, never identity (ADR 0016).
        saveStationContext({
          branchId,
          branchLabel: branch ? `${branch.name} (${branch.code})` : branchId,
          ...(station
            ? {
                stationId: station.id,
                stationLabel: `${station.name} (${station.code})`,
              }
            : {}),
        });
      }
      router.push(withLocale(`/tickets/${ticket.id}`, locale));
    } catch (submitError) {
      // A refused location means the remembered ids went stale (archived,
      // or another organization's leftovers): forget them so the next
      // attempt starts clean.
      if (
        submitError instanceof TicketsApiError &&
        submitError.status === 422
      ) {
        forgetLocation();
      }
      setError(describeError(dict, submitError, dict.newTicket.failed));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.wrap}>
      <PageBand>
        <h1 className={styles.title}>{dict.newTicket.title}</h1>
      </PageBand>
      <Card className={styles.card}>
        <form
          onSubmit={handleSubmit}
          aria-label={dict.newTicket.formLabel}
          className={styles.form}
        >
          <Input
            id="title"
            label={dict.newTicket.subject}
            required
            minLength={3}
            maxLength={200}
            placeholder={dict.newTicket.subjectPlaceholder}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />

          <Textarea
            id="description"
            label={dict.newTicket.description}
            required
            maxLength={5000}
            placeholder={dict.newTicket.descriptionPlaceholder}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />

          {branches.length > 0 ? (
            <div className={styles.locationGroup}>
              <Select
                id="branch"
                label={dict.newTicket.location}
                value={branchId}
                onChange={(event) => {
                  setBranchId(event.target.value);
                  setStationId('');
                  setRemembered(false);
                }}
              >
                <option value="">{dict.newTicket.noLocation}</option>
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name} ({branch.code})
                  </option>
                ))}
              </Select>

              {branchId && stations.length > 0 ? (
                <Select
                  id="station"
                  label={dict.newTicket.workstation}
                  value={stationId}
                  onChange={(event) => setStationId(event.target.value)}
                >
                  <option value="">{dict.newTicket.noWorkstation}</option>
                  {stations.map((station) => (
                    <option key={station.id} value={station.id}>
                      {station.name} ({station.code})
                    </option>
                  ))}
                </Select>
              ) : null}

              {remembered ? (
                <p className={styles.rememberedNote}>
                  {dict.newTicket.rememberedNote}{' '}
                  <button
                    type="button"
                    className={styles.forgetButton}
                    onClick={forgetLocation}
                  >
                    {dict.newTicket.forget}
                  </button>
                </p>
              ) : null}
            </div>
          ) : null}

          <fieldset className={styles.priorityGroup}>
            <legend className={styles.legend}>{dict.newTicket.priority}</legend>
            <div className={styles.priorityOptions}>
              {PRIORITIES.map((option) => (
                <label
                  key={option}
                  className={
                    priority === option
                      ? `${styles.priorityPill} ${styles.priorityActive}`
                      : styles.priorityPill
                  }
                >
                  <input
                    type="radio"
                    name="priority"
                    value={option}
                    checked={priority === option}
                    onChange={() => setPriority(option)}
                    className="sr-only"
                  />
                  <PriorityDot priority={option} />
                </label>
              ))}
            </div>
          </fieldset>

          {session ? (
            <SimilarTickets
              accessToken={session.accessToken}
              described={{ title, branchId: branchId || null }}
              title={dict.newTicket.similarTitle}
              hint={dict.newTicket.similarHint}
            />
          ) : null}

          {error ? <FormError>{error}</FormError> : null}

          <Button type="submit" loading={submitting} className={styles.submit}>
            {dict.newTicket.submit}
          </Button>
        </form>
      </Card>
    </div>
  );
}
