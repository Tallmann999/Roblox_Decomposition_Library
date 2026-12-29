"""Изолированное испытание на двух временных разборах, без доступа к сети."""
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import archive as a


class ImportTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        old = a.ROOT, a.OUT
        self.addCleanup(self.restore, old)
        a.ROOT = self.root = Path(temp.name).resolve()
        a.OUT = self.root/'Архив'
        self.write('tools/search.template', '@@DATA@@')
        self.write('links.json', '[]')
        self.write('Архив/Теги/автор.md', 'Ручная заметка')
        self.write('Симуляторы/Порт/README.md', '# Порт\n\nМир: море\nЦикл: Проверять груз')
        self.write('Симуляторы/Порт/Механики/01 Проверка/card.md',
                   '# Проверка\n## Действие\nПроверить заказ\n## Результат\nГруз принят\n00:35')
        self.write('Симуляторы/Порт/Механики/Стиль/README.md', '# Обзор уровня')
        self.write('Симуляторы/Порт/Механики/01 Проверка/main.py', 'raise Exception()')
        self.write('РПГ/Город/Декомпозиция/report.md', '# Город\n\nМир: фэнтези')
        self.card = self.write('РПГ/Город/Механики/01 Сверка.md',
                               '# Сверка\n**Действие.** Сверить товар\n**Отклик и результат.** Готово\nТеги: проверка, заявки')

    @staticmethod
    def restore(old):
        a.ROOT, a.OUT = old

    def write(self, name, value):
        path = self.root/name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(value, encoding='utf8')
        return path

    def snapshot(self):
        return {p:p.read_bytes() for p in self.root.rglob('*') if p.is_file()}

    def test_import(self):
        sources = self.snapshot()
        a.build()
        data = a.read(a.OUT/'index.json')
        self.assertEqual(len(data['games']), 2)
        self.assertEqual(sum(len(g['mechanics']) for g in data['games']), 2)
        self.assertEqual(len(data['links']), 1)
        edge = data['links'][0]
        self.assertEqual(edge['tags'], ['заявки','проверка'])
        self.assertEqual(edge['kind'], 'auto')
        self.assertTrue((a.OUT/'Теги/settings-фэнтези.md').is_file())
        current = self.snapshot()
        for p, original in sources.items():
            self.assertEqual(current[p], original)
        a.build()
        a.build(True)
        self.assertEqual(current, self.snapshot())
        self.write('links.json', a.dump([dict(a=edge['b'], b=edge['a'], title='Моя связь', idea='Идея')]))
        a.build()
        self.assertEqual(a.read(a.OUT/'index.json')['links'], a.read(self.root/'links.json'))
        self.write('links.json', '[]')
        with self.assertRaisesRegex(ValueError, 'Пропала авторская'):
            a.build()

    def test_lost_card(self):
        self.write('РПГ/Город/Механики/02 Доставка.md', '# Доставка')
        a.build()
        self.card.unlink()
        before = self.snapshot()
        with self.assertRaisesRegex(ValueError, 'Пропала механика'):
            a.build()
        self.assertEqual(before, self.snapshot())

    def test_collision(self):
        self.write('РПГ/Город/Механики/01 Доставка.md', '# Доставка')
        with self.assertRaisesRegex(ValueError, 'Дубликат'):
            a.build()

    def test_incomplete(self):
        self.write('РПГ/Новая/README.md', '# Новая')
        with self.assertRaisesRegex(ValueError, 'Нужны Механики'):
            a.build()

    def test_handwritten(self):
        path = self.write('Архив/Теги/tags-заявки.md', 'Сохранить')
        with self.assertRaisesRegex(ValueError, 'Занято авторской'):
            a.build()
        self.assertEqual(path.read_text(encoding='utf8'), 'Сохранить')


if __name__ == '__main__':
    unittest.main()
