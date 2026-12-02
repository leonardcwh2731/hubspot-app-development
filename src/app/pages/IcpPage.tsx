import { AutoGrid, Button, Flex, Heading, Icon, Modal, ModalBody, Text, TextArea, Tile } from '@hubspot/ui-extensions';
import type { DEFAULT_ICP } from '@veraops/shared/tiers';

/**
 * ICP: three boxes saying who the agency wants to reach and who it does not.
 * "Edit" opens a modal with one text area per box. The defaults are a made-up
 * archetype (a brand-side agency client), not any real client's targeting.
 */

export type Icp = typeof DEFAULT_ICP;

const MODAL = 'icp-edit';
const BOXES: { key: keyof Icp; title: string }[] = [
  { key: 'idealCompany', title: 'Ideal company' },
  { key: 'idealClient', title: 'Ideal client profile' },
  { key: 'antiIcp', title: 'Not a fit' },
];

export function IcpPage({ icp, onChange }: { icp: Icp; onChange: (icp: Icp) => void }) {
  return (
    <Flex direction="column" gap="medium">
      <Heading>ICP</Heading>
      <Text variant="microcopy">Feeds the ICP fit tags and the tier rules.</Text>
      <Flex direction="row">
        <Button variant="secondary" onClick={(_e, reactions) => reactions.openModal(MODAL)}>
          <Icon name="edit" /> Edit
        </Button>
      </Flex>

      <AutoGrid columnWidth={260} gap="medium" flexible>
        {BOXES.map((box) => (
          <Tile key={box.key}>
            <Flex direction="column" gap="small">
              <Text format={{ fontWeight: 'bold' }}>{box.title}</Text>
              {icp[box.key].split('\n').map((line) => (
                <Text key={line} variant="microcopy">
                  {line}
                </Text>
              ))}
            </Flex>
          </Tile>
        ))}
      </AutoGrid>

      <Modal id={MODAL} title="Edit ICP" width="md">
        <ModalBody>
          <Flex direction="column" gap="medium">
            {BOXES.map((box) => (
              <TextArea
                key={box.key}
                label={box.title}
                name={`icp-${box.key}`}
                rows={5}
                value={icp[box.key]}
                onChange={(value) => onChange({ ...icp, [box.key]: value })}
              />
            ))}
            <Flex direction="row" justify="end">
              <Button variant="primary" onClick={(_e, reactions) => reactions.closeModal(MODAL)}>
                Done
              </Button>
            </Flex>
          </Flex>
        </ModalBody>
      </Modal>
    </Flex>
  );
}
