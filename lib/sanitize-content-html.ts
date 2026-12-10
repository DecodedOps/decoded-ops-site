import sanitizeHtml from 'sanitize-html';

// Allow-list for hub content HTML (blog, compare). Keep identical to the hub's copy.
const EXTRA_TAGS = [
  'img', 'figure', 'figcaption', 'picture', 'source', 'video', 'iframe',
  'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'colgroup', 'col',
  'center', 'font', 'span', 'div', 'section', 'article', 'header', 'footer',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr', 'br', 'sup', 'sub', 'small', 'u', 's', 'mark',
];

const GLOBAL_ATTRS = [
  'class', 'id', 'style', 'align', 'valign', 'width', 'height', 'border',
  'cellpadding', 'cellspacing', 'bgcolor', 'color', 'role', 'title', 'lang', 'dir',
  'colspan', 'rowspan', 'data-*', 'aria-*',
];

const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: Array.from(new Set([...sanitizeHtml.defaults.allowedTags, ...EXTRA_TAGS])),
  allowedAttributes: {
    '*': GLOBAL_ATTRS,
    a: ['href', 'name', 'target', 'rel'],
    ol: ['start', 'type', 'reversed'],
    li: ['value'],
    img: ['src', 'srcset', 'sizes', 'alt', 'loading'],
    source: ['src', 'srcset', 'type', 'media'],
    video: ['src', 'poster', 'controls', 'width', 'height'],
    iframe: ['src', 'width', 'height', 'allow', 'allowfullscreen', 'frameborder', 'title'],
  },
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  allowedSchemesByTag: { img: ['http', 'https', 'data'] },
  allowProtocolRelative: false,
  allowedIframeHostnames: [
    'youtube.com',
    'www.youtube.com',
    'www.youtube-nocookie.com',
    'player.vimeo.com',
    'www.loom.com',
  ],
  nonTextTags: ['script', 'style', 'textarea', 'option', 'noscript', 'object', 'embed'],
  // an iframe whose src was rejected (host not allow-listed) is left empty: drop it
  exclusiveFilter: (frame) => frame.tag === 'iframe' && !frame.attribs.src,
};

export function sanitizeContentHtml(html: string | null | undefined): string {
  if (!html) return '';
  return sanitizeHtml(String(html), OPTIONS);
}
