import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AccessibleRoster from '@/world/ui/AccessibleRoster';
import NameCard from '@/world/ui/NameCard';
import { updateScene } from '@/world/ui/sceneStore';
import { publishHover } from '@/world/ui/labelStore';
import { teamMembers } from '@/data/teamMembers';
import { roster } from '@/world/characters/roster';

describe('Phase 5 AccessibleRoster and NameCard', () => {
  beforeEach(() => {
    updateScene({
      hoveredCharacter: null,
      selectedCharacter: null,
      activeModal: null,
      cameraZone: 'entrance',
    });
    publishHover(null);
  });

  it('exposes seven direct /team/:slug links and announces hovered and camera zones', () => {
    render(
      <MemoryRouter>
        <AccessibleRoster />
      </MemoryRouter>
    );

    const rosterNav = screen.getByTestId('accessible-roster');
    const links = rosterNav.querySelectorAll('a[href^="/team/"]');
    expect(links).toHaveLength(7);

    const hrefs = Array.from(links).map((el) => el.getAttribute('href'));
    for (const member of roster) {
      expect(hrefs).toContain(`/team/${member.id}`);
    }

    const liveRegion = screen.getByTestId('zone-live-region');
    expect(liveRegion).toHaveAttribute('aria-live', 'polite');
    expect(liveRegion.textContent).toContain('Entrance');

    act(() => {
      updateScene({ cameraZone: 'campfire_lounge' });
    });
    expect(liveRegion.textContent).toContain('Campfire');

    act(() => {
      publishHover('research_lab');
    });
    expect(liveRegion.textContent).toContain('Research');
  });

  it('renders NameCard matching teamMembers data for all seven members', () => {
    const { rerender } = render(<NameCard />);

    for (const member of teamMembers) {
      act(() => {
        updateScene({ hoveredCharacter: member.slug, selectedCharacter: null });
      });
      rerender(<NameCard />);
      const card = screen.getByTestId('character-name-card');
      expect(card.textContent).toContain(member.name);
      expect(card.textContent).toContain(member.title);
      expect(card.textContent).toContain(member.specialty);
    }
  });
});
