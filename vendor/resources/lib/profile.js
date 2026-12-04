/**
 * The house-style profile: the evidence-backed conventions of one open project.
 *
 * A profile is produced by a product package (it owns the parser) and validated
 * here. It is deliberately small JSON: every field names its evidence and the
 * whole profile carries a confidence level, because a convention inferred from
 * six rungs is a hint, not a rule.
 *
 * @module dsh-engineering-resources/profile
 */
import { createHash } from 'node:crypto';
/**
 * Validate one profile from a product package.
 *
 * @param value - Whatever the product returned.
 * @returns Ok, or the specific problems.
 */
export function validateProfile(value) {
    const problems = [];
    if (typeof value !== 'object' || value === null)
        return { ok: false, problems: ['profile is not an object'] };
    const profile = value;
    if (profile.schema !== 1)
        problems.push('schema must be 1');
    const source = profile.source;
    if (source === undefined)
        problems.push('source is required');
    else {
        if (!['l5x', 'ftview', 'mwi', 'optix'].includes(source.kind))
            problems.push(`unknown source.kind ${JSON.stringify(source.kind)}`);
        if (typeof source.path !== 'string' || source.path === '')
            problems.push('source.path is required');
    }
    if (!['low', 'medium', 'high'].includes(profile.confidence ?? ''))
        problems.push('confidence must be low, medium or high');
    if (!Array.isArray(profile.evidence) || profile.evidence.length === 0)
        problems.push('evidence must be a non-empty array');
    if (profile.naming === undefined && profile.idioms === undefined && profile.hmi === undefined && profile.comments === undefined) {
        problems.push('a profile needs at least one of naming, idioms, hmi or comments');
    }
    return { ok: problems.length === 0, problems };
}
/**
 * A stable handle for one profile, so a tool can refer to it later.
 *
 * @param profile - A validated profile.
 * @returns Short id derived from the source and its digest.
 */
export function profileId(profile) {
    const seed = JSON.stringify([profile.source.kind, profile.source.path, profile.source.sha256 ?? '', profile.evidence.length]);
    return createHash('sha256').update(seed).digest('hex').slice(0, 12);
}
