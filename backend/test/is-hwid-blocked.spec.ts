import assert from 'node:assert/strict';
import { test } from 'node:test';

import { isHwidBlocked } from '@common/utils/is-hwid-blocked';

const blocked = [
    '  AAA-111  ',
    { hwid: 'BBB-222', blocked_by: 'admin' },
    { hwid: '' },
    {},
    123,
    null,
];

test('matches string and object entries, ignoring case and whitespace', () => {
    assert.equal(isHwidBlocked(blocked, 'aaa-111'), true);
    assert.equal(isHwidBlocked(blocked, ' bbb-222 '), true);
});

test('does not match unlisted or empty hwids', () => {
    assert.equal(isHwidBlocked(blocked, 'ccc-333'), false);
    assert.equal(isHwidBlocked(blocked, '123'), false);
    assert.equal(isHwidBlocked(blocked, ' '), false);
});

test('treats a missing or malformed list as empty', () => {
    for (const list of [undefined, null, 'aaa-111', { hwid: 'aaa-111' }]) {
        assert.equal(isHwidBlocked(list, 'aaa-111'), false);
    }
});
