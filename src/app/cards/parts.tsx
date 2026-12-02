import type { ReactNode } from 'react';
import { Button, Divider, Flex, Icon, LoadingSpinner, Tag, Text } from '@hubspot/ui-extensions';

/** Small building blocks shared by the cards. */

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Flex direction="column" gap="extra-small">
      <Text variant="microcopy">{label}</Text>
      <Text>{children}</Text>
    </Flex>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <Divider />
      <Text format={{ fontWeight: 'bold' }}>{title}</Text>
      {children}
    </>
  );
}

export function Loading({ error }: { error: string | null }) {
  if (error) {
    return <Text>Could not load VeraOps data: {error}</Text>;
  }
  return <LoadingSpinner label="Loading VeraOps data…" showLabel />;
}

/** A refresh button with a confirmation tag above it. */
export function RefreshButton({
  label,
  status,
  onClick,
}: {
  label: string;
  status: string | null;
  onClick: () => void;
}) {
  return (
    <>
      {status ? <Tag variant="success">✓ {status}</Tag> : null}
      <Button variant="secondary" onClick={onClick}>
        <Icon name="refresh" /> {label}
      </Button>
    </>
  );
}
