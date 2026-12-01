import type { Topic } from './types';

const modules = import.meta.glob<Topic>('./*/*.json', { eager: true, import: 'default' });

export const TOPICS: Topic[] = Object.values(modules).sort((a, b) =>
  a.subject === b.subject ? a.order - b.order : a.subject.localeCompare(b.subject),
);

export const topicsOf = (subject: string) => TOPICS.filter((t) => t.subject === subject);
export const topicById = (id: string) => TOPICS.find((t) => t.id === id);
