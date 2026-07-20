/**
 * Living Company Graph — public API.
 *
 * Importing this barrel pulls in both `company-graph.css` and the motion
 * library's `motion.css` (the graph reuses `SignalPath` for connections).
 *
 * ```tsx
 * <CompanyGraph
 *   moguls={graphMoguls}
 *   center={{ label: 'Portfolio Expansion', status: 'Orchestrating', progress: 0.62 }}
 *   onSelectMogul={(slug) => router.push(`/council/${slug}`)}
 * />
 * ```
 */
import '../motion/motion.css';
import './company-graph.css';

export { CompanyGraph } from './company-graph';
export { computeGraphLayout, graphHeightForWidth } from './layout';
export type { GraphConnectionLayout, GraphLayout, GraphNodeLayout, GraphSize } from './layout';
export type { CompanyGraphProps, GraphCenter, GraphMogul, GraphMogulState } from './types';
