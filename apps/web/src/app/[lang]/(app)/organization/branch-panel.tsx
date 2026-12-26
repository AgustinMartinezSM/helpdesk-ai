'use client';

import { format } from '../../../../lib/dictionaries';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useDictionary } from '../../../../components/dictionary-context';
import { Button } from '../../../../components/ui/button';
import { FormError, Input } from '../../../../components/ui/field';
import {
  createDepartment,
  createStation,
  getBranchStructure,
  updateDepartment,
  updateStation,
  type Branch,
  type BranchStructure,
  type StructureStatus,
} from '../../../../lib/organization';
import styles from './page.module.css';

/**
 * One string rather than a fragment of two: an archived marker rendered as a
 * sibling text node splits the label, and a reader (screen or test) then has
 * to reassemble it.
 */
function withArchived(
  label: string,
  status: StructureStatus,
  suffix: string,
): string {
  return status === 'archived' ? `${label}${suffix}` : label;
}

export interface BranchPanelProps {
  accessToken: string;
  branch: Branch;
  canUpdate: boolean;
  onChanged: (message: string) => void;
}

/**
 * What is inside one branch: its departments and its service points.
 *
 * Both live here rather than on screens of their own because neither means
 * anything apart from the branch — a department list without it is a list of
 * names. Archived rows stay visible, which is what makes un-archiving
 * possible at all.
 */
export function BranchPanel({
  accessToken,
  branch,
  canUpdate,
  onChanged,
}: BranchPanelProps) {
  const dict = useDictionary();
  const [structure, setStructure] = useState<BranchStructure | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [departmentName, setDepartmentName] = useState('');
  const [stationCode, setStationCode] = useState('');
  const [stationName, setStationName] = useState('');
  const [busy, setBusy] = useState(false);

  const { branchId } = branch;

  const load = useCallback(async () => {
    try {
      setStructure(await getBranchStructure(accessToken, branchId));
      setError(null);
    } catch (failure) {
      setError(
        failure instanceof Error && failure.message
          ? failure.message
          : dict.branchPanel.loadFailed,
      );
    }
  }, [accessToken, branchId]);

  useEffect(() => {
    void load();
  }, [load]);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
      await load();
    } catch (failure) {
      setError(
        failure instanceof Error && failure.message
          ? failure.message
          : dict.branchPanel.requestFailed,
      );
    } finally {
      setBusy(false);
    }
  }

  function addDepartment(event: FormEvent) {
    event.preventDefault();
    if (!departmentName.trim()) {
      return;
    }
    void run(async () => {
      await createDepartment(accessToken, branchId, departmentName.trim());
      setDepartmentName('');
      onChanged(
        format(dict.branchPanel.departmentAdded, { branch: branch.name }),
      );
    });
  }

  function addStation(event: FormEvent) {
    event.preventDefault();
    if (!stationCode.trim() || !stationName.trim()) {
      return;
    }
    void run(async () => {
      await createStation(accessToken, branchId, {
        code: stationCode.trim(),
        name: stationName.trim(),
      });
      setStationCode('');
      setStationName('');
      onChanged(
        format(dict.branchPanel.servicePointAdded, { branch: branch.name }),
      );
    });
  }

  return (
    <div className={styles.panel}>
      {branch.status === 'archived' ? (
        // Archiving a branch does not cascade (Sprint 9.11, D4) — its
        // contents are still here, they are simply unreachable through it.
        <p className={styles.hint}>{dict.branchPanel.archivedNotice}</p>
      ) : null}

      <section
        aria-label={dict.branchPanel.departments}
        className={styles.panelSection}
      >
        <h3 className={styles.panelTitle}>{dict.branchPanel.departments}</h3>
        {structure === null ? (
          <p className={styles.empty}>{dict.branchPanel.loading}</p>
        ) : structure.departments.length === 0 ? (
          <p className={styles.empty}>{dict.branchPanel.none}</p>
        ) : (
          <ul className={styles.itemList}>
            {structure.departments.map((department) => (
              <li key={department.departmentId} className={styles.item}>
                <span>
                  {withArchived(
                    department.name,
                    department.status,
                    dict.memberAdmin.archivedSuffix,
                  )}
                </span>
                {canUpdate ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      void run(async () => {
                        await updateDepartment(
                          accessToken,
                          department.departmentId,
                          {
                            status:
                              department.status === 'archived'
                                ? 'active'
                                : 'archived',
                          },
                        );
                        onChanged(
                          format(dict.branchPanel.updated, {
                            name: department.name,
                          }),
                        );
                      })
                    }
                  >
                    {department.status === 'archived'
                      ? dict.branchPanel.restore
                      : dict.branchPanel.archive}
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        {canUpdate ? (
          <form
            className={styles.inlineForm}
            aria-label={format(dict.branchPanel.addDepartmentLabel, {
              branch: branch.name,
            })}
            onSubmit={addDepartment}
          >
            <Input
              id={`department-${branchId}`}
              label={dict.branchPanel.newDepartment}
              value={departmentName}
              onChange={(event) => setDepartmentName(event.target.value)}
              placeholder={dict.branchPanel.departmentPlaceholder}
            />
            <Button type="submit" size="sm" loading={busy}>
              {dict.branchPanel.add}
            </Button>
          </form>
        ) : null}
      </section>

      <section
        aria-label={dict.branchPanel.servicePoints}
        className={styles.panelSection}
      >
        <h3 className={styles.panelTitle}>{dict.branchPanel.servicePoints}</h3>
        {/* ADR 0016: a station is a place a request can name, never something
            that authenticates. Saying so here keeps the interface from
            implying it is an account. */}
        <p className={styles.hint}>{dict.branchPanel.servicePointHint}</p>
        {structure === null ? (
          <p className={styles.empty}>{dict.branchPanel.loading}</p>
        ) : structure.stations.length === 0 ? (
          <p className={styles.empty}>{dict.branchPanel.none}</p>
        ) : (
          <ul className={styles.itemList}>
            {structure.stations.map((station) => (
              <li key={station.stationId} className={styles.item}>
                <span>
                  {withArchived(
                    `${station.name} · ${station.code}`,
                    station.status,
                    dict.memberAdmin.archivedSuffix,
                  )}
                </span>
                {canUpdate ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      void run(async () => {
                        await updateStation(accessToken, station.stationId, {
                          status:
                            station.status === 'archived'
                              ? 'active'
                              : 'archived',
                        });
                        onChanged(
                          format(dict.branchPanel.updated, {
                            name: station.name,
                          }),
                        );
                      })
                    }
                  >
                    {station.status === 'archived'
                      ? dict.branchPanel.restore
                      : dict.branchPanel.archive}
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        {canUpdate ? (
          <form
            className={styles.inlineForm}
            aria-label={format(dict.branchPanel.addServicePointLabel, {
              branch: branch.name,
            })}
            onSubmit={addStation}
          >
            <Input
              id={`station-code-${branchId}`}
              label={dict.branchPanel.code}
              value={stationCode}
              onChange={(event) => setStationCode(event.target.value)}
              placeholder={dict.branchPanel.stationCodePlaceholder}
            />
            <Input
              id={`station-name-${branchId}`}
              label={dict.branchPanel.name}
              value={stationName}
              onChange={(event) => setStationName(event.target.value)}
              placeholder={dict.branchPanel.stationNamePlaceholder}
            />
            <Button type="submit" size="sm" loading={busy}>
              {dict.branchPanel.add}
            </Button>
          </form>
        ) : null}
      </section>

      {error ? <FormError>{error}</FormError> : null}
    </div>
  );
}
