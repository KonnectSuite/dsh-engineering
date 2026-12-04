/**
 * Provenance for ACD exports and verified builds, scoped to one chat.
 *
 * An ACD export is only usable as a baseline for a later build when this chat
 * exported that exact L5X from that exact ACD: both hashes must still match.
 * The record is what makes that check possible without trusting a path.
 *
 * @module dsh-engineering-l5x/studio-state
 */
/** Exports and verified builds, scoped to the chat that ran them. */
export class StudioState {
    // A chat object is not stable across turns: the same conversation can present a fresh
    // wrapper object on the next tool call. Keying the provenance only by that identity made a
    // baseline exported in one turn "not exported from an ACD" in a later turn, so the stable
    // session id is the first key and object identity is the fallback.
    sessionChats = new Map();
    sessionBuilds = new Map();
    chats = new WeakMap();
    detached = new Map();
    buildChats = new WeakMap();
    detachedBuilds = new Map();
    /**
     * Controller names this chat already handed to the SDK importer.
     *
     * Keyed by the chat's export map, so it reuses that map's chat resolution. The SDK keeps its own
     * registration per controller name, and a second import of the same name aborts with
     * XMLSrv_E_IMPORT_ABORTED_NO_CHANGES; naming the earlier attempt is what makes that diagnosable.
     */
    imported = new WeakMap();
    /**
     * Record one export.
     *
     * @param exec - Calling context; its chat owns the record.
     * @param record - Export binding to remember.
     */
    record(exec, record) {
        this.chatsOf(exec).set(record.l5xPath.toLowerCase(), record);
    }
    /**
     * The export that produced one L5X, if this chat produced it.
     *
     * @param exec - Calling context.
     * @param l5xPath - Resolved L5X path.
     * @returns The export record, or undefined.
     */
    forL5x(exec, l5xPath) {
        return this.chatsOf(exec).get(l5xPath.toLowerCase());
    }
    /**
     * Remember one build that passed and may later be downloaded.
     *
     * @param exec - Calling context.
     * @param id - Verification id returned to the caller.
     * @param build - Build binding and its review.
     */
    addVerified(exec, id, build) {
        this.buildsOf(exec).set(id, build);
    }
    /**
     * The build behind one verification id, if this chat produced it.
     *
     * @param exec - Calling context.
     * @param id - Verification id.
     * @returns The verified build, or undefined.
     */
    verified(exec, id) {
        return this.buildsOf(exec).get(id);
    }
    /**
     * Remember one controller name this chat asked the importer to open.
     *
     * @param exec - Calling context.
     * @param name - Controller name the export declares.
     */
    recordImport(exec, name) {
        const map = this.chatsOf(exec);
        const names = this.imported.get(map) ?? [];
        if (names.includes(name))
            return;
        this.imported.set(map, [...names, name].slice(-20));
    }
    /**
     * Controller names this chat already imported, oldest first.
     *
     * @param exec - Calling context.
     * @returns The names recorded so far.
     */
    importedNames(exec) {
        return [...(this.imported.get(this.chatsOf(exec)) ?? [])];
    }
    /** The record map for one calling chat. */
    chatsOf(exec) {
        const sessionId = exec?.sessionId;
        if (sessionId !== undefined) {
            const existing = this.sessionChats.get(sessionId);
            if (existing !== undefined)
                return existing;
            const created = new Map();
            this.sessionChats.set(sessionId, created);
            return created;
        }
        const chat = exec?.chat;
        if (chat === undefined)
            return this.detached;
        const existing = this.chats.get(chat);
        if (existing !== undefined)
            return existing;
        const created = new Map();
        this.chats.set(chat, created);
        return created;
    }
    /** The verified-build map for one calling chat. */
    buildsOf(exec) {
        const sessionId = exec?.sessionId;
        if (sessionId !== undefined) {
            const existing = this.sessionBuilds.get(sessionId);
            if (existing !== undefined)
                return existing;
            const created = new Map();
            this.sessionBuilds.set(sessionId, created);
            return created;
        }
        const chat = exec?.chat;
        if (chat === undefined)
            return this.detachedBuilds;
        const existing = this.buildChats.get(chat);
        if (existing !== undefined)
            return existing;
        const created = new Map();
        this.buildChats.set(chat, created);
        return created;
    }
}
