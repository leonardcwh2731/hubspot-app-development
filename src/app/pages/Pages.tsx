import { useState } from 'react';
import type { ReactNode } from 'react';
import { hubspot, Box, Button, Divider, Flex, Text } from '@hubspot/ui-extensions';
import { createPageRouter, PageRoutes, type PageRoutesLayoutProps } from '@hubspot/ui-extensions/pages';
import { DEFAULT_ICP } from '@veraops/shared/tiers';
import { DashboardPage } from './DashboardPage.tsx';
import { StagePage } from './StagePage.tsx';
import { IntroOverviewPage } from './IntroOverviewPage.tsx';
import { SuggestionsPage } from './SuggestionsPage.tsx';
import { IcpPage, type Icp } from './IcpPage.tsx';
import { TieringPage } from './TieringPage.tsx';
import { DealsPage } from './DealsPage.tsx';

/**
 * The VeraOps app page: one vertical menu on the left, grouped into
 * Dashboard / Intro Path / Analysis, and the chosen view on the right.
 */

const GROUPS = ['Dashboard', 'Intro Path', 'Analysis'] as const;

const NAV = [
  { id: 'overview', group: 'Dashboard', label: 'Overview' },
  { id: 'new-dormant', group: 'Dashboard', label: 'New dormant' },
  { id: 'backlog', group: 'Dashboard', label: 'Backlog' },
  { id: 're-dormant', group: 'Dashboard', label: 'Re-dormant' },
  { id: 'reactivated', group: 'Dashboard', label: 'Reactivated' },
  { id: 'intro-overview', group: 'Intro Path', label: 'Referrers' },
  { id: 'suggestions', group: 'Intro Path', label: 'Suggestions' },
  { id: 'icp', group: 'Analysis', label: 'ICP' },
  { id: 'tiering', group: 'Analysis', label: 'Tiers' },
  { id: 'deals', group: 'Analysis', label: 'Deals' },
] as const;

type ViewId = (typeof NAV)[number]['id'];

function view(id: ViewId, icp: Icp, setIcp: (icp: Icp) => void): ReactNode {
  switch (id) {
    case 'overview':
      return <DashboardPage />;
    case 'new-dormant':
    case 'backlog':
    case 're-dormant':
    case 'reactivated':
      return <StagePage key={id} stage={id} />;
    case 'intro-overview':
      return <IntroOverviewPage />;
    case 'suggestions':
      return <SuggestionsPage />;
    case 'icp':
      return <IcpPage icp={icp} onChange={setIcp} />;
    case 'tiering':
      return <TieringPage />;
    case 'deals':
      return <DealsPage />;
  }
}

function DashboardApp() {
  const [selected, setSelected] = useState<ViewId>('overview');
  const [menuOpen, setMenuOpen] = useState(true);
  // Lives here so ICP edits survive switching views. A reload resets it:
  // saving it would need the backend, which was never switched on.
  const [icp, setIcp] = useState<Icp>(DEFAULT_ICP);

  return (
    <Flex direction="row" gap="medium">
      <Box flex="none">
        {menuOpen ? (
          <Flex direction="column" gap="medium" align="stretch">
            <Button variant="transparent" onClick={() => setMenuOpen(false)}>
              ‹ Hide menu
            </Button>
            {GROUPS.map((group) => (
              <Flex key={group} direction="column" gap="extra-small" align="stretch">
                <Divider />
                <Text variant="microcopy" format={{ fontWeight: 'bold' }}>
                  {group.toUpperCase()}
                </Text>
                {NAV.filter((item) => item.group === group).map((item) => (
                  <Button key={item.id} variant="transparent" onClick={() => setSelected(item.id)}>
                    {`${selected === item.id ? '●' : '○'}  ${item.label}`}
                  </Button>
                ))}
              </Flex>
            ))}
          </Flex>
        ) : (
          <Button variant="transparent" onClick={() => setMenuOpen(true)}>
            ☰ Menu
          </Button>
        )}
      </Box>
      <Box flex={1}>{view(selected, icp, setIcp)}</Box>
    </Flex>
  );
}

const Layout = ({ children }: PageRoutesLayoutProps) => <>{children}</>;

const PageRouter = createPageRouter(
  <PageRoutes layoutComponent={Layout}>
    <PageRoutes.IndexRoute component={DashboardApp} />
  </PageRoutes>,
);

hubspot.extend<'pages'>(() => <PageRouter />);
