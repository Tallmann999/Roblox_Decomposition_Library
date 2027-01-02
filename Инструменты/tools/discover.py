"""Чтение разборов без записи в исходные папки."""
import hashlib
import json
import re
from collections import Counter
from pathlib import Path

RULES = {
    'очередь': 'очеред|параллельн|загрузк[аи] экипаж',
    'очистка': 'очист|чистк|отмы|мыть|моет|губк|полиров',
    'проверка': 'проверк|проверя|проверить|сверить|сверя|сопостав',
    'идентификация': 'личност|идентификац|паспорт',
    'торговля': 'торгов|продаж|прода[тёе]|купить|цен[ауые]',
    'инвентарь': 'инвентар|рюкзак',
    'награда': 'наград|бонус|преми|надбавк|оплата',
    'инструменты': 'инструмент|долото|молоток|губк|отвёртк',
    'освещение': 'освещ|фонар|подсвет',
    'доставка': 'достав|курьер',
    'заявки': 'заявк|заказ|поручен',
    'поиск': 'поиск|найти|ищет',
    'маршрут': 'маршрут|путев',
    'транспорт': 'машин|транспорт|автомобил|экипаж',
    'хранение': 'хранилищ|склад|хранени',
    'прогрессия': 'улучш|уровен|уровня|прокач',
    'репутация': 'репутац|доверие',
    'сборка': 'сборк|собира|собрать|соедин',
    'диалог': 'диалог|разговор|бесед',
    'кооперация': 'кооперац|вместе с|напарник',
    'отчёт': 'отч[её]т|рапорт',
    'преследование': 'погон|преслед',
    'задержание': 'задерж|арест',
    'планирование': 'планирован|распредел',
    'навигация': 'навигац|компас|указател',
    'автоматизация': 'автоматизац|автоматическ',
}
FOCUSED = {'очередь', 'очистка', 'доставка', 'идентификация', 'торговля', 'проверка',
           'задержание', 'сборка', 'преследование', 'репутация', 'кооперация',
           'автоматизация', 'хранение', 'освещение', 'инвентарь', 'отчёт'}
STAMP = re.compile(r'(?<!\d)(?:\d{1,2}:)?\d{1,2}:[0-5]\d(?!\d)')


def ident(source):
    return hashlib.sha256(source.encode()).hexdigest()[:12]


def text(path):
    if path.stat().st_size > 8_000_000:
        raise ValueError(f'Слишком большой текстовый файл {path}')
    return path.read_text(encoding='utf-8-sig')


def plain(value):
    value = re.sub(r'!?\[([^\]]*)\]\([^)]+\)', r'\1', value)
    return re.sub(r'[*\x60<>]', '', value).strip(' \t#')


def field(body, *labels):
    for line in body.splitlines():
        line = line.strip().lstrip('# ').replace('**', '')
        for name in labels:
            m = re.fullmatch(re.escape(name) + r'\s*[:.·—–-]\s*(.+)', line, re.I)
            if m:
                return plain(m[1])
    pattern = '|'.join(map(re.escape, labels))
    m = re.search(r'(?im)^#{1,6}\s+(?:' + pattern + r')[.:]?[ \t]*\n\s*([^#\n].*)', body)
    return plain(m[1]) if m else ''


def labels(value):
    items = re.split('[,;/|]', value) if '#' not in value else re.findall(r'#([\w-]+)', value)
    return list(dict.fromkeys(t for x in items if (t := re.sub('[^a-z0-9а-яё]+', '-', x.lower()).strip('-'))))


def title(body, default):
    m = re.search(r'(?m)^# +(.+)', body)
    return plain(m[1]) if m else default


def parse_card(folder, file):
    body = text(file)
    name = file.parent.name if file.stem.lower() in ('readme', 'card') else file.stem
    heading = title(body, name)
    name_clean = re.sub(r'^\d+\s*[-.·—_ ]+\s*', '', heading)
    action = field(body, 'Действие', 'Действия', 'Что делает игрок') or name_clean
    result = field(body, 'Результат', 'Отклик и результат', 'Эффект', 'Отклик') or 'См. карточку'
    tags = labels(field(body, 'Теги', 'Механики'))
    if not tags:
        desc = (heading + ' ' + action + ' ' + result).lower()
        tags = [k for k, v in RULES.items() if re.search(r'\b(?:' + v + ')', desc)][:5]
    stamp = STAMP.search(field(body, 'Таймкод', 'Время') or body)
    rel = file.relative_to(folder).as_posix()
    number = re.match(r'^(\d+)(?:\D|$)', name)
    return dict(id=number[1] if number else 'm-' + ident(rel), title=name_clean or name,
                card=rel, time=stamp[0] if stamp else 'без таймкода', action=action, result=result,
                tags=tags or ['без-разметки'], imported=True)


def card_files(folder):
    base = folder/'Механики'
    if not base.is_dir():
        return
    for p in sorted(base.iterdir(), key=lambda p:p.name):
        if p.is_file() and p.suffix.lower() == '.md' and p.stem.lower() not in ('readme', 'index'):
            yield p
        elif p.is_dir():
            for n in ('card.md', 'механика.md', 'README.md'):
                if (p/n).is_file():
                    if n == 'README.md' and not re.match(r'^\d+', p.name) and not field(
                            text(p/n), 'Действие', 'Действия', 'Что делает игрок'):
                        continue
                    yield p/n
                    break


def game_from_notes(folder):
    home = folder/'README.md'
    decomp = folder/'Декомпозиция'
    candidates = [decomp/'video/report.md', decomp/'report.md', decomp/'README.md',
                  folder/'Декомпозиция.md', folder/'report.md', *sorted(decomp.glob('*.md')), home]
    report = next((p for p in candidates if p.is_file()), None)
    if not report:
        raise ValueError(f'{folder} · добавьте README.md или отчёт Декомпозиция/report.md')
    body = text(home if home.is_file() else report)
    summary = field(body, 'Концепт', 'О чём игра', 'Описание')
    if not summary:
        summary = next((plain(s)[:320] for s in body.splitlines()
                        if re.match(r'^[а-яёa-z0-9]', s, re.I) and ':' not in s[:24]), 'См. разбор игры')
    g = dict(id='auto-' + ident('/'.join(folder.parts[-3:])), title=title(body, folder.name),
             concept=summary, loop=field(body, 'Цикл', 'Игровой цикл') or 'См. разбор',
             meta=field(body, 'Развитие', 'Прогрессия') or 'См. разбор',
             report=report.relative_to(folder).as_posix(), source=field(body, 'Источник') or 'Импорт из Markdown',
             aliases=[folder.name], mechanics=[], imported=True)
    for axis, names in [('genres', ('Жанр','Жанры')), ('settings', ('Мир','Сеттинг','Миры')),
                        ('roles', ('Роль','Роли')), ('moods', ('Ощущение','Ощущения','Настроение'))]:
        g[axis] = labels(field(body,*names)) or (labels(folder.parent.name) if axis=='genres' else []) or ['без-разметки']
    return g


def discover(root):
    for platform in ('Steam', 'Roblox'):
        base = root / platform
        if base.is_symlink() or any(p.is_symlink() for p in base.glob('*')):
            raise ValueError(f'Символьная ссылка в разделе {platform}')
    folders = (p for platform in ('Steam', 'Roblox') for p in (root/platform).glob('*/*'))
    for folder in sorted(folders, key=lambda p:p.as_posix()):
        section = folder.parent.name
        if section.startswith('.') or folder.name.startswith('.') or not folder.is_dir():
            continue
        passport = folder/'game.json'
        if not (passport.exists() or (folder/'Механики').is_dir() or (folder/'Декомпозиция').is_dir()
                or (folder/'README.md').is_file() or (folder/'Декомпозиция.md').is_file()):
            continue
        if folder.parent.is_symlink() or folder.is_symlink() or any(p.is_symlink() for p in folder.rglob('*')):
            raise ValueError(f'Символьная ссылка в разборе {folder}')
        try:
            g = json.loads(text(passport)) if passport.is_file() else game_from_notes(folder)
            known = {Path(c['card']).as_posix() for c in g['mechanics']}
            for p in card_files(folder):
                if p.relative_to(folder).as_posix() not in known:
                    g['mechanics'].append(parse_card(folder,p))
            if not g['mechanics']:
                raise ValueError('Нужны Механики/<название>.md или Механики/<название>/card.md')
        except (ValueError, KeyError, TypeError) as err:
            raise ValueError(f'{folder.relative_to(root)} · {err}') from err
        yield folder, g


def suggest(cards, tags, seen):
    """Offer up to two cross-game matches per card. Manual edges always win."""
    choices = {}
    for key, card in cards.items():
        others = set()
        for tag in card['tags']:
            group = tags['tags', tag]
            if tag != 'без-разметки' and len(group) <= max(100, len(cards)//5):
                others.update(group)
        for other in others:
            if key >= other or key.split(':')[0] == other.split(':')[0] or frozenset((key,other)) in seen:
                continue
            common = sorted(set(card['tags']).intersection(cards[other]['tags']) - {'без-разметки'})
            if len(common) < 2 and not FOCUSED.intersection(common):
                continue
            score = (len(common), sum(1/len(tags['tags',t]) for t in common))
            choices[key,other] = (score, common)
    used = Counter()
    for a,b in sorted(sorted(choices), key=lambda x:choices[x][0], reverse=True):
        if used[a] >= 2 or used[b] >= 2:
            continue
        common = choices[a,b][1]
        reason = ', '.join(common)
        used[a] += 1
        used[b] += 1
        yield dict(a=a, b=b, kind='auto', tags=common, title='Сходство по тегам · ' + reason,
                   idea='Автоподсказка по тегам «' + reason + '». Сравните действия и результат в обеих карточках.')
