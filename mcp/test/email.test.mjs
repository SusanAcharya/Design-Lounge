// The email library: every template fills every palette legibly, ids stay inside the blocks schema, and the credit
// line follows the switch.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Library } from '../src/library.mjs';
import { emailKit } from '../src/email-tools.mjs';
import { fill, withIds, docToMjml, contrast, CATEGORIES, MOODS, CREDIT_LINE } from '../src/email.mjs';
import { LAYOUTS } from '../src/email-layouts.mjs';
import { connect } from './client.mjs';

const kit = emailKit(new Library());

test('the kit has templates in every category and mood, on known layouts', () => {
  assert.ok(kit.templates.length >= 100);
  for (const c of CATEGORIES) assert.ok(kit.templates.some((t) => t.category === c), `no ${c}`);
  for (const m of MOODS) assert.ok(kit.templates.some((t) => t.mood === m), `no ${m}`);
  for (const t of kit.templates) assert.ok(LAYOUTS[t.layout], `${t.id}: layout ${t.layout}`);
});

test('every template in every palette: readable sections, ids under 40 characters', () => {
  for (const t of kit.templates) {
    for (const p of kit.palettes) {
      const doc = withIds(fill(t.pattern, p), t.id);
      for (const b of doc.blocks) {
        assert.ok(b.id.length <= 40, `${t.id}: id ${b.id}`);
        if (b.type === 'section' && p.moods.includes(t.mood)) assert.ok(contrast(b.textColor, b.background) >= 4.5, `${t.id} in ${p.id}`);
      }
    }
  }
});

test('the layout builds the stored pattern from the stored copy', () => {
  for (const t of kit.templates) assert.deepEqual(JSON.parse(JSON.stringify(LAYOUTS[t.layout].build(t.copy))), t.pattern.blocks, t.id);
});

test('credit line: on by default in MJML, off with credit:false', () => {
  const t = kit.templates[0];
  const doc = fill(t.pattern, kit.paletteById.get(t.themeId));
  assert.match(docToMjml(doc, { credit: true }), /Design Lounge/);
  assert.doesNotMatch(docToMjml(doc, { credit: false }), /Design Lounge/);
  assert.ok(CREDIT_LINE.includes('designlounge.live'));
});

test('get_email and compose_email over MCP', async () => {
  const client = await connect();
  try {
    const t = kit.templates[0];
    const r = await client.callTool({ name: 'get_email', arguments: { id: t.id, palette: 'atelier-noir', format: 'blocks', credit: false } });
    assert.ok(!r.isError);
    assert.doesNotMatch(r.content[0].text, /Designed using/);
    const c = await client.callTool({ name: 'compose_email', arguments: { layout: 'poster', palette: 'sign-shop', copy: { title: 'Open late Friday' }, format: 'blocks' } });
    assert.ok(!c.isError);
    assert.match(c.content[0].text, /Open late Friday/);
    assert.match(c.content[0].text, /Designed using/);
  } finally { await client.close(); }
});
