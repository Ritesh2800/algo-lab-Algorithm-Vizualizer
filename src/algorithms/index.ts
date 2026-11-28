import type { AlgorithmDefinition, TopicId, TopicMeta } from '../types/algorithm';
import { GC_ALGORITHMS } from './garbageCollection';
import { LINKED_LIST_ALGORITHMS } from './linkedLists';
import { QUEUE_ALGORITHMS } from './queues';
import { RECURSION_ALGORITHMS } from './recursion';
import { SEARCHING_ALGORITHMS } from './searching';
import { SORTING_ALGORITHMS } from './sorting';
import { STACK_ALGORITHMS } from './stacks';

export const TOPICS: TopicMeta[] = [
  { id: 'searching', label: 'Searching', sourceLabel: 'PDF 2' },
  { id: 'sorting', label: 'Sorting', sourceLabel: 'PDF 2' },
  { id: 'linked-lists', label: 'Linked Lists', sourceLabel: 'PDF 1' },
  { id: 'stacks', label: 'Stacks', sourceLabel: 'PDF 3' },
  { id: 'queues', label: 'Queues', sourceLabel: 'PDF 3' },
  { id: 'recursion', label: 'Recursion', sourceLabel: 'PDF 3' },
  { id: 'garbage-collection', label: 'Garbage Collection', sourceLabel: 'PDF 1' },
];

export const ALL_ALGORITHMS: AlgorithmDefinition[] = [
  ...SEARCHING_ALGORITHMS,
  ...SORTING_ALGORITHMS,
  ...LINKED_LIST_ALGORITHMS,
  ...STACK_ALGORITHMS,
  ...QUEUE_ALGORITHMS,
  ...RECURSION_ALGORITHMS,
  ...GC_ALGORITHMS,
];

export function getAlgorithmsByTopic(topic: TopicId): AlgorithmDefinition[] {
  return ALL_ALGORITHMS.filter((algo) => algo.topic === topic);
}

export function getAlgorithmById(id: string): AlgorithmDefinition | undefined {
  return ALL_ALGORITHMS.find((algo) => algo.id === id);
}
