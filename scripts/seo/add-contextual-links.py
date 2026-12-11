#!/usr/bin/env python3
"""
Adds links to the commercial pages inside the text of blog articles.

Why: on 2026-12-11 only 12 of 231 articles linked to a commercial page from inside a sentence, and
23 of the 29 commercial pages had no such link at all. The footer links every page to every other,
which tells a search engine nothing about which page matters for which subject.

What it does, per article:
  - looks only at plain text inside <p> paragraphs of the article body (never titles, tables,
    callouts, the FAQ data, or text that is already a link);
  - leaves the first paragraph of the article untouched;
  - links the first place where the article already uses the words of a commercial page's subject
    (the reader's own words become the link: no sentence is rewritten);
  - adds at most MAX_PER_ARTICLE links, one per target page, and never a second link to a page the
    article already links to.

Run:  python3 scripts/seo/add-contextual-links.py            (dry run, prints what it would do)
      python3 scripts/seo/add-contextual-links.py --write    (edits the files)
"""
import glob, os, re, sys, collections

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
ARTICLES = sorted(glob.glob(os.path.join(ROOT, 'src/pages/learn/articles/*.tsx')))
WRITE = '--write' in sys.argv
MAX_PER_ARTICLE = 3
MAX_PER_TARGET = 14      # past this, more links from the same kind of sentence add nothing
SKIP_CATEGORIES = {'nail-inspo'}   # read by clients looking for designs, not by pros choosing a tool
LINK_CLASS = 'underline text-[#F52B8C]'

# target page -> phrases a pro would use for that subject, most specific first.
# A phrase is matched as whole words, case-insensitive, and becomes the link text as written.
TARGETS = [
    ('/no-show-protection-for-nail-techs', [r'no-show protection', r'protect(?:ing)? (?:yourself|your (?:time|income|business)) (?:from|against) no-shows', r'reduc(?:e|es|ing) no-shows', r'prevent(?:s|ing)? no-shows', r'stop(?:s|ping)? no-shows', r'fewer no-shows', r'no-show (?:fees?|polic(?:y|ies)|rates?|clients?)', r'no-shows']),
    ('/nail-tech-deposits', [r'booking deposits?', r'tak(?:e|es|ing) (?:a |an )?(?:booking )?deposits?', r'requir(?:e|es|ing) (?:a |an )?deposits?', r'collect(?:s|ing)? (?:a |an |the )?deposits?', r'charg(?:e|es|ing) (?:a |an )?deposits?', r'non-refundable deposits?', r'deposits? at booking', r'deposit polic(?:y|ies)', r'pay(?:s|ing)? (?:a |the )?deposit', r'(?:a|your) deposit']),
    ('/appointment-reminders-for-nail-techs', [r'appointment reminders?', r'automatic reminders?', r'automated reminders?', r'reminder (?:emails?|texts?|messages?)', r'email reminders?', r'send(?:s|ing)? (?:a |out )?reminders?']),
    ('/link-in-bio-for-nail-techs', [r'link in (?:your |her |the )?(?:Instagram )?bio', r'link-in-bio(?: tools?| pages?)?', r'bio link']),
    ('/instagram-booking-for-nail-techs', [r'book(?:ing|ings)? (?:through|from|via|on) Instagram', r'Instagram booking(?: link)?', r'tak(?:e|ing) bookings (?:through|from|via|on) Instagram']),
    ('/tiktok-booking-link-for-nail-techs', [r'book(?:ing|ings)? (?:through|from|via|on) TikTok', r'TikTok bio(?: link)?', r'link in (?:your )?TikTok bio']),
    ('/best-booking-app-for-nail-techs', [r'best booking apps?', r'booking apps? for nail tech(?:s|nicians)?', r'choos(?:e|ing) a booking (?:app|system|platform|tool)', r'pick(?:ing)? a booking (?:app|system|platform|tool)', r'compar(?:e|ing) booking (?:apps|systems|platforms|tools)', r'booking apps?']),
    ('/online-booking-system-for-nail-techs', [r'online booking systems?', r'online booking (?:page|platform|tool)s?', r'tak(?:e|ing) bookings online', r'book(?:ing)? online', r'booking (?:platform|software|system|tool|page)s?']),
    ('/nail-tech-scheduling-app', [r'scheduling (?:app|software|tool)s?', r'appointment scheduling']),
    ('/client-management-for-nail-techs', [r'client (?:management|records?|list|database|history|notes)', r'client cards?']),
    ('/nail-service-menu-online', [r'service menus?', r'menu of services', r'price lists?']),
    ('/card-payments-for-nail-techs', [r'card payments?', r'tak(?:e|ing) (?:card|cards|contactless)', r'accept(?:ing)? cards?', r'card readers?', r'pay(?:ing)? by card']),
    ('/no-commission-booking-app-nail-techs', [r'(?:marketplace|booking|new client) (?:commission|fees?)', r'commission on (?:new clients|bookings|every booking)', r'(?:takes?|charges?) (?:a )?commission']),
    ('/free-booking-app-for-nail-techs', [r'free booking (?:apps?|systems?|tools?|software)']),
    ('/nail-tech-website', [r'nail tech websites?', r'your own website', r'build(?:ing)? a website']),
    ('/nail-salon-booking-software', [r'(?:nail )?salon (?:booking |scheduling |management )?software', r'salon booking (?:system|app)s?']),
    ('/glossgenius-alternative-nail-techs', [r'GlossGenius alternatives?', r'alternatives? to GlossGenius', r'switch(?:ing)? (?:away )?from GlossGenius', r'leav(?:e|ing) GlossGenius']),
    ('/booksy-alternative-nail-techs', [r'Booksy alternatives?', r'alternatives? to Booksy', r'switch(?:ing)? (?:away )?from Booksy', r'leav(?:e|ing) Booksy']),
    ('/fresha-alternative-nail-techs', [r'Fresha alternatives?', r'alternatives? to Fresha', r'switch(?:ing)? (?:away )?from Fresha', r'leav(?:e|ing) Fresha']),
    ('/vagaro-alternative-nail-techs', [r'Vagaro alternatives?', r'alternatives? to Vagaro', r'switch(?:ing)? (?:away )?from Vagaro']),
    ('/square-appointments-alternative-nail-techs', [r'Square Appointments alternatives?', r'alternatives? to Square(?: Appointments)?', r'switch(?:ing)? (?:away )?from Square']),
    ('/acuity-alternative-nail-techs', [r'Acuity alternatives?', r'alternatives? to Acuity(?: Scheduling)?']),
    ('/styleseat-alternative-nail-techs', [r'StyleSeat alternatives?', r'alternatives? to StyleSeat']),
    ('/setmore-alternative-nail-techs', [r'Setmore alternatives?', r'alternatives? to Setmore']),
    ('/calendly-alternative-nail-techs', [r'Calendly alternatives?', r'alternatives? to Calendly']),
]

P_RE = re.compile(r'(<p\b[^>]*>)([\s\S]*?)(</p>)')
TAG_RE = re.compile(r'(<[^>]+>|\{[^{}]*\})')   # JSX tags and {expressions}: never edited


def link_first(inner, patterns, target):
    """Wrap the first whole-word match found in a plain text node. Returns (new_inner, anchor) or None."""
    parts = TAG_RE.split(inner)
    depth_link = 0
    for i, part in enumerate(parts):
        if part.startswith('<'):
            if re.match(r'<(a|Link|ArticleCTAInline)\b', part): depth_link += 1
            elif re.match(r'</(a|Link|ArticleCTAInline)>', part): depth_link = max(0, depth_link - 1)
            continue
        if part.startswith('{') or depth_link:
            continue
        for pat in patterns:
            m = re.search(r'(?<![\w-])(' + pat + r')(?![\w-])', part, flags=re.I)
            if m:
                a = m.group(1)
                parts[i] = part[:m.start(1)] + f'<Link to="{target}" className="{LINK_CLASS}">{a}</Link>' + part[m.end(1):]
                return ''.join(parts), a
    return None


def plain_text(inner):
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>|\{[^{}]*\}', '', inner)).strip().lower()

# A paragraph reused word for word in several articles is a template block, not a sentence written
# for that article: a link there would be the same link 30 times. Skip those.
seen = collections.Counter()
for path in ARTICLES:
    src = open(path, encoding='utf8').read(); i = src.find('content:')
    for m in P_RE.finditer(src[i:] if i >= 0 else ''):
        seen[plain_text(m.group(2))[:160]] += 1
BOILERPLATE = {k for k, n in seen.items() if n >= 3}

# ── Pass 1: how much does each article talk about each subject? ─────────────────────────────
def eligible(body):
    """(index, match) of the paragraphs a link may go in: not the first, long enough, not a template block."""
    for idx, m in enumerate(P_RE.finditer(body)):
        plain = plain_text(m.group(2))
        if idx > 0 and len(plain) >= 90 and not plain.startswith('source:') and plain[:160] not in BOILERPLATE:
            yield idx, m

def mentions(body, patterns):
    n = 0
    for _, m in eligible(body):
        text = re.sub(r'<(a|Link)\b[\s\S]*?</(a|Link)>', ' ', m.group(2))
        text = re.sub(r'<[^>]+>|\{[^{}]*\}', ' ', text)
        for pat in patterns:
            n += len(re.findall(r'(?<![\w-])(?:' + pat + r')(?![\w-])', text, flags=re.I))
    return n

docs = {}
for path in ARTICLES:
    src = open(path, encoding='utf8').read()
    start = src.find('content:')
    cat = re.search(r"category: '([^']*)'", src)
    if start < 0 or (cat and cat.group(1) in SKIP_CATEGORIES): continue
    body = src[start:]
    already = set(re.findall(r'to="(/[^"#?]+)"', body)) | set(re.findall(r'href="(/[^"#?]+)"', body))
    docs[path] = dict(src=src, start=start, already=already, slug=os.path.basename(path)[:-4])

# For each commercial page, the articles that talk about its subject the most get the link.
score = collections.defaultdict(dict)   # target -> {path: mentions}
for target, patterns in TARGETS:
    for path, d in docs.items():
        if target in d['already'] or target.strip('/') == d['slug']: continue
        n = mentions(d['src'][d['start']:], patterns)
        if n: score[target][path] = n
plan = collections.defaultdict(list)    # path -> [(mentions, target)]
for target, by_path in score.items():
    for path, n in sorted(by_path.items(), key=lambda kv: (-kv[1], kv[0]))[:MAX_PER_TARGET]:
        plan[path].append((n, target))

# ── Pass 2: place the links ───────────────────────────────────────────────────────────────
PATTERNS = dict(TARGETS)
per_target = collections.Counter(); anchors = collections.defaultdict(collections.Counter)
changed = 0; samples = []
for path in sorted(plan):
    d = docs[path]; src = d['src']; head_, body = src[:d['start']], src[d['start']:]
    wanted = [t for _, t in sorted(plan[path], key=lambda x: -x[0])][:MAX_PER_ARTICLE]
    ok = {idx for idx, _ in eligible(body)}
    added = []; out = []; last = 0
    for idx, m in enumerate(P_RE.finditer(body)):
        out.append(body[last:m.start()]); last = m.end()
        opening, inner, closing = m.group(1), m.group(2), m.group(3)
        if idx in ok:
            for target in wanted:
                if target in [t for t, _ in added]: continue
                r = link_first(inner, PATTERNS[target], target)
                if r:
                    inner, anchor = r; added.append((target, anchor))
        out.append(opening + inner + closing)
    out.append(body[last:])
    if not added: continue
    new_src = head_ + ''.join(out)
    if "from 'react-router-dom'" not in new_src:
        new_src = "import { Link } from 'react-router-dom';\n" + new_src
    elif not re.search(r"import \{[^}]*\bLink\b[^}]*\} from 'react-router-dom'", new_src):
        new_src = re.sub(r"import \{([^}]*)\} from 'react-router-dom'", lambda mm: "import {" + mm.group(1).rstrip() + ", Link } from 'react-router-dom'", new_src, count=1)
    changed += 1
    for t, a in added:
        per_target[t] += 1; anchors[t][a.lower()] += 1
        samples.append(f'{d["slug"]}: "{a}" -> {t}')
    if WRITE: open(path, 'w', encoding='utf8').write(new_src)

print(('WROTE' if WRITE else 'DRY RUN'), '| articles changed:', changed, 'of', len(ARTICLES), '| links added:', sum(per_target.values()))
for t, _ in TARGETS:
    print(f'  {per_target[t]:3d}  {t}   anchors: {dict(anchors[t].most_common(4))}')
if '--samples' in sys.argv:
    print('\nAll links:'); print('\n'.join('  ' + x for x in samples))
