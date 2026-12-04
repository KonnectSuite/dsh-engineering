/**
 * Staged tag declarations, so composition can see what the draft will declare.
 *
 * A rung is often written against a tag the same draft adds. The export has no
 * such tag yet, so composing against it alone answers TAG_NOT_FOUND — correct
 * for the export, wrong for the draft. The declarations ride on the project
 * snapshot instead of the parsed document: the document's symbol table is a
 * cache keyed by identity, and a copy would lose the parsed controller element.
 *
 * @module dsh-engineering-l5x/engine/staged-tags
 */
/**
 * Collect the tags a draft adds that the export does not already declare.
 *
 * @param operations - The draft's operations in order.
 * @param project - The open project, whose tags are the baseline.
 * @returns The pending declarations, first occurrence wins.
 */
export function stagedTags(operations, project) {
    const seen = new Set(project.document.tags.map(tag => `${tag.scope}:${tag.name.toUpperCase()}`));
    const tags = [];
    for (const operation of operations) {
        if (operation.operation !== 'add_tag')
            continue;
        const name = typeof operation.name === 'string' ? operation.name : '';
        const scope = typeof operation.scope === 'string' ? operation.scope : 'controller';
        const dataType = typeof operation.data_type === 'string' ? operation.data_type : '';
        if (name === '' || dataType === '')
            continue;
        const key = `${scope}:${name.toUpperCase()}`;
        if (seen.has(key))
            continue;
        seen.add(key);
        const dimensions = typeof operation.dimensions === 'string'
            ? operation.dimensions.trim().split(/\s+/u).map(Number).filter(value => Number.isFinite(value) && value > 0)
            : [];
        tags.push({ name, scope, data_type: dataType, ...(dimensions.length === 0 ? {} : { dimensions }) });
    }
    return tags;
}
/**
 * A project view carrying the staged declarations for composition.
 *
 * @param project - The open project.
 * @param tags - Staged declarations from {@link stagedTags}.
 * @returns A project whose operand checks may resolve those names.
 */
export function withStagedTags(project, tags) {
    if (tags.length === 0)
        return project;
    const declared = tags.map(tag => ({
        name: tag.name,
        dataType: tag.data_type,
        scope: tag.scope,
        description: 'Staged in this draft; nothing is written until l5x_draft_apply.',
        ...(tag.dimensions === undefined ? {} : { dimensions: tag.dimensions }),
    }));
    return { ...project, stagedTags: declared };
}
