import { describe, it, expect } from 'vitest';
import { sanitizeContentHtml } from './sanitize-content-html';

describe('sanitizeContentHtml', () => {
  it('removes event handlers, scripts, svg onload and javascript: urls', () => {
    expect(sanitizeContentHtml('<img src=x onerror=alert(1)>')).not.toMatch(/onerror/i);
    const script = sanitizeContentHtml('<p>a</p><script>alert(1)</script>');
    expect(script).not.toMatch(/script|alert/i);
    expect(sanitizeContentHtml('<svg onload=alert(1)><circle/></svg>')).not.toMatch(/svg|onload|alert/i);
    expect(sanitizeContentHtml('<a href="javascript:alert(1)">x</a>')).not.toMatch(/javascript/i);
    expect(sanitizeContentHtml('<a href=" JaVa\tScRiPt:alert(1)">x</a>')).not.toMatch(/script:/i);
  });

  it('neutralises an unterminated tag with an event handler', () => {
    const out = sanitizeContentHtml('<p onmouseover=alert(1)//');
    expect(out).not.toMatch(/onmouseover/i);
    expect(out).not.toMatch(/<p[^>]*on/i);
  });

  it('drops object and embed with their content', () => {
    expect(sanitizeContentHtml('<object data="x">inner</object><embed src="x">ok')).toBe('ok');
  });

  it('leaves a representative blog post unchanged', () => {
    const post =
      '<h2>Heading</h2><p>Some <strong>bold</strong> and <em>italic</em> text.</p>' +
      '<ul><li>One</li><li>Two</li></ul>' +
      '<p><a href="https://example.com/x" target="_blank" rel="noopener noreferrer">link</a></p>' +
      '<figure><img src="/images/blog/a.png" alt="A" loading="lazy" /><figcaption>Cap</figcaption></figure>' +
      '<blockquote><p>Quote</p></blockquote>';
    expect(sanitizeContentHtml(post)).toBe(post);
  });

  it('keeps allow-listed iframes and drops others', () => {
    const yt = '<iframe src="https://www.youtube.com/embed/abc" width="560" height="315" allowfullscreen="allowfullscreen"></iframe>';
    expect(sanitizeContentHtml(yt)).toContain('youtube.com/embed/abc');
    expect(sanitizeContentHtml('<iframe src="https://evil.example/x"></iframe>')).not.toContain('iframe');
  });

  it('numbered lists keep their start, type and value', () => {
    const l = '<ol start="7" type="a"><li value="9">Nine</li></ol>';
    expect(sanitizeContentHtml(l)).toBe(l);
  });

  it('handles empty input', () => {
    expect(sanitizeContentHtml(null)).toBe('');
    expect(sanitizeContentHtml(undefined)).toBe('');
  });
});
