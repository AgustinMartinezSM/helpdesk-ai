'use client';

import { useDictionary } from '../dictionary-context';
import { Button } from './button';
import { FormError } from './field';
import styles from './load-error.module.css';

/** A page that could not load: what happened, and the way to try again. */
export function LoadError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  const dict = useDictionary();
  return (
    <div className={styles.box}>
      <FormError>{message}</FormError>
      <Button variant="secondary" size="sm" onClick={onRetry}>
        {dict.common.retry}
      </Button>
    </div>
  );
}
