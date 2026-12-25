/**
 * Checks a device against `metadata.blocked_hwids`: an array of plain HWID strings
 * and/or `{ hwid: string }` objects. Case and surrounding whitespace are ignored.
 */
export function isHwidBlocked(blockedHwids: unknown, hwid: string): boolean {
    const target = hwid.trim().toLowerCase();
    if (!target || !Array.isArray(blockedHwids)) return false;

    return blockedHwids.some((entry: unknown) => {
        const blocked =
            typeof entry === 'string' ? entry : (entry as { hwid?: unknown } | null)?.hwid;

        return typeof blocked === 'string' && blocked.trim().toLowerCase() === target;
    });
}
