import type { Project } from '../data/projects';

/** What /projects.json holds. ModCheckSite reads it to find mods that are missing from the site. */
export type CatalogueIndex = {
  projects: { name: string; repo: string; version: string | null }[];
  excluded: { repo: string; reason: string }[];
};

/** A project is named after its repository, whether or not that is public. `excluded` maps `owner/name` to a reason. */
export function catalogueIndex(
  projects: readonly Project[],
  excluded: Readonly<Record<string, string>>,
): CatalogueIndex {
  return {
    projects: projects.map(({ name, release }) => ({ name, repo: name, version: release ?? null })),
    excluded: Object.entries(excluded).map(([fullName, reason]) => ({
      repo: fullName.slice(fullName.indexOf('/') + '/'.length),
      reason,
    })),
  };
}
