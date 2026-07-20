# Phase 6: Visual Power, Mobile and Quality

## Objective

Turn the operational product into a cinematic, accessible and responsive command system without hiding broken behavior behind motion.

## Visual system

Use Obsidian Command Core with space black, graphite, champagne gold, warm ivory, spectral teal, operational green and restrained critical red.

## Motion

1. Living Company Graph signals
2. Mission plan assembly
3. Agent activation
4. Timeline arrivals
5. Progress transitions
6. Artifact generation
7. Approval locking and unlocking
8. Deployment progression
9. Metric transitions
10. Responsive rail and drawer motion

All motion must respect `prefers-reduced-motion`.

## Mobile

1. Intelligence Canvas is primary
2. Context Rail becomes a drawer
3. Execution Rail becomes a bottom sheet
4. Artifacts open full screen
5. Bottom navigation exposes Command, Empire, Projects, Approvals and More
6. Composer respects keyboard safe areas
7. Touch targets are at least 44 pixels
8. No horizontal overflow
9. No duplicate close controls
10. Tables adapt into usable cards or lists

## Final verification

Run lint, type checking, unit tests, integration tests, API tests, RLS tests, state transition tests, approval tests, provider fallback tests, responsive browser checks, accessibility checks, keyboard checks, reduced motion checks, secret scanning and the production build.

No phase is complete while critical errors, broken routes, dead controls, exposed secrets or cross tenant access remain.
