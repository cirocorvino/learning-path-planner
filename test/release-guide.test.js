import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

import { releaseGuide } from '../js/release-guide.js';

test('la guida segue tutte le sezioni reali, incluso il dettaglio settimanale', async () => {
    const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
    const nav = html.match(/<nav id="sectionNav"[^>]*>([\s\S]*?)<\/nav>/)[1];
    const destinations = Array.from(nav.matchAll(/<a href="#([^"]+)">/g), match => match[1]);
    assert.equal(destinations.length, 15);
    assert.equal(destinations.at(-1), 'weekDetail');
    assert.deepEqual(Object.keys(releaseGuide), destinations);
});

test('ogni voce espone una domanda, una spiegazione, una prova e un tooltip breve distinto', () => {
    for (const [id, section] of Object.entries(releaseGuide)) {
        assert.ok(section.title && section.question.endsWith('?'), id);
        assert.ok(section.explanation.length >= 2 && section.explanation.every(text => text.length > 50), id);
        assert.ok(section.example.title && section.example.steps.length >= 2, id);
        assert.ok(section.example.steps.every(text => text.length > 30), id);
        assert.ok(section.tooltip.length > 0 && section.tooltip.length <= 110, id);
        assert.notEqual(section.tooltip, section.explanation[0], id);
    }
});
