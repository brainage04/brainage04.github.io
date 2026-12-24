import {
  projectCategories,
  type ModLoader,
  type ModSide,
  type Project,
  type ProjectType,
  type TopLevelCategoryId,
} from '../data/projects';

export type ProjectMeta = {
  /** The Minecraft versions, oldest first. */
  versions?: readonly string[];
  type?: ProjectType;
  loaders?: readonly ModLoader[];
  side?: ModSide;
  isUnreleased?: boolean;
};

const sideLabels: Record<ModSide, string> = {
  server: 'server-side',
  client: 'client-side',
  both: 'server-and-client',
};

const LAST_ITEM = -1;

/**
 * The muted detail line on a project card, e.g. `1.21.1–26.2 | fabric, neoforge | server-side`:
 * the Minecraft version, or the oldest and newest of several, then the loaders and the side, and `unreleased` for a mod without a release. Unknown parts are left
 * out, and datapacks never list loaders.
 */
export function formatProjectMeta({ versions = [], type, loaders = [], side, isUnreleased }: ProjectMeta): string {
  const [first] = versions;
  const last = versions.at(LAST_ITEM);
  return [
    first && last && first !== last ? `${first}–${last}` : (first ?? ''),
    type === 'Datapack' ? '' : loaders.join(', '),
    side ? sideLabels[side] : '',
    isUnreleased ? 'unreleased' : '',
  ]
    .filter(Boolean)
    .join(' | ')
    .toLowerCase();
}

const topLevelTypes: Partial<Record<TopLevelCategoryId, ProjectType>> = {
  'minecraft-mods': 'Mod',
  'minecraft-datapacks': 'Datapack',
};

/** A project's detail line; its type is given (as portfolio items are) or its category's. */
export function projectMeta(project: Project & { type?: ProjectType }): string {
  return formatProjectMeta({
    versions: project.versions,
    type: project.type ?? topLevelTypes[projectCategories[project.category].topLevel],
    loaders: project.loaders,
    side: project.side,
    isUnreleased: isMod(project) && project.release === null,
  });
}

/** Whether the project is something players install, not a template or another kind of project. */
function isMod({ category }: Project): boolean {
  return category === 'minecraft-dev-tools' || projectCategories[category].size !== undefined;
}

/** The most characters of the detail line that fit beside the icon on a 320px screen. */
const PHONE_LINE_LENGTH = 26;

/** Keeps the last two facts of a detail line together where both fit on a phone's line. */
export function joinLastFacts(meta: string): string {
  const [lastFacts = ''] = /\S+(?:\u00a0\|)? \S+$/u.exec(meta) ?? [];
  if (!lastFacts || lastFacts.length > PHONE_LINE_LENGTH) return meta;
  return meta.slice(0, -lastFacts.length) + lastFacts.replace(' ', '\u00a0');
}

const siteTitles: Record<string, string> = {
  AvatarDownloader: 'Avatar Downloader',
  BakingCookingRecipes: 'Baking Cooking Recipes',
  ConversationExporter: 'Conversation Exporter',
  GifStudio: 'Gif Studio',
  RevengeVencordPluginTemplate: 'Revenge Vencord Plugin Template',
  SkyportMinigames: 'Skyport Minigames',
  SocialEmbedFixer: 'Social Embed Fixer',
  WebTuiAstroTemplate: 'WebTUI Astro Template',
};

/**
 * A project name split at its camel-case humps (`FortniteInMinecraft` → Fortnite, In, Minecraft; `BrainageHUD` →
 * Brainage, HUD) and before the dots of a domain name (`brainage04.github.io` → brainage04, .github, .io), so a card
 * title can wrap between words but never inside one, and a domain still fits a phone-width card.
 */
export function titleSegments(name: string): string[] {
  const title = siteTitles[name];
  if (typeof title === 'string') return [title.replace(/(?<= \S+) (?=\S+$)/, '\u00a0')];
  return name.split(/(?<=[a-z\d])(?=[A-Z])|(?<=[A-Z])(?=[A-Z][a-z])|(?<=.)(?=\.)/u);
}
