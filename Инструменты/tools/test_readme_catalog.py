from pathlib import Path
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parent))
import readme_catalog as catalog


class CatalogTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name).resolve()
        catalog.git(self.root, 'init', '-q')
        self.write('README.md', '# Игры\n\nРучное описание\n\n## Каталог механик\n\n| A | B |\n')
        self.write('Steam/README.md', '# Steam\n\nАвторская подборка')
        self.write('Инструменты/Примеры/Лишнее/README.md')

    def write(self, name, text='# Пример'):
        p = self.root/name
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(text.encode('utf8'))
        catalog.git(self.root, 'add', '--', name)

    def test_manual_game_and_repeat(self):
        self.write('Steam/Новый жанр/Игра #1 (A+B)/файл.txt')
        self.write('Roblox/Новый жанр/Игра #1 (A+B)/README.md')
        pages = catalog.generate(self.root)
        home = pages['README.md']
        self.assertIn('Ручное описание\n\n## Каталог механик\n\n| A | B |', home)
        self.assertIn('Авторская подборка', pages['Steam/README.md'])
        self.assertNotIn('Лишнее', home)
        title = 'Игра%20%231%20%28A%2BB%29'
        for platform in catalog.PLATFORMS:
            self.assertIn(platform+' · 1', home)
            self.assertEqual(home.count(']('+platform+'/Новый%20жанр/'+title+')**'), 1)
            self.assertIn('](Новый%20жанр/'+title+')', pages[platform+'/README.md'])
            self.assertIn(']('+title+')', pages[platform+'/Новый жанр/README.md'])
        self.assertNotIn('Steam/Новый%20жанр/'+title+'/README.md', home)
        for p, text in pages.items():
            self.write(p, text)
        self.assertEqual(catalog.generate(self.root), pages)

    def test_move(self):
        self.write('Steam/Пазлы/Куб/README.md')
        for p, text in catalog.generate(self.root).items():
            self.write(p, text)
        catalog.git(self.root, 'mv', 'Steam/Пазлы/Куб', 'Steam/Пазлы/Кубик')
        pages = catalog.generate(self.root)
        for name in ('README.md', 'Steam/README.md', 'Steam/Пазлы/README.md'):
            self.assertIn('[Кубик]', pages[name])
            self.assertNotIn('[Куб]', pages[name])

    def test_partial_block_is_protected(self):
        self.write('README.md', '<!-- catalog:games:start -->\nТекст')
        with self.assertRaises(ValueError):
            catalog.generate(self.root)

    def test_markdown_and_counts(self):
        self.write('Roblox/РПГ/Мир [A]/README.md')
        self.write('Roblox/РПГ/Мир [A]/Механики/01 Проверка/card.md')
        self.write('Roblox/РПГ/Мир [A]/Концепт.html')
        home = catalog.generate(self.root)['README.md']
        self.assertIn(r'Мир \[A\]', home)
        self.assertIn('Мир%20%5BA%5D/Концепт.html', home)
        if catalog.LIBRARY:
            self.assertIn('Карточек механик — 1', home)


if __name__ == '__main__':
    unittest.main()
