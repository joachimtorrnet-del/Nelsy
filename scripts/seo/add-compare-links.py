#!/usr/bin/env python3
"""
Adds one sentence to the articles that discuss a competitor at length, sending the reader to the page
where Nelsy is compared with that competitor ("alternative" pages).

A keyword cannot carry these links: an article never says "GlossGenius alternative" in a sentence, and
linking the bare name "GlossGenius" to our comparison would mislead the reader. So the script adds one
plain sentence at the end of the article's verdict section (or its last section before the FAQ and
resources), naming up to three competitors the article talks about most.

Run:  python3 scripts/seo/add-compare-links.py            (dry run)
      python3 scripts/seo/add-compare-links.py --write
"""
import glob, os, re, sys

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
WRITE = '--write' in sys.argv
MIN_MENTIONS = 4
MARK = 'data-compare-links'   # lets the script recognise its own sentence and never add a second one
LINK_CLASS = 'underline text-[#F52B8C]'

COMPETITORS = [
    ('GlossGenius', r'GlossGenius', '/glossgenius-alternative-nail-techs'),
    ('Booksy', r'Booksy', '/booksy-alternative-nail-techs'),
    ('Fresha', r'Fresha', '/fresha-alternative-nail-techs'),
    ('Vagaro', r'Vagaro', '/vagaro-alternative-nail-techs'),
    ('Square Appointments', r'Square(?: Appointments)?', '/square-appointments-alternative-nail-techs'),
    ('Acuity', r'Acuity(?: Scheduling)?', '/acuity-alternative-nail-techs'),
    ('StyleSeat', r'StyleSeat', '/styleseat-alternative-nail-techs'),
    ('Setmore', r'Setmore', '/setmore-alternative-nail-techs'),
    ('Calendly', r'Calendly', '/calendly-alternative-nail-techs'),
]
VERDICT = re.compile(r'verdict|which|choose|choice|bottom|conclusion|decide|pick|best-fit|who-should|should-you|final|summary|recommend', re.I)
SKIP_SECTION = re.compile(r'faq|resource|related|sources|further', re.I)


def sentence(items):
    links = [f'<Link to="{t}" className="{LINK_CLASS}">{n}</Link>' for n, t in items]
    joined = links[0] if len(links) == 1 else (' and '.join(links) if len(links) == 2 else f'{links[0]}, {links[1]} and {links[2]}')
    return ('        <p className="text-gray-700 mt-4 leading-relaxed" ' + MARK + '>\n'
            f'          Working alone and booked mostly from Instagram or TikTok? See how Nelsy compares with {joined}, with prices quoted from each vendor\'s own page.\n'
            '        </p>\n')


done = 0; total_links = 0; report = []
for path in sorted(glob.glob(os.path.join(ROOT, 'src/pages/learn/articles/*.tsx'))):
    src = open(path, encoding='utf8').read()
    slug = os.path.basename(path)[:-4]
    start = src.find('content:')
    cat = re.search(r"category: '([^']*)'", src)
    if start < 0 or MARK in src or (cat and cat.group(1) == 'nail-inspo'): continue
    body = src[start:]
    text = re.sub(r'<[^>]+>', ' ', body)
    already = set(re.findall(r'to="(/[^"#?]+)"', body)) | set(re.findall(r'href="(/[^"#?]+)"', body))
    found = []
    for name, pat, target in COMPETITORS:
        n = len(re.findall(r'(?<![\w-])' + pat + r'(?![\w-])', text))
        if n >= MIN_MENTIONS and target not in already: found.append((n, name, target))
    if not found: continue
    items = [(name, target) for _, name, target in sorted(found, reverse=True)[:3]]
    sections = list(re.finditer(r'<section id="([^"]+)"[^>]*>[\s\S]*?</section>', body))
    usable = [m for m in sections if not SKIP_SECTION.search(m.group(1))]
    if not usable: continue
    verdicts = [m for m in usable if VERDICT.search(m.group(1))]
    sec = verdicts[-1] if verdicts else usable[-1]
    end = sec.end() - len('</section>')
    # keep the indentation of the closing tag
    line_start = body.rfind('\n', 0, end) + 1
    new_body = body[:line_start] + sentence(items) + body[line_start:]
    new_src = src[:start] + new_body
    if not re.search(r"import \{[^}]*\bLink\b[^}]*\} from 'react-router-dom'", new_src):
        if "from 'react-router-dom'" in new_src:
            new_src = re.sub(r"import \{([^}]*)\} from 'react-router-dom'", lambda mm: "import {" + mm.group(1).rstrip() + ", Link } from 'react-router-dom'", new_src, count=1)
        else:
            new_src = "import { Link } from 'react-router-dom';\n" + new_src
    done += 1; total_links += len(items)
    report.append(f'  {slug}  [section: {sec.group(1)}]  -> {", ".join(n for n, _ in items)}')
    if WRITE: open(path, 'w', encoding='utf8').write(new_src)

print(('WROTE' if WRITE else 'DRY RUN'), '| articles:', done, '| links:', total_links)
print('\n'.join(report))
