import type { APIRoute } from 'astro';
import { excludedRepositories } from '../../scripts/project-config.mjs';
import { projectCategories, projects } from '../data/projects';
import { catalogueIndex } from '../lib/catalogueIndex';

const mods = projects.filter(({ category }) => projectCategories[category].topLevel === 'minecraft-mods');

export const GET: APIRoute = () => Response.json(catalogueIndex(mods, excludedRepositories));
