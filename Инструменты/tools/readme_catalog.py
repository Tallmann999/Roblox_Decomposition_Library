"""Build the three GitHub indexes from tracked paths, including sparse checkouts."""
import argparse
from collections import defaultdict
import json
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[2]
PLATFORMS = ('Steam', 'Roblox')
LIBRARY = Path(__file__).with_name('archive.py').is_file()
if LIBRARY:
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    from discover import card_files
    sys.path.pop(0)
TITLES = {'Dont Splash': "Don't Splash", 'Clean The Ballpit': 'Clean The Ballpit!'}


def git(root, *args, data=None):
    return subprocess.check_output(['git', '--literal-pathspecs', *args], cwd=root, input=data)


def tracked(root):
    paths = set()
    for entry in git(root, 'ls-files', '-s', '-z').decode('utf8').split('\0'):
        if not entry:
            continue
        meta, name = entry.split('\t', 1)
        if not meta.startswith('100'):
            if name.split('/')[0] in PLATFORMS or name == 'README.md':
                raise ValueError(f'Недопустимый тип файла в каталоге {name!r}')
            continue
        paths.add(name)
    return paths


def label(value):
    clean = ' '.join(value.splitlines()).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
    return re.sub(r'([\\|*_\[\]\x60~])', r'\\\1', clean)


def link(text, path):
    encoded = ''.join(c if c.isalnum() or c in '-._~/' else quote(c, safe='') for c in path)
    return f'[{label(text)}]({encoded})'


def describe(root, game, assets, library):
    title = TITLES.get(game.split('/')[-1], game.split('/')[-1])
    count = None
    if library:
        base = root / game
        cards = {p.relative_to(base).as_posix() for p in card_files(base)}
        if 'game.json' in assets:
            try:
                data = json.loads((base/'game.json').read_text(encoding='utf-8-sig'))
                if isinstance(data.get('title'), str) and data['title'].strip():
                    title = data['title'].strip()
                cards.update(Path(c['card']).as_posix() for c in data['mechanics'])
            except (ValueError, KeyError, TypeError, AttributeError) as error:
                print(f'Проверьте паспорт игры {game!r} ({type(error).__name__})')
        count = len(cards)
    return title, count


def section(old, key, body):
    start = f'<!-- catalog:{key}:start -->'
    end = f'<!-- catalog:{key}:end -->'
    block = start + '\n\n' + body.strip() + '\n\n' + end
    if start not in old and end not in old:
        return old + ('\n\n' if old else '') + block + '\n'
    if old.count(start) != 1 or old.count(end) != 1 or old.index(start) > old.index(end):
        raise ValueError(f'Повреждены границы блока {key}')
    return old.split(start, 1)[0] + block + old.split(end, 1)[1]


def generate(root, library=LIBRARY):
    paths = tracked(root)
    assets = defaultdict(set)
    sections = {p: defaultdict(list) for p in PLATFORMS}
    for path in sorted(paths):
        parts = path.split('/')
        if parts[0] not in PLATFORMS or len(parts) < 4 or any(s.startswith('.') for s in parts[1:4]):
            continue
        if parts[-1] == 'Thumbs.db' or parts[-1].startswith('.'):
            continue
        game = '/'.join(parts[:3])
        assets[game].add('/'.join(parts[3:]))
    info = {}
    for game, items in assets.items():
        platform, genre, name = game.split('/')
        sections[platform][genre].append(game)
        info[game] = describe(root, game, items, library)

    def table(group, depth):
        result = ['| Игра | Механик | Материалы |', '| --- | ---: | --- |'] if library else [
            '| Игра | Материалы |', '| --- | --- |']
        for game in sorted(group, key=lambda g: (info[g][0].casefold(), g)):
            title, count = info[game]
            folder = '/'.join(game.split('/')[depth:])
            items = assets[game]
            fields = ['**' + link(title, folder) + '**']
            if library:
                has_cards = any(x.startswith('Механики/') for x in items)
                fields.append(link(str(count), folder+'/Механики') if has_cards else str(count))
            extra = []
            if not library and 'Механики/README.md' in items:
                extra.append(link('Карточки', folder+'/Механики/README.md'))
            elif 'README.md' in items:
                extra.append(link('Разбор' if library else 'Открыть', folder+'/README.md'))
            elif 'report.md' in items:
                extra.append(link('Отчёт', folder+'/report.md'))
            for doc, text in [('Концепт.html', 'Концепт'), ('Декомпозиция/art.md', 'Модели')]:
                if doc in items:
                    extra.append(link(text, folder+'/'+doc))
            fields.append(' · '.join(extra) or link('Файлы', folder))
            result.append('| ' + ' | '.join(fields) + ' |')
        return '\n'.join(result)

    pages = {}
    def read(name, default):
        file = root/name
        if file.is_symlink() or any(p.is_symlink() for p in file.parents if p != root and root in p.parents):
            raise ValueError(f'Ссылка вместо страницы {name!r}')
        if name in paths and not file.is_file():
            raise ValueError(f'В рабочей копии отсутствует {name!r}')
        if file.exists() and name not in paths:
            raise ValueError(f'Сначала добавьте {name!r} в индекс Git')
        return file.read_text(encoding='utf8') if file.exists() else default

    root_lines, counters = [], []
    for platform, genres in sections.items():
        total = sum(len(g) for g in genres.values())
        counters.append('**' + link(f'{platform} · {total}', platform) + '**')
        root_lines.append('## '+platform)
        platform_lines = []
        for genre in sorted(genres, key=str.casefold):
            group = genres[genre]
            prefix = platform+'/'+genre
            root_lines.extend(['### '+link(genre, prefix), table(group, 0)])
            platform_lines.extend(['### '+link(genre, genre), table(group, 1)])
            path = prefix+'/README.md'
            default = f'# {platform} · {label(genre)}\n\n[Все игры](../../README.md) · [{platform}](../README.md)'
            pages[path] = section(read(path, default), 'games', table(group, 2))
        path = platform+'/README.md'
        pages[path] = section(read(path, f'# {platform}\n\n[Все игры](../README.md)'),
                              'games', '\n\n'.join(platform_lines) or 'Пока нет игр.')
    for path in sorted(paths):
        if (path.count('/') == 2 and path.split('/')[0] in PLATFORMS and
                path.endswith('/README.md') and path not in pages):
            old = read(path, '')
            if '<!-- catalog:games:start -->' in old:
                pages[path] = section(old, 'games', 'Пока нет игр.')
    summary = ' · '.join(counters) + ' · [Инструменты](Инструменты) · [Материалы](Материалы)'
    if library:
        cards = f'{sum(n for title,n in info.values()):,}'.replace(',', ' ')
        summary += f'\n\n**Игр — {len(info)}** · **Карточек механик — {cards}**'
    home = section(read('README.md', '# Игры'), 'summary', summary)
    pages['README.md'] = section(home, 'games', '\n\n'.join(root_lines))
    return pages


def main():
    parser = argparse.ArgumentParser()
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--check', action='store_true')
    mode.add_argument('--stage', action='store_true')
    args = parser.parse_args()
    pages = generate(ROOT)
    changed = [p for p, text in pages.items() if not (ROOT/p).is_file()
               or (ROOT/p).read_text(encoding='utf8') != text]
    print(f'Проверено README — {len(pages)}, изменений — {len(changed)}')
    if args.check and changed:
        raise SystemExit('Обновите оглавления README')
    for p in changed:
        (ROOT/p).parent.mkdir(parents=True, exist_ok=True)
        (ROOT/p).write_bytes(pages[p].encode('utf8'))
    if args.stage and changed:
        git(ROOT, 'add', '--sparse', '--pathspec-from-file=-', '--pathspec-file-nul',
            data=b''.join(p.encode('utf8') + b'\0' for p in changed))


if __name__ == '__main__':
    main()
