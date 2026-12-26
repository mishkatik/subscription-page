import assert from 'node:assert/strict';
import { test } from 'node:test';

import { buildBlockedStub } from '@common/utils/build-blocked-stub';

const text = '🚫 Устройство заблокировано| Купите подписку: @bot |';
const messages = ['🚫 Устройство заблокировано', 'Купите подписку: @bot'];

const decode = (value: string) => Buffer.from(value, 'base64').toString('utf-8');

test('builds one link per message from plain and encoded values', () => {
    const encoded = Buffer.from(text, 'utf-8').toString('base64');

    for (const value of [text, `rwEncodeBase64:${text}`, `base64:${encoded}`]) {
        const stub = buildBlockedStub(value);
        assert.ok(stub);

        const links = decode(stub.body).split('\n');
        assert.deepEqual(
            links.map((link) => decodeURIComponent(new URL(link).hash.slice(1))),
            messages,
        );
        assert.ok(links.every((link) => new URL(link).host === '0.0.0.0:1'));

        assert.ok(stub.announce.startsWith('base64:'));
        assert.equal(decode(stub.announce.slice('base64:'.length)), messages.join('\n'));
    }
});

test('returns null when there is no message', () => {
    for (const value of ['', ' | ', 'base64:', 'rwEncodeBase64: ']) {
        assert.equal(buildBlockedStub(value), null);
    }
});
