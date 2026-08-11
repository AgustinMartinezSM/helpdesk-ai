'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useDictionary } from '../../../../components/dictionary-context';
import { format } from '../../../../lib/dictionaries';
import { useAuth } from '../../../../components/auth-context';
import { Button, ButtonLink } from '../../../../components/ui/button';
import { Card } from '../../../../components/ui/card';
import { EmptyState } from '../../../../components/ui/empty-state';
import { FormError, Input } from '../../../../components/ui/field';
import {
  LayersIcon,
  LockIcon,
  PlusIcon,
} from '../../../../components/ui/icons';
import { Skeleton } from '../../../../components/ui/skeleton';
import { can, PERMISSIONS } from '../../../../lib/permissions';
import {
  createBranch,
  getOrganization,
  listBranches,
  updateBranch,
  type Branch,
  type OrganizationSettings,
} from '../../../../lib/organization';
import {
  listAssignableCandidates,
  listPeople,
  type AssignableCandidate,
  type DirectoryPerson,
} from '../../../../lib/people';
import {
  createTeam,
  listTeams,
  updateTeam,
  type SupportTeam,
} from '../../../../lib/teams';
import { BranchPanel } from './branch-panel';
import { IdentityPanel } from './identity-panel';
import { OwnershipPanel } from './ownership-panel';
import { TeamPanel } from './team-panel';
import styles from './page.module.css';

export default function OrganizationPage() {
  const { status, session, refresh } = useAuth();
  const dict = useDictionary();
  const canRead = can(session, PERMISSIONS.BRANCHES_READ);
  const canCreate = can(session, PERMISSIONS.BRANCHES_CREATE);
  const canUpdate = can(session, PERMISSIONS.BRANCHES_UPDATE);
  // One key per section rather than one "can set up the organization"
  // boolean: the matrix separates them, and a service desk manager runs the
  // teams without touching the branches (People screen's pattern since 9.9).
  const canManageTeams = can(session, PERMISSIONS.TEAMS_MANAGE);
  const canRename = can(session, PERMISSIONS.ORGANIZATION_UPDATE);
  // Ownership is deliberately NOT a permission check. owner and
  // organization_admin resolve to the same permission set, so the session
  // could not tell them apart; `viewerIsOwner` comes from the server, read
  // from the stored row (ADR 0024).
  const canReadDirectory = can(session, PERMISSIONS.PEOPLE_READ);

  const [organization, setOrganization] = useState<OrganizationSettings | null>(
    null,
  );
  const [directory, setDirectory] = useState<DirectoryPerson[] | null>(null);
  const [branches, setBranches] = useState<Branch[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [note, setNote] = useState('');

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [teams, setTeams] = useState<SupportTeam[] | null>(null);
  const [teamsError, setTeamsError] = useState<string | null>(null);
  const [openTeam, setOpenTeam] = useState<string | null>(null);
  const [people, setPeople] = useState<AssignableCandidate[] | null>(null);
  const [teamCode, setTeamCode] = useState('');
  const [teamName, setTeamName] = useState('');
  const [teamFormError, setTeamFormError] = useState<string | null>(null);
  const [creatingTeam, setCreatingTeam] = useState(false);

  const accessToken = session?.accessToken;

  /**
   * The organization itself. Read for everybody who reaches this screen —
   * `organization.read` is in every template — because both the name card and
   * the ownership card depend on it, and `viewerIsOwner` is the only way the
   * browser can know which of the two people holding identical permissions is
   * actually the owner.
   */
  const loadOrganization = useCallback(async () => {
    if (!accessToken) {
      return;
    }
    try {
      setOrganization(await getOrganization(accessToken));
    } catch {
      // Not fatal to the rest of the screen: branches and support teams have
      // nothing to do with the organization's own name.
      setOrganization(null);
    }
  }, [accessToken]);

  const loadDirectory = useCallback(async () => {
    if (!accessToken || !canReadDirectory) {
      return;
    }
    try {
      // Active members only, which is the default and exactly the eligible
      // set: the server refuses an invited, suspended or removed target.
      setDirectory(await listPeople(accessToken));
    } catch {
      // The ownership panel says so rather than showing an empty picker.
      setDirectory(null);
    }
  }, [accessToken, canReadDirectory]);

  const load = useCallback(async () => {
    if (!accessToken || !canRead) {
      return;
    }
    try {
      setBranches(await listBranches(accessToken));
      setError(null);
    } catch (failure) {
      // A 403 lands here when the permission snapshot is stale (ADR 0020).
      setError(
        failure instanceof Error && failure.message
          ? failure.message
          : dict.organization.loadFailed,
      );
    }
  }, [accessToken, canRead]);

  const loadTeams = useCallback(async () => {
    if (!accessToken || !canManageTeams) {
      return;
    }
    try {
      setTeams(await listTeams(accessToken));
      setTeamsError(null);
    } catch (failure) {
      setTeamsError(
        failure instanceof Error && failure.message
          ? failure.message
          : dict.organization.loadFailed,
      );
    }
  }, [accessToken, canManageTeams]);

  const loadPeople = useCallback(async () => {
    if (!accessToken || !canManageTeams) {
      return;
    }
    try {
      // The candidate list, not the directory (Sprint 9.14). Active members
      // only — a suspended colleague must not be offered as somebody who
      // resolves tickets — and no role, status or phone, because a picker has
      // no use for them and a desk manager has no key for them.
      setPeople(await listAssignableCandidates(accessToken));
    } catch {
      // A refused directory must not take the teams section down with it; the
      // member editor says so instead of showing an empty set as if nobody
      // worked here.
      setPeople(null);
    }
  }, [accessToken, canManageTeams]);

  useEffect(() => {
    if (status !== 'authenticated') {
      return;
    }
    void loadOrganization();
    void loadDirectory();
    void load();
    void loadTeams();
    void loadPeople();
  }, [status, loadOrganization, loadDirectory, load, loadTeams, loadPeople]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (submitting || !accessToken) {
      return;
    }
    if (!code.trim() || !name.trim()) {
      setFormError('A branch needs a code and a name.');
      return;
    }
    setSubmitting(true);
    setFormError(null);
    try {
      const created = await createBranch(accessToken, {
        code: code.trim(),
        name: name.trim(),
      });
      setCode('');
      setName('');
      setNote(`${created.name} registered.`);
      await load();
    } catch (failure) {
      setFormError(
        failure instanceof Error && failure.message
          ? failure.message
          : dict.organization.registerFailed,
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function submitTeam(event: FormEvent) {
    event.preventDefault();
    if (creatingTeam || !accessToken) {
      return;
    }
    if (!teamCode.trim() || !teamName.trim()) {
      setTeamFormError('A support team needs a code and a name.');
      return;
    }
    setCreatingTeam(true);
    setTeamFormError(null);
    try {
      const created = await createTeam(accessToken, {
        code: teamCode.trim(),
        name: teamName.trim(),
      });
      setTeamCode('');
      setTeamName('');
      setNote(`${created.name} created. It serves the whole organization.`);
      await loadTeams();
    } catch (failure) {
      setTeamFormError(
        failure instanceof Error && failure.message
          ? failure.message
          : dict.organization.createFailed,
      );
    } finally {
      setCreatingTeam(false);
    }
  }

  async function setTeamStatus(
    team: SupportTeam,
    teamStatus: 'active' | 'archived',
  ) {
    if (!accessToken) {
      return;
    }
    try {
      await updateTeam(accessToken, team.teamId, { status: teamStatus });
      setNote(
        teamStatus === 'archived'
          ? `${team.name} archived. Its people stop seeing its tickets when their sessions renew.`
          : `${team.name} is working again.`,
      );
      await loadTeams();
    } catch (failure) {
      setTeamsError(
        failure instanceof Error && failure.message
          ? failure.message
          : dict.organization.saveFailed,
      );
    }
  }

  async function setStatus(branch: Branch, status: 'active' | 'archived') {
    if (!accessToken) {
      return;
    }
    try {
      await updateBranch(accessToken, branch.branchId, { status });
      setNote(
        status === 'archived'
          ? `${branch.name} archived.`
          : `${branch.name} is open again.`,
      );
      await load();
    } catch (failure) {
      setError(
        failure instanceof Error && failure.message
          ? failure.message
          : dict.organization.saveFailed,
      );
    }
  }

  if (status === 'loading') {
    return (
      <div
        role="status"
        aria-label={dict.organization.loadingBranches}
        className={styles.list}
      >
        {[0, 1].map((index) => (
          <Card key={index} className={styles.row}>
            <Skeleton width="40%" height="1rem" />
          </Card>
        ))}
      </div>
    );
  }

  if (status === 'anonymous' || !session) {
    return (
      <EmptyState
        icon={<LockIcon size={22} />}
        title={dict.organization.signedOutTitle}
        hint={dict.organization.signedOutBody}
        action={
          <ButtonLink href="/login">{dict.organization.signIn}</ButtonLink>
        }
      />
    );
  }

  // Ordinary and expected between registering and redeeming an invitation
  // (ADR 0014): this page must not assume an organization exists.
  if (!session.organizationId) {
    return (
      <EmptyState
        icon={<LayersIcon size={22} />}
        title={dict.organization.noOrganizationTitle}
        hint={dict.organization.noOrganizationBody}
        action={
          <ButtonLink href="/join">{dict.organization.useCode}</ButtonLink>
        }
      />
    );
  }

  // Any of these keys opens the page, and each section then gates itself: a
  // service desk manager runs the support teams without administering
  // branches. `canRename` is in the list because an administrator whose only
  // organization key is `organization.update` still has something to do here.
  if (!canRead && !canManageTeams && !canRename) {
    return (
      <EmptyState
        icon={<LockIcon size={22} />}
        title={dict.organization.forbiddenTitle}
        hint={dict.organization.forbiddenBody}
      />
    );
  }

  return (
    <div className={styles.page}>
      <p className="sr-only" role="status">
        {note}
      </p>

      <header className={styles.header}>
        <h1 className={styles.title}>{organization?.name ?? 'Organization'}</h1>
        {branches ? (
          <span className={styles.count}>
            {format(
              branches.length === 1
                ? dict.organization.branchCountOne
                : dict.organization.branchCountOther,
              { count: branches.length },
            )}
          </span>
        ) : null}
      </header>

      {canRename && organization ? (
        <IdentityPanel
          accessToken={session.accessToken}
          organization={organization}
          onRenamed={(message) => {
            setNote(message);
            void loadOrganization();
          }}
        />
      ) : null}

      {organization?.viewerIsOwner ? (
        <OwnershipPanel
          accessToken={session.accessToken}
          organizationName={organization.name}
          people={directory}
          viewerUserId={session.user.id}
          onTransferred={async (message) => {
            setNote(message);
            // Order matters. The session is re-minted first, because the
            // person who just confirmed is no longer the owner and their
            // token still says they are; then the organization is re-read,
            // which is what removes this panel from the screen.
            await refresh();
            await loadOrganization();
            await loadDirectory();
          }}
        />
      ) : null}

      {canCreate ? (
        <Card className={styles.createCard}>
          <h2 className={styles.sectionTitle}>
            <PlusIcon size={17} />
            {dict.organization.addBranch}
          </h2>
          <form
            className={styles.createForm}
            aria-label={dict.organization.branchFormLabel}
            onSubmit={(event) => void submit(event)}
          >
            <Input
              id="branch-code"
              label={dict.organization.code}
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder={dict.organization.branchCodePlaceholder}
            />
            <Input
              id="branch-name"
              label={dict.organization.name}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={dict.organization.branchNamePlaceholder}
            />
            {formError ? <FormError>{formError}</FormError> : null}
            {/* Said before it is chosen, not after it cannot be changed. */}
            <p className={styles.hint}>{dict.organization.branchCodeHint}</p>
            <Button
              type="submit"
              loading={submitting}
              className={styles.submit}
            >
              {dict.organization.registerBranch}
            </Button>
          </form>
        </Card>
      ) : null}

      {canRead ? (
        <section
          className={styles.section}
          aria-label={dict.organization.branches}
        >
          <h2 className={styles.sectionTitle}>{dict.organization.branches}</h2>
          {error ? (
            <FormError>{error}</FormError>
          ) : branches === null ? (
            <div role="status" aria-label={dict.organization.loadingBranches}>
              <Skeleton width="60%" height="1rem" />
            </div>
          ) : branches.length === 0 ? (
            <p className={styles.empty}>
              No branches yet. Register the places your organization works from,
              and people can be assigned to them.
            </p>
          ) : (
            <ul className={styles.list}>
              {branches.map((branch) => (
                <li key={branch.branchId}>
                  <Card className={styles.branchCard}>
                    <div className={styles.row}>
                      <div className={styles.rowMain}>
                        <span className={styles.rowTitle}>{branch.name}</span>
                        <span className={styles.meta}>
                          {branch.code}
                          {branch.timezone ? ` · ${branch.timezone}` : ''}
                        </span>
                      </div>
                      <div className={styles.rowActions}>
                        {branch.status === 'archived' ? (
                          <span className={styles.statusTag}>
                            {dict.organization.archived}
                          </span>
                        ) : null}
                        {canUpdate ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              void setStatus(
                                branch,
                                branch.status === 'archived'
                                  ? 'active'
                                  : 'archived',
                              )
                            }
                          >
                            {branch.status === 'archived'
                              ? 'Reopen'
                              : dict.organization.archive}
                          </Button>
                        ) : null}
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          aria-expanded={open === branch.branchId}
                          onClick={() =>
                            setOpen(
                              open === branch.branchId ? null : branch.branchId,
                            )
                          }
                        >
                          {open === branch.branchId
                            ? dict.organization.close
                            : dict.organization.open}
                        </Button>
                      </div>
                    </div>
                    {open === branch.branchId ? (
                      <BranchPanel
                        accessToken={session.accessToken}
                        branch={branch}
                        canUpdate={canUpdate}
                        onChanged={setNote}
                      />
                    ) : null}
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      {canManageTeams ? (
        <section
          className={styles.section}
          aria-label={dict.organization.supportTeams}
        >
          <h2 className={styles.sectionTitle}>
            {dict.organization.supportTeams}
          </h2>
          {/* The distinction ADR 0022 exists for, on the one screen that
              shows both words. Anybody reading this page has just seen
              departments inside a branch; without this line the two read as
              the same idea with different names. */}
          <p className={styles.hint}>{dict.organization.supportTeamsHint}</p>

          <Card className={styles.createCard}>
            <h3 className={styles.panelTitle}>{dict.organization.addTeam}</h3>
            <form
              className={styles.createForm}
              aria-label={dict.organization.teamFormLabel}
              onSubmit={(event) => void submitTeam(event)}
            >
              <Input
                id="team-code"
                label={dict.organization.code}
                value={teamCode}
                onChange={(event) => setTeamCode(event.target.value)}
                placeholder={dict.organization.teamCodePlaceholder}
              />
              <Input
                id="team-name"
                label={dict.organization.name}
                value={teamName}
                onChange={(event) => setTeamName(event.target.value)}
                placeholder={dict.organization.teamNamePlaceholder}
              />
              {teamFormError ? <FormError>{teamFormError}</FormError> : null}
              {/* Both facts said before they are chosen, not after neither
                  can be undone by the person who chose. */}
              <p className={styles.hint}>{dict.organization.teamCodeHint}</p>
              <Button
                type="submit"
                loading={creatingTeam}
                className={styles.submit}
              >
                {dict.organization.createTeam}
              </Button>
            </form>
          </Card>

          {teamsError ? (
            <FormError>{teamsError}</FormError>
          ) : teams === null ? (
            <div role="status" aria-label={dict.organization.loadingTeams}>
              <Skeleton width="60%" height="1rem" />
            </div>
          ) : teams.length === 0 ? (
            <p className={styles.empty}>
              No support teams yet. Create one for each group that resolves
              tickets — one central team is enough to start, and it will serve
              every branch.
            </p>
          ) : (
            <ul className={styles.list}>
              {teams.map((team) => (
                <li key={team.teamId}>
                  <Card className={styles.branchCard}>
                    <div className={styles.row}>
                      <div className={styles.rowMain}>
                        <span className={styles.rowTitle}>{team.name}</span>
                        <span className={styles.meta}>{team.code}</span>
                      </div>
                      <div className={styles.rowActions}>
                        {team.status === 'archived' ? (
                          <span className={styles.statusTag}>
                            {dict.organization.archived}
                          </span>
                        ) : null}
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            void setTeamStatus(
                              team,
                              team.status === 'archived'
                                ? 'active'
                                : 'archived',
                            )
                          }
                        >
                          {team.status === 'archived'
                            ? dict.organization.reopen
                            : dict.organization.archive}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          aria-expanded={openTeam === team.teamId}
                          onClick={() =>
                            setOpenTeam(
                              openTeam === team.teamId ? null : team.teamId,
                            )
                          }
                        >
                          {openTeam === team.teamId
                            ? dict.organization.close
                            : dict.organization.open}
                        </Button>
                      </div>
                    </div>
                    {openTeam === team.teamId ? (
                      <TeamPanel
                        accessToken={session.accessToken}
                        team={team}
                        branches={branches}
                        people={people}
                        onChanged={(message) => {
                          setNote(message);
                          void loadTeams();
                        }}
                      />
                    ) : null}
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}
    </div>
  );
}
