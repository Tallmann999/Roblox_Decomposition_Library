"""Построение архива без внешних зависимостей. Python 3.10+."""
import argparse
import json
import os
import re
import sys
import unicodedata
from collections import defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from discover import discover, suggest


ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'Инструменты/Архив'
AXES = {'genres': 'Жанр', 'settings': 'Мир', 'roles': 'Роль', 'moods': 'Ощущение', 'tags': 'Механика'}
SLUG = re.compile(r'[a-z0-9а-яё]+(?:-[a-z0-9а-яё]+)*')
MARK = '<!-- archive.py generated -->'


def norm(text):
    return unicodedata.normalize('NFC', text).casefold().replace('ё', 'е')


def check(ok, error):
    if not ok:
        raise ValueError(error)


def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def dump(data):
    return json.dumps(data, ensure_ascii=False, indent=2) + '\n'


def local(base, rel):
    check(isinstance(rel, str) and rel and '\\' not in rel and ':' not in rel and
          not Path(rel).is_absolute() and '..' not in Path(rel).parts, f'Недопустимый путь {rel}')
    path = base / rel
    check(path.resolve().is_relative_to(base.resolve()) and path.is_file(), f'Нет файла {path}')
    return path.relative_to(ROOT).as_posix()


def link(label, target, page):
    path = os.path.relpath(ROOT / target, (ROOT / page).parent).replace(os.sep, '/')
    title = str(label).replace('[', '［').replace(']', '］').replace('|', '·')
    return f"[{title}]({path.replace(' ', '%20').replace('#','%23').replace('(','%28').replace(')','%29')})"


def load():
    games, cards, tags = {}, {}, defaultdict(list)
    for folder, g in discover(ROOT):
        f = folder / 'game.json'
        gid = g['id']
        check(re.fullmatch('[a-z0-9]+(?:-[a-z0-9]+)*', gid) and gid not in games, f'Дубликат или ошибка ID {gid}')
        check(f.resolve().is_relative_to(ROOT), f'Внешний путь {f}')
        for k in ['title', 'concept', 'loop', 'meta', 'source']:
            check(isinstance(g[k], str) and g[k].strip(), f'{gid} · заполните {k}')
        g.pop('interactive', None)
        g.pop('key', None)
        g['home'] = local(folder, 'README.md' if (folder/'README.md').is_file() else g['report'])
        g['report'] = local(f.parent, g['report'])
        g['page'] = f'Инструменты/Архив/Игры/{gid}.md'
        g['section'] = ' / '.join(folder.relative_to(ROOT).parts[:2])
        if (f.parent/'Декомпозиция/index.html').is_file():
            g['interactive'] = local(f.parent, 'Декомпозиция/index.html')
        games[gid] = g
        check(isinstance(g['mechanics'], list) and g['mechanics'], f'Нет механик у {gid}')
        check(isinstance(g.get('aliases', []),list), gid)
        for c in g['mechanics']:
            cid = gid + ':' + c['id']
            check(re.fullmatch('[a-z0-9-]+', c['id']) and cid not in cards, f'Дубликат или ошибка {cid}')
            for k in ['title', 'action', 'result', 'time']:
                check(isinstance(c[k], str) and c[k].strip(), f'{cid} · заполните {k}')
            c['card'] = local(f.parent, c['card'])
            c.pop('replay', None)
            replay = (ROOT / c['card']).with_name('index.html')
            if replay.is_file():
                c['replay'] = local(f.parent, replay.relative_to(f.parent).as_posix())
            c['key'] = cid
            cards[cid] = c
        for axis in AXES:
            for obj in (g['mechanics'] if axis == 'tags' else [g]):
                vals = obj[axis]
                check(isinstance(vals,list) and vals and len(set(vals)) == len(vals), f'{gid} · {axis}')
                for tag in vals:
                    check(SLUG.fullmatch(tag), f'Исправьте тег {tag}')
                    tags[axis, tag].append(obj.get('key', gid))
    check(games, 'Нет game.json на уровне раздел/игра')
    edges = read(ROOT / 'Инструменты/links.json')
    seen = set()
    for e in edges:
        pair = frozenset((e['a'], e['b']))
        check(len(pair) == 2 and pair <= cards.keys() and pair not in seen and
              e['title'].strip() and e['idea'].strip(), f'Проверьте связь {e}')
        seen.add(pair)
    edges.extend(suggest(cards, tags, seen))
    return games, cards, tags, edges


def outputs(games, cards, tags, edges):
    files = {}
    home, joins = 'Инструменты/Архив/README.md', 'Инструменты/Архив/Связи.md'

    def note(path, lines):
        files[path] = MARK + '\n' + '\n'.join(lines).strip() + '\n'

    def tagfile(axis, tag):
        return f'Инструменты/Архив/Теги/{axis}-{tag}.md'

    def badge(axis, tag, page):
        return link(tag, tagfile(axis, tag), page)

    def ref(key, page):
        g = games[key.split(':')[0]]
        if ':' not in key:
            return link(g['title'], g['page'], page)
        c = cards[key]
        return link(f"{g['title']} · {c['id']} {c['title']} · {c['time']}", c['card'], page)

    def bridge(e, page):
        return f"### {e['title']}\n\n{ref(e['a'], page)} ↔ {ref(e['b'], page)}\n\n{e['idea']}\n"

    manual = [e for e in edges if e.get('kind') != 'auto']
    auto = [e for e in edges if e.get('kind') == 'auto']
    intro = ['# Карта архива', '', f"Игр — {len(games)} · Механик — {len(cards)} · Авторских связей — {len(manual)} · Автоподсказок — {len(auto)}",
             '', '[Связи между механиками](Связи.md) · [Поиск на компьютере](Поиск.html) · [Как пополнять](../GUIDE.md) · [Все игры](../../README.md) · [Данные](index.json)', '']
    for section in sorted({g['section'] for g in games.values()}):
        intro += ['## ' + section, '']
        for gid, g in games.items():
            if g['section'] == section:
                intro += [f"- {ref(gid, home)} · Механик — {len(g['mechanics'])}. {g['concept']}"]
    for axis, title in AXES.items():
        intro += ['', '## ' + title, '', ' · '.join(badge(a,t,home) + f' ({len(keys)})'
                  for (a,t), keys in sorted(tags.items()) if a == axis)]
    note(home, intro)
    note(joins, ['# Связи между механиками', '', '[Карта архива](README.md)', '',
                 'Здесь собраны идеи переноса. По ссылкам с обеих сторон можно проверить исходные эпизоды.', '']
                 + [bridge(e, joins) for e in manual]
                 + ['## Автоматические совпадения', '', 'Проверьте сходство по исходным карточкам. Подсказки пересчитываются при обновлении.', '']
                 + [bridge(e, joins) for e in auto])
    for gid, g in games.items():
        p = g['page']
        text = ['# ' + g['title'], '', '[Карта архива](../README.md) · ' +
                link('Папка игры',g['home'],p) + ' · ' + link('Разбор',g['report'],p), '',
                g['concept'], '', '**Цикл** — ' + g['loop'], '', '**Развитие** — ' + g['meta'],
                '', '**Источник** — ' + g['source'], '']
        for axis, title in AXES.items():
            if axis != 'tags':
                text += [f"**{title}** · " + ' · '.join(badge(axis,t,p) for t in g[axis]), '']
        for heading, group_edges in [('Что можно перенести', manual), ('Похожие механики по тегам', auto)]:
            matches = [bridge(e,p) for e in group_edges if any(e[k].startswith(gid+':') for k in ('a','b'))]
            if matches:
                text += ['## ' + heading, ''] + matches
        for group in dict.fromkeys(c.get('group','Действия') for c in g['mechanics']):
            text += ['## ' + group, '']
            for c in g['mechanics']:
                if c.get('group','Действия') == group:
                    text += [f"- {ref(c['key'],p)} — " + ' · '.join(badge('tags',t,p) for t in c['tags'])]
        note(p, text)
    for (axis, tag), keys in tags.items():
        p = tagfile(axis, tag)
        lines = [f'# {AXES[axis]} · {tag}', '', f'#{axis}/{tag} · [Карта архива](../README.md)', '']
        for gid in dict.fromkeys(key.split(':')[0] for key in keys):
            lines += ['## '+ref(gid,p), '', games[gid]['concept'], '']
            for key in keys:
                if key.startswith(gid+':'):
                    c = cards[key]
                    lines += [f"- {ref(key,p)} — {c['action'].rstrip('.')} → {c['result']}"]
        note(p, lines)
    data = dict(schema=1, games=list(games.values()), links=edges)
    files['Инструменты/Архив/index.json'] = dump(data)
    html = (ROOT / 'Инструменты/tools/search.template').read_text(encoding='utf-8-sig')
    files['Инструменты/Архив/Поиск.html'] = html.replace('@@DATA@@', json.dumps(data,ensure_ascii=False).replace('<',r'\u003c'))
    return files


def build(check_only=False):
    check(not OUT.is_symlink() and not any(p.is_symlink() for p in OUT.rglob('*')), 'Ссылка внутри Архив')
    data = load()
    files = outputs(*data)
    previous = OUT / 'index.json'
    if previous.is_file():
        old = read(previous)
        for g in old['games']:
            check(g['id'] in data[0], 'Пропала игра ' + g['id'] + '. Проверьте полноту загрузки.')
            for c in g['mechanics']:
                check(c['key'] in data[1], 'Пропала механика ' + c['key'] + '. Проверьте исходники.')
        pairs = {frozenset((e['a'], e['b'])) for e in data[3] if e.get('kind') != 'auto'}
        for e in old['links']:
            if e.get('kind') != 'auto':
                check(frozenset((e['a'], e['b'])) in pairs, 'Пропала авторская связь ' + e['title'])
    dirty = []
    for rel, text in files.items():
        path = ROOT / rel
        check(path.resolve().is_relative_to(OUT.resolve()) and not OUT.is_symlink(), rel)
        if path.exists() and path.read_text(encoding='utf8') == text:
            continue
        if path.exists() and path.suffix == '.md':
            check(path.read_text(encoding='utf8').startswith(MARK), f'Занято авторской заметкой {rel}')
        dirty.append(rel)
        if not check_only:
            path.parent.mkdir(parents=True,exist_ok=True)
            path.write_text(text,encoding='utf8',newline='\n')
    for folder in ('Игры','Теги'):
        for old in (OUT / folder).glob('*.md'):
            if old.relative_to(ROOT).as_posix() not in files and old.read_text(encoding='utf8').startswith(MARK):
                dirty.append(str(old))
                if not check_only:
                    old.unlink()
    if check_only:
        check(not dirty, 'Обновите индекс командой build · ' + ', '.join(dirty[:5]))
    print('Игры %d · Механики %d · Теги %d · Связи %d · Изменения %d' %
          (*map(len, data), len(dirty)))


def find(args):
    games, cards, _, edges = load()
    result = []
    for gid,g in games.items():
        if args.game and not any(norm(args.game) in norm(x) for x in [gid,g['title'],*g.get('aliases',[])]):
            continue
        for c in g['mechanics']:
            labels = [*g['genres'],*g['settings'],*g['roles'],*g['moods'],*c['tags']]
            if not set(map(norm,args.tag)).issubset(map(norm,labels)):
                continue
            title = norm(' '.join([c['title'],c['key'],*c['tags']]))
            text = norm(' '.join([title,*labels,c.get('group',''),c['action'],c['result'],g['title'],
                                  g['concept'],g['loop'],g['meta'],*g.get('aliases',[])]))
            if all(norm(t) in text for t in args.terms):
                result.append((sum(norm(t) in title for t in args.terms),c))
    for _, c in sorted(result,key=lambda r:-r[0])[:args.limit]:
        print(f"{c['key']} · {c['title']} · {c['time']} · {c['card']}")
        if args.links:
            for e in edges:
                if c['key'] in [e['a'],e['b']]:
                    other = e['a'] if c['key']==e['b'] else e['b']
                    print('  ↔',other, cards[other]['card'], '·', e['idea'])
    print('Совпадений',len(result))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    cmd = parser.add_subparsers(dest='cmd', required=True)
    cmd.add_parser('build')
    cmd.add_parser('check')
    f = cmd.add_parser('find')
    f.add_argument('terms', nargs='*')
    f.add_argument('--tag',action='append',default=[])
    f.add_argument('--game')
    f.add_argument('--links',action='store_true')
    f.add_argument('--limit',type=int,default=20)
    a = parser.parse_args()
    try:
        if a.cmd == 'find':
            find(a)
        else:
            build(a.cmd == 'check')
    except (KeyError, ValueError, OSError, TypeError) as exc:
        sys.exit(f'Ошибка архива · {exc}')
