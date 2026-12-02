import { useState } from 'react';
import type { ReactNode } from 'react';
import { Box, Button, Flex, Icon, Input, Modal, ModalBody } from '@hubspot/ui-extensions';

/**
 * Search box on the left, Filter button on the right. The filter controls
 * live in a modal. Returns the committed search text and the rendered bar.
 */
export function useSearchBar(id: string, placeholder: string, filters?: ReactNode) {
  const [draft, setDraft] = useState('');
  const [query, setQuery] = useState('');
  const modalId = `${id}-filters`;

  const bar = (
    <>
      <Flex direction="row" gap="small" align="end">
        <Box flex={1}>
          <Input
            label="Search"
            name={`${id}-search`}
            placeholder={placeholder}
            value={draft}
            onInput={setDraft}
            onChange={setDraft}
          />
        </Box>
        <Button variant="primary" onClick={() => setQuery(draft)}>
          Search
        </Button>
        {filters ? (
          <Button variant="secondary" onClick={(_e, reactions) => reactions.openModal(modalId)}>
            <Icon name="filter" /> Filter
          </Button>
        ) : null}
      </Flex>
      {filters ? (
        <Modal id={modalId} title="Filters" width="md">
          <ModalBody>{filters}</ModalBody>
        </Modal>
      ) : null}
    </>
  );

  return { query: query.trim().toLowerCase(), bar };
}

/** True when every word of the query appears somewhere in the haystack. */
export function matches(query: string, ...fields: string[]): boolean {
  if (!query) return true;
  const hay = fields.join(' ').toLowerCase();
  return query.split(/\s+/).every((word) => hay.includes(word));
}

/** "Show all" pagination: the first 10, or everything once asked. */
export function useShowAll<T>(items: T[], first = 10) {
  const [all, setAll] = useState(false);
  const visible = all ? items : items.slice(0, first);
  const more =
    !all && items.length > first ? (
      <Button variant="secondary" onClick={() => setAll(true)}>
        Show all {items.length}
      </Button>
    ) : null;
  return { visible, more };
}
