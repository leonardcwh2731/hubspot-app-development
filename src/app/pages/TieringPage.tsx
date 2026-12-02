import { AutoGrid, Flex, Heading, Tag, Text, Tile } from '@hubspot/ui-extensions';
import { TIER_RULES, type TierRule } from '@veraops/shared/tiers';

/**
 * Tiers: the rules the digest uses for every client. They are checked in the
 * order shown, so do-not-contact (E) and no-verified-email (D) win first.
 */

function variant(rule: TierRule): 'success' | 'warning' | 'error' | 'default' {
  if (rule.tier === 'E') return 'error';
  if (rule.tier === 'D') return 'warning';
  return rule.tier === 'A' ? 'success' : 'default';
}

export function TieringPage() {
  return (
    <Flex direction="column" gap="large">
      <Heading>Tier rules</Heading>
      <Text variant="microcopy">
        Checked top to bottom; the first match wins. Tiers A to C share one ranked list. D and E are not
        ranked and are never suggested.
      </Text>
      <AutoGrid columnWidth={320} gap="medium" flexible>
        {TIER_RULES.map((rule, index) => (
          <Tile key={rule.tier}>
            <Flex direction="column" gap="small">
              <Flex direction="row" gap="small" align="center">
                <Text variant="microcopy">Check {index + 1}</Text>
                <Tag variant={variant(rule)}>Tier {rule.tier}</Tag>
                {rule.ranked ? <Tag>Ranked</Tag> : null}
              </Flex>
              <Text>{rule.rule}</Text>
              {rule.examples.map((example) => (
                <Text key={example} variant="microcopy">
                  • {example}
                </Text>
              ))}
            </Flex>
          </Tile>
        ))}
      </AutoGrid>
    </Flex>
  );
}
