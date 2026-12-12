#!/usr/bin/env python3
"""Ask an OpenAI model (e.g. Astra) to edit the game, as exact search/replace edits.

  python3 tools/astra.py models                       # list the model ids your key can use
  python3 tools/astra.py ask "make the trees denser"  # ask for edits (preview only, nothing changes)
  python3 tools/astra.py ask "..." --apply            # back up index.html, then apply the edits

The API key is read from $OPENAI_API_KEY or ~/.config/openai/key and is never printed.
Every request and reply is saved under tools/astra_runs/ so nothing is lost.
"""
import argparse, datetime, json, os, pathlib, re, shutil, sys, urllib.error, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
GAME = ROOT / 'index.html'
RUNS = ROOT / 'tools' / 'astra_runs'
API = 'https://api.openai.com/v1'
DEFAULT_MODEL = os.environ.get('ASTRA_MODEL', 'gpt-6.3-astra')

SYSTEM = """You are editing a single-file browser game: index.html (HTML + CSS + one ES-module script using Three.js 0.160).
Make the change the user asks for, keeping everything else working.

Reply with a short plan (2-6 lines), then ONLY edit blocks in exactly this format:

<<<<<<< SEARCH
exact text copied from the current file (enough lines to be unique)
=======
the replacement text
>>>>>>> REPLACE

Rules: SEARCH text must match the file character for character, including indentation, and must occur exactly once.
Keep edits small and targeted; use several blocks rather than rewriting large sections. Do not reformat unrelated code.
Do not add new libraries or files. The game must still run by opening index.html."""


def api_key():
    k = os.environ.get('OPENAI_API_KEY', '').strip()
    if not k:
        f = pathlib.Path.home() / '.config' / 'openai' / 'key'
        if f.exists():
            k = f.read_text().strip()
    if not k:
        sys.exit('No API key found. Put it in ~/.config/openai/key (see the setup command) or set OPENAI_API_KEY.')
    return k


def call(path, body=None):
    req = urllib.request.Request(API + path, data=json.dumps(body).encode() if body is not None else None,
                                 headers={'Authorization': 'Bearer ' + api_key(), 'Content-Type': 'application/json'},
                                 method='POST' if body is not None else 'GET')
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        msg = e.read().decode(errors='replace')
        try:
            msg = json.loads(msg).get('error', {}).get('message', msg)
        except Exception:
            pass
        sys.exit(f'OpenAI API error {e.code}: {msg}')
    except urllib.error.URLError as e:
        sys.exit(f'Could not reach the OpenAI API: {e.reason}')


def reply_text(resp):
    if isinstance(resp.get('output_text'), str):
        return resp['output_text']
    parts = []
    for item in resp.get('output', []) or []:          # Responses API
        for c in item.get('content', []) or []:
            if c.get('type') in ('output_text', 'text') and c.get('text'):
                parts.append(c['text'])
    if parts:
        return '\n'.join(parts)
    ch = resp.get('choices')                           # Chat Completions
    if ch:
        return ch[0].get('message', {}).get('content', '') or ''
    return ''


EDIT_RE = re.compile(r'<<<<<<< SEARCH\n(.*?)\n=======\n(.*?)\n>>>>>>> REPLACE', re.S)


def apply_edits(src, text):
    edits, out, report = EDIT_RE.findall(text), src, []
    for i, (old, new) in enumerate(edits, 1):
        n = out.count(old)
        if n == 1:
            out = out.replace(old, new)
            report.append(f'  edit {i}: applied ({len(old.splitlines())} -> {len(new.splitlines())} lines)')
        else:
            report.append(f'  edit {i}: SKIPPED - search text found {n} times')
    return out, edits, report


def cmd_models(_):
    ids = sorted(m['id'] for m in call('/models').get('data', []))
    hits = [i for i in ids if 'astra' in i.lower()]
    print('Models your key can use:', len(ids))
    print('\n'.join('  ' + i for i in ids))
    print('\nAstra models:', ', '.join(hits) if hits else 'none found')


def cmd_ask(a):
    src = GAME.read_text()
    RUNS.mkdir(parents=True, exist_ok=True)
    stamp = datetime.datetime.now().strftime('%Y%m%d-%H%M%S')
    if a.excerpt:   # send only chosen line ranges (cheaper); SEARCH text must come from these excerpts
        lines = src.split('\n'); parts = []
        for rng in a.excerpt.split(','):
            lo, hi = (int(v) for v in rng.split('-'))
            parts.append(f'--- index.html lines {lo}-{hi} ---\n' + '\n'.join(lines[lo - 1:hi]))
        user = (f'Change request:\n{a.request}\n\nRelevant EXCERPTS of index.html (the rest of the file is unchanged and not shown; '
                f'every SEARCH block must be copied from these excerpts):\n```\n' + '\n\n'.join(parts) + '\n```')
    else:
        user = f'Change request:\n{a.request}\n\nCurrent index.html:\n```html\n{src}\n```'
    body = {'model': a.model, 'instructions': SYSTEM, 'input': user}
    if a.effort:
        body['reasoning'] = {'effort': a.effort}
    if a.max_out:
        body['max_output_tokens'] = a.max_out
    print(f'Asking {a.model} ({len(src) // 1024} KB game file)...', flush=True)
    resp = call('/responses', body)
    text = reply_text(resp)
    (RUNS / f'{stamp}.json').write_text(json.dumps({'request': a.request, 'model': a.model, 'response': resp}, indent=1))
    (RUNS / f'{stamp}.txt').write_text(text)
    usage = resp.get('usage', {})
    print(f"Reply saved: tools/astra_runs/{stamp}.txt  (tokens in {usage.get('input_tokens', '?')}, out {usage.get('output_tokens', '?')})")
    out, edits, report = apply_edits(src, text)
    plan = EDIT_RE.split(text)[0].strip()
    print('\nPlan:\n' + (plan[:1500] or '(none given)'))
    print(f'\n{len(edits)} edit block(s):\n' + '\n'.join(report))
    if not edits:
        print('\nNo edit blocks found in the reply - nothing to apply.')
        return
    (RUNS / f'{stamp}.index.html').write_text(out)
    if a.apply:
        bak = ROOT / 'backup' / f'index.before-astra-{stamp}.html'
        bak.parent.mkdir(exist_ok=True)
        shutil.copy2(GAME, bak)
        GAME.write_text(out)
        print(f'\nApplied to index.html. Backup: backup/{bak.name}')
    else:
        print(f'\nPreview only. Edited copy: tools/astra_runs/{stamp}.index.html (run again with --apply to change index.html)')


def cmd_reapply(a):
    src = GAME.read_text()
    out, edits, report = apply_edits(src, pathlib.Path(a.reply).read_text())
    print(f'{len(edits)} edit block(s):\n' + '\n'.join(report))
    if a.apply and out != src:
        stamp = datetime.datetime.now().strftime('%Y%m%d-%H%M%S')
        bak = ROOT / 'backup' / f'index.before-reapply-{stamp}.html'
        shutil.copy2(GAME, bak)
        GAME.write_text(out)
        print(f'Applied to index.html. Backup: backup/{bak.name}')


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest='cmd', required=True)
    sub.add_parser('models')
    s = sub.add_parser('ask')
    s.add_argument('request')
    s.add_argument('--model', default=DEFAULT_MODEL)
    s.add_argument('--effort', choices=['low', 'medium', 'high'], help='reasoning effort, if the model supports it')
    s.add_argument('--apply', action='store_true')
    s.add_argument('--max-out', type=int, dest='max_out', help='cap on output tokens (reasoning included) to limit cost')
    s.add_argument('--excerpt', help='only send these line ranges of index.html, e.g. 534-1106,2470-2546')
    r = sub.add_parser('reapply')
    r.add_argument('reply')
    r.add_argument('--apply', action='store_true')
    a = p.parse_args()
    {'models': cmd_models, 'ask': cmd_ask, 'reapply': cmd_reapply}[a.cmd](a)


if __name__ == '__main__':
    main()
