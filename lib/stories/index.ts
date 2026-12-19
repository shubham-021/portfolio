import type { ProjectStoryDefinition, ProjectStoryId } from './core';
import { dailyLogStory } from './dailylog';
import { devNotesStory } from './devnotes';
import { glooStory } from './gloo';
import { onceStory } from './once';
import { racoonStory } from './racoon';
import { relayStory } from './relay';

export type { ProjectStoryDefinition, ProjectStoryId } from './core';

export const PROJECT_STORIES: Record<ProjectStoryId, ProjectStoryDefinition> = {
  once: onceStory,
  relay: relayStory,
  gloo: glooStory,
  dailylog: dailyLogStory,
  devnotes: devNotesStory,
  racoon: racoonStory,
};
