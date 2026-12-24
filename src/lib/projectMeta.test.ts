import { describe, expect, it } from 'vitest';
import type { Project, ProjectCategoryId } from '../data/projects';
import { formatProjectMeta, joinLastFacts, projectMeta, titleSegments } from './projectMeta';

describe('formatProjectMeta', () => {
  it('joins the version, loaders and side with pipes, in lower case', () => {
    expect(formatProjectMeta({ versions: ['26.2'], loaders: ['Fabric', 'NeoForge'], side: 'server' })).toBe(
      '26.2 | fabric, neoforge | server-side',
    );
  });

  it('shows several versions as a range from the oldest to the newest', () => {
    expect(formatProjectMeta({ versions: ['1.21.1', '1.21.10', '26.2'], loaders: ['Fabric'] })).toBe(
      '1.21.1–26.2 | fabric',
    );
    expect(formatProjectMeta({ versions: ['1.8.9'], loaders: ['Forge'] })).toBe('1.8.9 | forge');
  });

  it('names each side', () => {
    expect(formatProjectMeta({ side: 'client' })).toBe('client-side');
    expect(formatProjectMeta({ side: 'server' })).toBe('server-side');
    expect(formatProjectMeta({ side: 'both' })).toBe('server-and-client');
  });

  it('leaves out an unknown side and unknown versions', () => {
    expect(formatProjectMeta({ versions: ['26.2'], loaders: ['Forge'] })).toBe('26.2 | forge');
    expect(formatProjectMeta({ loaders: ['Fabric'], side: 'client' })).toBe('fabric | client-side');
  });

  it('never lists loaders for a datapack, so one without versions or a side has no line', () => {
    expect(formatProjectMeta({ type: 'Datapack' })).toBe('');
    expect(formatProjectMeta({ versions: ['26.2'], type: 'Datapack', loaders: ['Fabric'] })).toBe('26.2');
  });

  it('is empty when nothing is known', () => {
    expect(formatProjectMeta({})).toBe('');
  });
});

describe('projectMeta', () => {
  const project = (overrides: Partial<Project>): Project => ({
    name: 'Example',
    description: '',
    languages: [],
    category: 'large-minecraft-mods',
    ...overrides,
  });

  it("uses the project's versions, loaders and side, and the category's type unless the project gives one", () => {
    expect(projectMeta(project({ versions: ['26.2'], loaders: ['Fabric'], side: 'client', release: '1.0.0' }))).toBe(
      '26.2 | fabric | client-side',
    );
    expect(projectMeta(project({ category: 'minecraft-datapacks', loaders: ['Fabric'] }))).toBe('');
    expect(projectMeta({ ...project({ category: 'minecraft-datapacks', loaders: ['Fabric'] }), type: 'Mod' })).toBe(
      'fabric',
    );
    expect(projectMeta(project({ category: 'websites' }))).toBe('');
  });
});

describe('a mod without a release', () => {
  it('says so, unlike a released mod, a template or another kind of project', () => {
    const meta = (category: ProjectCategoryId, release: string | null | undefined = null) =>
      projectMeta({ name: 'Example', description: '', languages: [], category, release });
    expect(meta('small-minecraft-mods')).toBe('unreleased');
    expect(meta('minecraft-dev-tools')).toBe('unreleased');
    expect(meta('small-minecraft-mods', '1.0.0')).toBe('');
    expect(projectMeta({ name: 'Unknown', description: '', languages: [], category: 'small-minecraft-mods' })).toBe('');
    expect(meta('templates-starters')).toBe('');
    expect(meta('minecraft-datapacks')).toBe('');
    expect(meta('websites')).toBe('');
  });
});

describe('joinLastFacts', () => {
  it('keeps the last two facts together only where both fit on a phone line', () => {
    expect(joinLastFacts('26.3\u00a0| fabric\u00a0| client-side')).toBe('26.3\u00a0| fabric\u00a0|\u00a0client-side');
    expect(joinLastFacts('26.3\u00a0| fabric, neoforge')).toBe('26.3\u00a0| fabric,\u00a0neoforge');
    const long = 'fabric\u00a0| server-and-client\u00a0| unreleased';
    expect(joinLastFacts(long)).toBe(long);
  });
});

describe('titleSegments', () => {
  it('splits names at camel-case humps and before the dots of a domain name', () => {
    expect(titleSegments('FortniteInMinecraft')).toEqual(['Fortnite', 'In', 'Minecraft']);
    expect(titleSegments('BrainageHUD')).toEqual(['Brainage', 'HUD']);
    expect(titleSegments('HUDRendererLib')).toEqual(['HUD', 'Renderer', 'Lib']);
    expect(titleSegments('brainage04.github.io')).toEqual(['brainage04', '.github', '.io']);
    expect(titleSegments('Telekinesis')).toEqual(['Telekinesis']);
  });
});
