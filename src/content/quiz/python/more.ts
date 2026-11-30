import type { QuizItem } from "../../quiz";

const quiz: QuizItem[] = [
  { topic: "в коде", q: "Чего не хватает, чтобы посчитать частоты слов?", code: `from collections import ___
freq = Counter(text.split())
print(freq.most_common(3))`, a: ["Counter", "defaultdict", "OrderedDict", "namedtuple"], why: "`Counter` — словарь-счётчик с `most_common`." },
  { topic: "в коде", q: "Чего не хватает, чтобы сгруппировать без проверки ключа?", code: `from collections import defaultdict
by_user = defaultdict(___)
for o in orders:
    by_user[o.user].append(o)`, a: ["list", "[]", "dict", "append"], why: "Передаётся фабрика (вызываемый объект), а не значение." },
  { topic: "в коде", q: "Чего не хватает в контекстном менеджере на генераторе?", code: `from contextlib import contextmanager

@contextmanager
def timer():
    t = time.perf_counter()
    ___
    print(time.perf_counter() - t)`, a: ["yield", "return", "await", "pass"], why: "До `yield` — вход в блок `with`, после — выход." },
  { topic: "в коде", q: "Чего не хватает в декораторе, чтобы сохранить имя функции?", code: `def logged(fn):
    @functools.___(fn)
    def wrapper(*args, **kwargs):
        print("call", fn.__name__)
        return fn(*args, **kwargs)
    return wrapper`, a: ["wraps", "partial", "cache", "reduce"], why: "Без `wraps` у обёртки будет имя `wrapper` и пустой docstring." },
  { topic: "в коде", q: "Что выведет программа?", code: `a = [1, 2, 3, 4, 5]
print(a[::-1][:2], a[-2:])`, a: ["[5, 4] [4, 5]", "[1, 2] [4, 5]", "[5, 4] [5, 4]", "[4, 5] [4, 5]"], why: "`[::-1]` разворачивает, `[-2:]` — два последних." },
  { topic: "в коде", q: "Что выведет программа?", code: `x = [[0] * 2] * 2
x[0][0] = 1
print(x)`, a: ["[[1, 0], [1, 0]]", "[[1, 0], [0, 0]]", "[[1, 1], [0, 0]]", "Ошибка"], why: "Внешнее `* 2` копирует ссылку на один и тот же внутренний список. Правильно: `[[0] * 2 for _ in range(2)]`." },
  { topic: "в коде", q: "Что выведет программа?", code: `print({True: "a", 1: "b", 1.0: "c"})`, a: ["{True: 'c'}", "{True: 'a', 1: 'b', 1.0: 'c'}", "{1: 'c'}", "Ошибка"], why: "True == 1 == 1.0 и хеши равны — это один ключ. Остаётся первый ключ и последнее значение." },
  { topic: "в коде", q: "Чего не хватает в dataclass с сортировкой по приоритету?", code: `@dataclass(___=True)
class Job:
    priority: int
    name: str = field(compare=False)`, a: ["order", "sort", "compare", "eq"], why: "`order=True` генерирует `<`, `>`; поля сравниваются по порядку объявления." },
  { topic: "в коде", q: "Чего не хватает, чтобы запустить блокирующую функцию из async-кода?", code: `data = await asyncio.___(read_big_file, path)`, a: ["to_thread", "run", "gather", "sleep"], why: "Функция выполнится в потоке, event loop не встанет." },
  { topic: "в коде", q: "Что выведет программа?", code: `def gen():
    yield 1
    return 2

g = gen()
print(next(g))
print(next(g))`, a: ["1, затем StopIteration", "1 и 2", "1 и None", "2"], why: "`return` в генераторе завершает его; значение попадает в `StopIteration.value`." },
  { topic: "в коде", q: "Что выведет `print(f\"{3.14159:.2f} {42:05d} {'x':>3}\")`?", a: ["3.14 00042   x", "3.14159 42 x", "3.1 42 x", "Ошибка"], why: "Мини-язык форматирования: точность, заполнение нулями, выравнивание." },
  { topic: "в коде", q: "Чего не хватает в match по структуре?", code: `match cmd.split():
    case ["add", *words]:
        add(" ".join(words))
    case ["done", ___]:
        done(int(id))`, a: ["id", "*id", "int", "_"], why: "Python 3.10+: образец связывает имя с элементом списка." },
  { topic: "типы", q: "Что означает `def f(x: list[int] | None = None) -> dict[str, int]:`?", a: ["x — список int или None, функция возвращает словарь str → int", "x обязателен", "Возвращает список", "Проверяется при вызове"], why: "Синтаксис `|` в аннотациях — с Python 3.10." },
];

export default quiz;
