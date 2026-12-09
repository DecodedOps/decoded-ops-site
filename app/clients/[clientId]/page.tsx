'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import ProposalHero from './components/ProposalHero';
import ChallengeSection from './components/ChallengeSection';
import JourneySection from './components/JourneySection';
import RoadmapSection from './components/RoadmapSection';
import QuickWinsSection from './components/QuickWinsSection';
import DemoSection from './components/DemoSection';
import WhySection from './components/WhySection';
import PricingSection from './components/PricingSection';
import NextStepsSection from './components/NextStepsSection';
import AcceptanceSection from './components/AcceptanceSection';
import PortalMockupSection from './components/PortalMockupSection';
import { tacklebagProposal } from './data/tacklebag-proposal';
import { tacklebagProposalV2 } from './data/tacklebag-proposal-v2';
import { cobraWorkwearProposal } from './data/cobra-workwear-proposal';
import { hanicksProposal } from './data/hanicks-proposal';
import { cwearProposal } from './data/cwear-proposal';
import { scotshirtsProposal } from './data/scotshirts-proposal';

// Populated after the 2026 database migration (legacy doc IDs)
// e.g. 'tacklebag': 'uuid-from-client_documents',
const LEGACY_PROPOSAL_REDIRECTS: Record<string, string> = {
  // 'tacklebag': '',
  // 'tacklebag-v2': '',
  // 'cobra-workwear': '',
  // 'hanicks': '',
  // 'cwear': '',
  // 'scotshirts': '',
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the six proposal data files have different shapes (optional demo/portalMockup, differing roadmap/systems fields); a shared type needs a data-model change
const proposals: Record<string, any> = {
  tacklebag: tacklebagProposal,
  'tacklebag-v2': tacklebagProposalV2,
  'cobra-workwear': cobraWorkwearProposal,
  hanicks: hanicksProposal,
  cwear: cwearProposal,
  scotshirts: scotshirtsProposal,
};

function ProposalNav({ hasPortal, hasDemo }: { hasPortal: boolean; hasDemo: boolean }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const middleLink: [string, string] | null = hasPortal
    ? ['#portal-mockup', 'Portal']
    : hasDemo
    ? ['#demo', 'Demo']
    : null;

  const navLinks: [string, string][] = [
    ['#challenge', 'Challenge'],
    ['#roadmap', 'Roadmap'],
    ...(middleLink ? [middleLink] : []),
    ['#investment', 'Investment'],
    ['#accept', 'Accept'],
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-[100] px-10 py-4 flex justify-between items-center transition-all duration-300 ${
        scrolled
          ? 'bg-[rgba(2,48,71,0.95)] backdrop-blur-md border-b border-[rgba(33,158,188,0.2)]'
          : 'bg-transparent'
      }`}
    >
      <div className="text-lg font-bold tracking-tight">
        <span className="text-[#F8F9FA]">Decoded</span><span className="text-[#FFB703]">Ops</span>
      </div>
      <div className="hidden md:flex gap-7">
        {navLinks.map(([href, label]) => (
          <a
            key={href}
            href={href}
            className="text-xs font-medium text-[rgba(255,255,255,0.6)] hover:text-[#FFB703] transition-colors tracking-wide"
          >
            {label}
          </a>
        ))}
      </div>
      <a
        href="#accept"
        className="px-5 py-2 bg-[#219EBC] hover:bg-[#1a7d97] text-white text-xs font-bold rounded-md transition-colors"
      >
        Start Phase 1 →
      </a>
    </nav>
  );
}

export default function ProposalPage() {
  const params = useParams();
  const router = useRouter();
  const clientId = (params.clientId as string) || 'tacklebag';

  useEffect(() => {
    const redirectDocId = LEGACY_PROPOSAL_REDIRECTS[clientId];
    if (redirectDocId) {
      router.push(`/clients/documents/view/${redirectDocId}`);
    }
  }, [clientId, router]);

  const proposal = proposals[clientId];
  if (!proposal) {
    return (
      <main className="min-h-screen bg-[#023047] flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-black text-white mb-2">Proposal not found</h1>
          <p className="text-sm text-[rgba(255,255,255,0.5)]">
            No proposal exists for &quot;{clientId}&quot;.
          </p>
        </div>
      </main>
    );
  }

  return (
    <>
      <ProposalNav hasPortal={!!proposal.portalMockup} hasDemo={!!proposal.demo} />
      <div>
            <div id="hero">
              <ProposalHero
                tag={proposal.hero.tag}
                title={proposal.hero.title}
                subtitle={proposal.hero.subtitle}
                stats={proposal.hero.stats}
              />
            </div>

            <div id="challenge">
              <ChallengeSection data={proposal.challenge} systems={proposal.systems} />
            </div>

            <div id="journey">
              <JourneySection data={proposal.journey} />
            </div>

            <div id="roadmap">
              <RoadmapSection data={proposal.roadmap} />
            </div>

            <div id="quickwins">
              <QuickWinsSection wins={proposal.quickWins} section={proposal.quickWinsSection} />
            </div>

            {proposal.demo && (
              <div id="demo">
                <DemoSection data={proposal.demo} />
              </div>
            )}

            {proposal.portalMockup && (
              <div id="portal-mockup">
                <PortalMockupSection data={proposal.portalMockup} />
              </div>
            )}

            <div id="why">
              <WhySection data={proposal.why} />
            </div>

            <div id="investment">
              <PricingSection data={proposal.pricing} />
            </div>

            <div id="nextsteps">
              <NextStepsSection data={proposal.nextSteps} />
            </div>

            <div id="accept">
              <AcceptanceSection data={proposal.acceptance} />
            </div>

            <footer className="bg-[#023047] px-20 py-8 flex justify-between items-center border-t border-[rgba(255,255,255,0.06)] flex-wrap gap-3">
              <div className="text-lg font-bold tracking-tight">
                <span className="text-[#F8F9FA]">Decoded</span><span className="text-[#FFB703]">Ops</span>
              </div>
              <div className="text-xs text-[rgba(255,255,255,0.3)]">
                Prepared exclusively for {proposal.client.company || proposal.client.name} · May 2026 · Confidential
              </div>
              <div className="text-xs text-[rgba(255,255,255,0.3)]">
                craig@decodedops.co.uk · 07735 620 603
              </div>
            </footer>
          </div>
    </>
  );
}
