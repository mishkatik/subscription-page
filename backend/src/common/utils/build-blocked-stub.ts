/**
 * Builds the subscription served to a blocked device from the `x-blocked-hosts` header value:
 * `|`-separated messages, optionally prefixed with `base64:` (already encoded) or
 * `rwEncodeBase64:` (plain text that the panel encodes itself). Returns null when it is empty.
 */
export function buildBlockedStub(headerValue: string): { announce: string; body: string } | null {
    const value = headerValue.trim();
    const text = value.startsWith('base64:')
        ? Buffer.from(value.slice('base64:'.length), 'base64').toString('utf-8')
        : value.replace(/^rwEncodeBase64:/, '');

    const messages = text
        .split('|')
        .map((message) => message.trim())
        .filter((message) => message.length > 0);
    if (messages.length === 0) return null;

    // shortcut: Mihomo/Clash clients cannot read links, add a YAML stub if they need the message.
    const links = messages.map(
        (message) =>
            `vless://00000000-0000-0000-0000-000000000000@0.0.0.0:1?encryption=none&type=tcp&security=none#${encodeURIComponent(message)}`,
    );

    return {
        announce: `base64:${Buffer.from(messages.join('\n'), 'utf-8').toString('base64')}`,
        body: Buffer.from(links.join('\n'), 'utf-8').toString('base64'),
    };
}
