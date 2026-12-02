import { describe, it, expect } from 'vitest';
import {
  STATES,
  STATE_TABLE,
  createStateMachine,
  minimumDuration,
  isTransitionAllowed,
} from '@/world/characters/stateMachine';

const PATH = {
  points: [
    { x: 0, z: 0 },
    { x: 2, z: 0 },
  ],
  speed: 1,
  arrivalState: 'idle_stand',
};

describe('character state machine', () => {
  it('knows the seven planned states', () => {
    expect(STATES).toEqual([
      'idle_stand',
      'idle_sit',
      'work_stand',
      'work_sit',
      'walk',
      'break_sit',
      'break_stand',
    ]);
  });

  it('never enters a state that is not listed as allowed from the current state', () => {
    const machine = createStateMachine({ initial: 'work_sit', random: () => 0 });

    expect(machine.request('walk')).toBe(false);
    expect(machine.update(60)).not.toBe('walk');
    expect(STATE_TABLE.work_sit.next).toContain(machine.state);

    const allowed = createStateMachine({ initial: 'work_sit', random: () => 0 });
    allowed.request('idle_sit');
    expect(allowed.update(60)).toBe('idle_sit');
  });

  it('respects the minimum duration of a state before a non-forced transition', () => {
    const machine = createStateMachine({ initial: 'work_sit', random: () => 0 });
    const duration = minimumDuration('work_sit');

    machine.request('idle_sit');
    machine.update(duration - 0.01);
    expect(machine.state).toBe('work_sit');

    machine.update(0.02);
    expect(machine.state).toBe('idle_sit');
  });

  it('allows a forced transition to skip the minimum duration', () => {
    const machine = createStateMachine({ initial: 'work_sit', random: () => 0 });

    expect(machine.force('idle_sit')).toBe(true);
    expect(machine.state).toBe('idle_sit');
    expect(machine.elapsed).toBe(0);
  });

  it('refuses to start walking without a path', () => {
    const machine = createStateMachine({ initial: 'idle_stand', random: () => 0 });

    expect(machine.request('walk')).toBe(false);
    expect(machine.state).toBe('idle_stand');

    expect(machine.request('walk', { path: PATH })).toBe(true);
    expect(machine.update(minimumDuration('idle_stand') + 0.1)).toBe('walk');
  });

  it('keeps walking until the path arrives at its target', () => {
    const machine = createStateMachine({ initial: 'idle_stand', random: () => 0 });

    machine.request('walk', { path: PATH });
    machine.update(minimumDuration('idle_stand') + 0.1);
    expect(machine.state).toBe('walk');

    machine.update(1);
    expect(machine.state).toBe('walk');
    expect(machine.pathProgress).toBeLessThan(1);
    expect(machine.position?.x).toBeCloseTo(1, 2);

    machine.update(5);
    expect(machine.state).toBe('idle_stand');
    expect(machine.pathProgress).toBe(1);
    expect(machine.position).toBeNull();
  });

  it('declares a minimum duration and allowed next states for every state', () => {
    for (const state of STATES) {
      expect(STATE_TABLE[state], `${state} has no definition`).toBeTruthy();
      expect(STATE_TABLE[state].minDuration).toBeGreaterThan(0);
      expect(STATE_TABLE[state].next.length).toBeGreaterThan(0);

      for (const next of STATE_TABLE[state].next) {
        expect(STATES).toContain(next);
        expect(isTransitionAllowed(state, next)).toBe(true);
      }
    }
  });

  it('never leaves a seated character in a standing work state', () => {
    for (const state of ['idle_sit', 'work_sit', 'break_sit']) {
      expect(STATE_TABLE[state].next).not.toContain('work_stand');
      expect(STATE_TABLE[state].next).not.toContain('idle_stand');
    }
  });

  it('picks an allowed next state when the duration elapses without a request', () => {
    const machine = createStateMachine({ initial: 'idle_sit', random: () => 0 });

    machine.update(minimumDuration('idle_sit') + 0.1);
    expect(STATE_TABLE.idle_sit.next).toContain(machine.state);
  });
});
