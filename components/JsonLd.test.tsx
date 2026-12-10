import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { JsonLd } from './JsonLd';

describe('JsonLd', () => {
  it('escapes < so hub text cannot close the script tag', () => {
    const data = { '@type': 'Article', headline: '</script><script>alert(1)</script>' };
    const html = renderToStaticMarkup(<JsonLd data={data} />);
    expect(html.match(/<\/script\s*>/gi)).toHaveLength(1);
    expect(html).toContain('\\u003c/script>');
    const body = html.replace(/^<script[^>]*>/i, '').replace(/<\/script\s*>$/i, '');
    expect(JSON.parse(body)).toEqual(data);
  });
});
