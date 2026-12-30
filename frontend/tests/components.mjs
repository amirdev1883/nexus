import assert from "node:assert/strict";
import { after, test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

// Use the same JSX transform as the client without exposing a network listener.
const vite = await createServer({
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const { Ring, Form } = await vite.ssrLoadModule("/src/ui.tsx");
const { Rich } = await vite.ssrLoadModule("/src/Markdown.tsx");
const markup = (component, props) =>
  renderToStaticMarkup(createElement(component, props));

test("ring conveys absent evidence separately from zero", () => {
  const ring = (value) =>
    markup(Ring, {
      value,
      label: "Mastery",
      color: "blue",
      detail: "Evidence",
    });
  assert.match(ring(null), /aria-label="Mastery · No measurement"/);
  assert.match(ring(0), /aria-label="Mastery · 0%"/);
  assert.match(ring(75), /stroke-dasharray="75 100"/);
});

test("material remains readable without remote image loads", () => {
  const article = markup(Rich, {
    text: "## Topic\n\n![Sketch](https://example.org/picture)\n\n[Original](https://example.org/notes)",
  });
  assert.match(article, /<h2>Topic<\/h2>/);
  assert.match(article, /Sketch/);
  assert.doesNotMatch(article, /<img|picture/);
  assert.match(article, /href="https:\/\/example.org\/notes"/);
  assert.match(article, /rel="noreferrer"/);
});

test("optional subject picker keeps duplicate titles distinct", () => {
  const form = markup(Form, {
    button: "Report",
    fields: [
      [
        "subject",
        "Study subject",
        "text",
        [
          { title: "Study", id: "a" },
          { title: "Study", id: "b" },
        ],
      ],
    ],
    initial: { subject: "b" },
  });
  assert.match(form, /aria-label="Report"/);
  assert.match(form, /<option value="a">Study/);
  assert.match(form, /<option value="b" selected="">Study/);
});

test("completed ring stays legible and keyboard-neutral", () => {
  const html = markup(Ring, {
    value: 100,
    label: "Daily progress",
    color: "teal",
    detail: "3 required",
  });
  assert.match(html, /aria-label="Daily progress · 100%"/);
  assert.match(html, /stroke-dasharray="100 100"/);
  assert.match(html, /3 required/);
  assert.doesNotMatch(html, /tabindex=/i);
});
