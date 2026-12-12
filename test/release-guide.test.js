import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

import { releaseGuide, releaseGuideCases } from '../js/release-guide.js';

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

test('i casi trasversali hanno un bisogno, passi di consultazione e un esito', () => {
    assert.equal(releaseGuideCases.title, 'Casi d’uso');
    const [next] = releaseGuideCases.cases;
    assert.equal(next.title, 'Qual è la prossima attività in piano?');
    assert.equal(new Set(releaseGuideCases.cases.map(story => story.title)).size, 4);
    for (const story of releaseGuideCases.cases) {
        assert.ok(story.need && story.result, story.title);
        assert.ok(story.steps.length >= 3 && story.steps.every(step => step.length > 50), story.title);
    }
    for (const context of ['Gantt', 'Dettaglio settimanale', 'Work package', 'Gate']) {
        assert.ok(next.steps.some(step => step.includes(context)), context);
    }
});
