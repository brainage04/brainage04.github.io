import type { APIRoute } from 'astro';
import { excludedRepositories } from '../../scripts/project-config.mjs';
import { projects } from '../data/projects';
import { catalogueIndex } from '../lib/catalogueIndex';

export const GET: APIRoute = () => Response.json(catalogueIndex(projects, excludedRepositories));
