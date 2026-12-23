import { describe, expect, it } from 'vitest';
import { closedSourceProjects } from './closedSourceProjects';
import {
  commissionExtras,
  commissionExtrasNote,
  commissionPortfolio,
  commissionRates,
  featuredPortfolio,
} from './commissions';
import { groupProjects, projects, projectSizes, type Project } from './projects';

const closedNames = closedSourceProjects.map(({ name }) => name);

describe('commissionPortfolio', () => {
  const portfolio = commissionPortfolio(projects);

  it('places every entry once, ordered Large, Medium, Small', () => {
    const sizes = portfolio.map(({ size }) => size);
    expect(sizes).toEqual(projectSizes.flatMap((size) => sizes.filter((item) => item === size)));
    expect(new Set(sizes)).toEqual(new Set(projectSizes));
    expect(new Set(portfolio.map(({ name }) => name)).size).toBe(portfolio.length);
  });

  it('finds and features a mod under the name it had before its repository was renamed', () => {
    const renamed = projects.map((project) => ({
      ...project,
      name: `${project.name}Renamed`,
      formerNames: [...(project.formerNames ?? []), project.name],
    }));
    const renamedPortfolio = commissionPortfolio(renamed);

    expect(renamedPortfolio.map(({ name }) => name)).toEqual(portfolio.map(({ name }) => `${name}Renamed`));
    expect(featuredPortfolio(renamedPortfolio).map(({ name }) => name)).toEqual(
      featuredPortfolio(portfolio).map(({ name }) => `${name}Renamed`),
    );
  });

  it('gives closed-source entries no repository link, no languages and a bundled, not remote, icon', () => {
    const closed = portfolio.filter(({ name }) => closedNames.includes(name));

    expect(closed).not.toHaveLength(0);
    for (const item of closed) {
      expect(item.url).toBeUndefined();
      expect(item.languages).toEqual([]);
      expect(item.icon).toBeDefined();
      expect(JSON.stringify(item.icon)).not.toMatch(/https?:/);
    }
  });

  it('keeps open-source entries linked to their catalogue repository', () => {
    for (const item of portfolio.filter(({ name }) => !closedNames.includes(name))) {
      expect(item.url).toBe(`https://github.com/brainage04/${item.name}`);
    }
  });

  it('gives every portfolio mod at least one loader', () => {
    for (const item of portfolio) expect(item.loaders?.length, item.name).toBeGreaterThan(0);
  });

  it('fails loudly for missing projects and projects outside a sized mod category', () => {
    const tool: Project = {
      name: 'Tool',
      url: 'https://github.com/brainage04/Tool',
      description: '',
      languages: [],
      category: 'minecraft-dev-tools',
    };

    expect(() => commissionPortfolio([], [{ name: 'Missing', type: 'Mod' }])).toThrow(/not found/);
    expect(() => commissionPortfolio([tool], [{ name: 'Tool', type: 'Mod' }])).toThrow(/not in a sized/);
    expect(
      commissionPortfolio([{ ...tool, category: 'medium-minecraft-mods' }], [{ name: 'Tool', type: 'Mod' }])[0]?.size,
    ).toBe('Medium');
  });

  // Both pages take a mod's size from its category, so a portfolio project is in the matching /projects/ section.
  it('agrees with the /projects/ size sections', () => {
    const sections = groupProjects(projects).find(({ id }) => id === 'minecraft-mods')?.subgroups ?? [];
    for (const { name, size } of portfolio) {
      const section = sections.find((subgroup) => subgroup.projects.some((project) => project.name === name));
      expect(section?.label, name).toBe(`${size} Minecraft Mods`);
    }
  });
});

describe('featuredPortfolio', () => {
  it('features every Large project, then the first three Small ones', () => {
    const portfolio = commissionPortfolio(projects);
    const ofSize = (size: string) => portfolio.filter((item) => item.size === size);
    expect(featuredPortfolio(portfolio)).toEqual([...ofSize('Large'), ...ofSize('Small').slice(0, 3)]);
  });
});

describe('commissionRates', () => {
  // Large is the full-width card on top; the other three are the row below it, and narrow screens stack them in order.
  it('lists the approved cards in order, Large first, in USD', () => {
    expect(commissionRates.map(({ name, usd, kind }) => `${name}: ${usd} ${kind}`)).toEqual([
      'Large mod: 800 from',
      'Small mod or datapack: 50 from',
      'Medium mod or datapack: 200 from',
      'Updates, ports, fixes, changes, support: 30 hourly',
    ]);
    expect(commissionRates.map(({ time }) => time)).toEqual([
      '2–4 weeks or longer',
      'Up to a week, usually 1–2 days',
      'Up to 2 weeks, usually 5–10 days',
      undefined,
    ]);
    // Spaced en dashes, not hyphens.
    for (const { examples } of commissionRates.slice(0, 3)) expect(examples).toMatch(/^One [^–]+ features – /);
    expect(commissionRates[3]?.examples).toMatch(/support during a stream or event \(1 hour minimum\)$/);
    expect(
      commissionExtras.map(({ topic, adjustments }) => [
        topic,
        adjustments.map(({ condition, change }) => `${condition}: ${change}`),
      ]),
    ).toEqual([
      [
        'Mod loaders',
        ['Fabric and NeoForge: included', 'One mod loader only: −10%', 'Each additional mod loader: +15%'],
      ],
      [
        'Minecraft versions',
        [
          'Each additional minor version (e.g. 1.21.1 alongside 1.21.4): +5%',
          'Each additional major version (e.g. 1.20 alongside 1.21): +20%',
          'Every minor version of one major version (e.g. all of 1.21.x): +20%',
        ],
      ],
      ['Rush jobs', ['Delivered in under half the timeline I would normally quote: +25%']],
    ]);
    // A real minus sign (U+2212), not a hyphen.
    expect(commissionExtras[0]?.adjustments[1]?.change.codePointAt(0)).toBe(0x2212);
    expect(commissionExtrasNote).toMatch(/happy to negotiate/);
  });
});
