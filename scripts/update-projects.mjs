/* global fetch, console */
import { URL, fileURLToPath } from 'node:url';
import process from 'node:process';
import prettier from 'prettier';
import { writeFile } from 'node:fs/promises';
import { generatedProjects as previousProjects } from '../src/data/projects.generated.ts';
import { categoryOverrides, excludedRepositories, featuredOrder, githubOwner, starLists } from './project-config.mjs';
import {
  collectRepositoryEntries,
  detectMinecraftVersions,
  detectReleaseLoaders,
  detectModSide,
  formerNamesOf,
  isCataloguedRepository,
  nextPagePath,
  pixelArtMaxWidth,
  pngWidth,
  projectFromRepository,
  selectIconPath,
  sideMetadataPaths,
  versionMetadataPaths,
  sortProjects,
  unlistedRepositories,
} from './project-helpers.mjs';

const modList = starLists.find(({ slug }) => slug === 'minecraft-mods');
const FIRST_FEATURED_RANK = 1;
const JSON_INDENT = 2;
const REPOSITORIES_PER_PAGE = 100;
const FIRST_PAGE = 1;
const HTTP_NOT_FOUND = 404;

const outputPath = fileURLToPath(new URL('../src/data/projects.generated.ts', import.meta.url));
const token = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN;
const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'brainage04-project-sync',
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
};

async function request(url, responseType = 'json') {
  const response = await fetch(url, { headers });
  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText} for ${url}`);
  }
  return responseType === 'text' ? response.text() : response.json();
}

/** The files of the default branch, as `{ paths, truncated }`. GitHub cuts off the list of a very large repo. */
async function repositoryTree(repository) {
  const branch = encodeURIComponent(repository.default_branch);
  const { tree, truncated } = await request(
    `https://api.github.com/repos/${repository.full_name}/git/trees/${branch}?recursive=1`,
  );
  return { paths: tree.filter((entry) => entry.type === 'blob').map((entry) => entry.path), truncated };
}

/** File paths on the default branch, or an empty list (with a warning) when the tree cannot be read. */
async function repositoryPaths(repository) {
  try {
    const { paths, truncated } = await repositoryTree(repository);
    if (truncated) console.warn(`File tree truncated for ${repository.full_name}`);
    return paths;
  } catch (error) {
    console.warn(`No file tree loaded for ${repository.full_name}: ${error.message}`);
    return [];
  }
}

function rawUrl(repository, path) {
  const branch = encodeURIComponent(repository.default_branch);
  const encodedPath = path.split('/').map(encodeURIComponent).join('/');
  return `https://raw.githubusercontent.com/${repository.full_name}/${branch}/${encodedPath}`;
}

/** The files at `paths` on the default branch, as `{ path, text }`. */
async function repositoryFiles(repository, paths) {
  return Promise.all(paths.map(async (path) => ({ path, text: await request(rawUrl(repository, path), 'text') })));
}

/** The version of the newest full GitHub release, or null when the mod has none. */
async function repositoryRelease(repository) {
  const url = `https://api.github.com/repos/${repository.full_name}/releases/latest`;
  const response = await fetch(url, { headers });
  if (response.status === HTTP_NOT_FOUND) return null;
  if (!response.ok) throw new Error(`${response.status} ${response.statusText} for ${url}`);
  const { tag_name: tag } = await response.json();
  return tag.replace(/^v(?=\d)/u, '');
}

async function ownedRepositories() {
  const repositories = [];
  for (let page = FIRST_PAGE; ; page++) {
    const batch = await request(
      `https://api.github.com/users/${githubOwner}/repos?type=owner&per_page=${REPOSITORIES_PER_PAGE}&page=${page}`,
    );
    repositories.push(...batch);
    if (batch.length < REPOSITORIES_PER_PAGE) return repositories;
  }
}

/**
 * The owner's public mods that nobody starred into a list. A repo that cannot be read fails the sync, because
 * skipping it would take the mod off the site.
 */
async function unlistedMods(entries) {
  const mods = [];
  for (const repository of unlistedRepositories(await ownedRepositories(), entries, excludedRepositories)) {
    // An empty repo has no tree to read.
    if (!repository.size) continue;
    const { paths, truncated } = await repositoryTree(repository);
    if (truncated) throw new Error(`Cannot tell whether ${repository.full_name} is a mod: its file tree is truncated`);
    const buildFiles = await repositoryFiles(repository, versionMetadataPaths(paths));
    if (detectReleaseLoaders(paths, buildFiles).length) mods.push({ ...modList, fullName: repository.full_name });
  }
  return mods;
}

/** The side a mod runs on, from its release metadata files, or undefined (with a warning) when one cannot be read. */
async function repositorySide(repository, paths) {
  try {
    return detectModSide(await repositoryFiles(repository, sideMetadataPaths(paths)));
  } catch (error) {
    console.warn(`No side detected for ${repository.full_name}: ${error.message}`);
    return undefined;
  }
}

/** The build files of a mod's release builds, or none (with a warning) when one cannot be read. */
async function repositoryBuildFiles(repository, paths) {
  try {
    return await repositoryFiles(repository, versionMetadataPaths(paths));
  } catch (error) {
    console.warn(`No build files loaded for ${repository.full_name}: ${error.message}`);
    return [];
  }
}

async function repositoryIcon(repository, paths) {
  const iconPath = selectIconPath(paths);
  if (!iconPath) return undefined;

  try {
    const iconUrl = rawUrl(repository, iconPath);
    // Fetch without the token: the site serves this URL to anonymous visitors and Astro fetches it anonymously.
    const response = await fetch(iconUrl, { headers: { 'User-Agent': headers['User-Agent'] } });
    if (!response.ok) {
      throw new Error(`${response.status} ${response.statusText} for ${iconUrl}`);
    }
    // raw.githubusercontent.com serves some PNGs as application/octet-stream, so trust the PNG signature too.
    const width = pngWidth(new Uint8Array(await response.arrayBuffer()));
    if (width === undefined && !response.headers.get('content-type')?.startsWith('image/')) {
      throw new Error(`invalid image response for ${iconUrl}`);
    }
    return { url: iconUrl, pixelated: width !== undefined && width <= pixelArtMaxWidth };
  } catch (error) {
    console.warn(`No icon loaded for ${repository.full_name}: ${error.message}`);
    return undefined;
  }
}

async function buildProjects() {
  const listPages = [];

  for (const list of starLists) {
    const pages = [];
    let pagePath = `/stars/${githubOwner}/lists/${list.slug}`;
    while (pagePath) {
      const html = await request(new URL(pagePath, 'https://github.com'), 'text');
      pages.push(html);
      pagePath = nextPagePath(html);
    }
    listPages.push({ ...list, html: pages.join('\n') });
  }

  const starred = collectRepositoryEntries(listPages, excludedRepositories);
  const projects = [...starred, ...(await unlistedMods(starred))];

  const featured = Object.fromEntries(featuredOrder.map((name, index) => [name, index + FIRST_FEATURED_RANK]));
  const generated = [];

  for (const entry of projects) {
    let repository;
    try {
      repository = await request(`https://api.github.com/repos/${entry.fullName}`);
    } catch (error) {
      console.warn(`Skipping ${entry.fullName}: ${error.message}`);
      continue;
    }

    if (!isCataloguedRepository(repository)) {
      console.warn(`Skipping ${entry.fullName}: ${repository.disabled ? 'disabled' : 'not public'}`);
      continue;
    }

    let languages = {};
    try {
      languages = await request(repository.languages_url);
    } catch (error) {
      console.warn(`Using primary language for ${entry.fullName}: ${error.message}`);
    }

    if (!repository.description) {
      console.warn(`Using an empty description for ${entry.fullName}: no GitHub repository description`);
    }
    // Only Minecraft mods have icons, mod loaders, sides, versions and releases to read.
    const paths = entry.slug === modList.slug ? await repositoryPaths(repository) : [];
    const icon = await repositoryIcon(repository, paths);
    const side = await repositorySide(repository, paths);
    const buildFiles = await repositoryBuildFiles(repository, paths);

    generated.push(
      projectFromRepository({
        repository,
        formerNames: formerNamesOf(repository, previousProjects),
        entry,
        languages,
        icon,
        loaders: detectReleaseLoaders(paths, buildFiles),
        side,
        versions: detectMinecraftVersions(buildFiles),
        release: entry.slug === modList.slug ? await repositoryRelease(repository) : undefined,
        categoryOverrides,
        featured,
      }),
    );
  }

  sortProjects(generated);

  return generated;
}

const projects = await buildProjects();
const prettierOptions = (await prettier.resolveConfig(outputPath)) ?? {};
const source = await prettier.format(
  `import type { Project } from './projects';\n\nexport const generatedProjects: Project[] = ${JSON.stringify(projects, null, JSON_INDENT)};\n`,
  { ...prettierOptions, filepath: outputPath, parser: 'typescript' },
);
await writeFile(outputPath, source);
console.log(`Generated ${projects.length} projects at ${outputPath}`);
