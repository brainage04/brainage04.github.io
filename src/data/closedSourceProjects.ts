import asyncProfileLookupsIcon from '../assets/projects/asyncprofilelookups.png';
import skyportMinigamesIcon from '../assets/projects/skyportminigames.png';
import debugHudBackportIcon from '../assets/projects/debughudbackport.png';
import fortniteInMinecraftIcon from '../assets/projects/fortniteinminecraft.png';
import genshinInMinecraftIcon from '../assets/projects/genshininminecraft.png';
import proceduralDungeonIcon from '../assets/projects/proceduraldungeon.png';
import sparringBotsIcon from '../assets/projects/sparringbots.png';
import type { Project } from './projects';

/**
 * Projects whose repositories are private, shown on /projects/, the home page and the commissions page. The sync
 * workflow cannot read private repositories, so these are written by hand and merged into the generated catalogue:
 * - `description` is the repository's GitHub description, word for word; change both together.
 * - `loaders` and `versions` come from the files in the repository, by the rules the generator applies to public
 *   repositories (detectModLoaders and detectMinecraftVersions in scripts/project-helpers.mjs): the mod metadata files
 *   (fabric.mod.json, META-INF/neoforge.mods.toml, META-INF/mods.toml or mcmod.info) and the build files
 *   (gradle.properties `minecraft_version`). Their sides are reviewed in src/data/projectSides.ts.
 * - `release` is null for a repo without a GitHub release.
 * - The icon is bundled from src/assets/projects, since a private repository's raw URL 404s for visitors.
 * No `url`: the cards show no repository link.
 */
export const closedSourceProjects: Project[] = [
  {
    name: 'SkyportMinigames',
    description: 'Highly configurable minigames and duels such as UHC, Capture the Wool, Bed Wars, SkyWars and more!',
    icon: skyportMinigamesIcon,
    iconPixelated: true,
    languages: [],
    category: 'large-minecraft-mods',
    loaders: ['Fabric'],
    versions: ['26.3'],
    release: null,
  },
  {
    name: 'ProceduralDungeon',
    description:
      'Highly optimised procedural dungeon generator with 20 themes and 5 difficulty/loot tiers across all 3 vanilla dimensions, with custom rooms, locked chests and boss fights.',
    icon: proceduralDungeonIcon,
    languages: [],
    category: 'large-minecraft-mods',
    loaders: ['Fabric', 'NeoForge'],
    versions: ['26.3'],
    release: null,
    // Its place in featuredOrder (scripts/project-config.mjs), which the generator applied while the repository was public.
    featured: 2,
  },
  {
    name: 'SparringBots',
    description:
      "Highly intelligent PvP bots that play like competent players, using heuristics plus imitation learning from real players' matches.",
    icon: sparringBotsIcon,
    languages: [],
    category: 'large-minecraft-mods',
    loaders: ['Fabric'],
    versions: ['26.3'],
    release: null,
  },
  {
    name: 'FortniteInMinecraft',
    description:
      'Adds core Fortnite mechanics such as building, editing, weapons, resources, movement and combat to Minecraft.',
    icon: fortniteInMinecraftIcon,
    languages: [],
    category: 'large-minecraft-mods',
    loaders: ['Fabric', 'NeoForge'],
    versions: ['26.2'],
    release: null,
  },
  {
    name: 'GenshinInMinecraft',
    description: "Recreation of the Genshin Impact game in Minecraft built on top of WanggMC's Blocky Teyvat map.",
    icon: genshinInMinecraftIcon,
    languages: [],
    category: 'large-minecraft-mods',
    loaders: ['Fabric', 'NeoForge'],
    versions: ['26.2'],
    release: null,
  },
  {
    name: 'DebugHudBackport',
    description: "Backports Minecraft's 26.4 F3 debug screen to 1.16.1",
    icon: debugHudBackportIcon,
    languages: [],
    category: 'medium-minecraft-mods',
    loaders: ['Fabric'],
    versions: ['1.16.1'],
    release: null,
  },
  {
    name: 'AsyncProfileLookups',
    description: 'Resolves uncached player names for /op, /deop, /ban, /pardon and /whitelist off the server thread',
    icon: asyncProfileLookupsIcon,
    languages: [],
    category: 'small-minecraft-mods',
    loaders: ['Fabric', 'NeoForge'],
    versions: ['26.3'],
    release: null,
  },
  {
    name: 'BrainageCombatCompanion',
    description: 'Shows 1.7 combat animations in Skyport matches that use them',
    languages: [],
    category: 'small-minecraft-mods',
    loaders: ['Fabric'],
    versions: ['26.3'],
    release: null,
  },
];
