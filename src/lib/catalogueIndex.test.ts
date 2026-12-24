import { describe, expect, it } from 'vitest';
import { catalogueIndex } from './catalogueIndex';

describe('catalogueIndex', () => {
  it('names each project with its released version, and each excluded repository with its reason', () => {
    const project = { description: '', languages: [], category: 'small-minecraft-mods' as const };
    expect(
      catalogueIndex(
        [
          { ...project, name: 'Released', release: '1.2.0' },
          { ...project, name: 'Unreleased' },
        ],
        { 'owner/fork': 'A fork.' },
      ),
    ).toEqual({
      projects: [
        { name: 'Released', repo: 'Released', version: '1.2.0' },
        { name: 'Unreleased', repo: 'Unreleased', version: null },
      ],
      excluded: [{ repo: 'fork', reason: 'A fork.' }],
    });
  });
});
