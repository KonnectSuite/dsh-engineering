/**
 * Read controller tags for a live display preview.
 *
 * The preview asks for the controller tags an HMI tag maps to (the export's
 * `Address` column), and this module reads them with the same EtherNet/IP driver
 * the L5X live row uses. It is read-only: no writes, no forcing, no session
 * state on the controller. Every failure is reported per tag rather than
 * substituted with a value, because a preview must never show invented data.
 *
 * @module dsh-engineering-ftview/live-read
 */
/** A tag name the driver accepts. */
export const TAG_NAME = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[A-Za-z_][A-Za-z0-9_]*)*$/u;
/** Read tags with `st-ethernet-ip`, the driver the L5X live row already uses. */
export const readFromController = async (ip, slot, tags, timeoutMs) => {
    const ethernetIp = (await import('st-ethernet-ip')).default;
    const plc = new ethernetIp.Controller(false);
    plc.timeout_sp = timeoutMs;
    plc.on('error', () => { });
    const values = {};
    try {
        await plc.connect(ip, slot, false);
        await plc.readControllerProps?.();
        for (const name of tags) {
            const tag = new ethernetIp.Tag(name);
            try {
                await plc.readTag(tag);
                const value = tag.value;
                values[name] = value === undefined ? { quality: 'bad', error: 'the driver returned no value' } : { quality: 'good', value };
            }
            catch (error) {
                values[name] = { quality: 'bad', error: error instanceof Error ? error.message : String(error) };
            }
        }
    }
    finally {
        await plc.disconnect?.().catch(() => undefined);
    }
    return {
        values,
        ...(plc.properties === undefined ? {} : {
            controller: { product_name: plc.properties.name, revision: plc.properties.version },
        }),
        read_at: new Date().toISOString(),
    };
};
