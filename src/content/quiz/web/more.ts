import type { QuizItem } from "../../quiz";

const quiz: QuizItem[] = [
  { topic: "event loop", pic: "event-loop", mark: "micro", q: "Куда попадает колбэк `.then()` уже выполненного промиса?", a: ["В очередь микрозадач", "В очередь макрозадач", "Сразу в стек", "В Web Worker"], why: "Микрозадачи выполняются все подряд, как только опустеет стек, — раньше любого таймера." },
  { topic: "event loop", pic: "event-loop", mark: "macro", q: "Куда попадает колбэк `setTimeout(fn, 0)`?", a: ["В очередь макрозадач", "В очередь микрозадач", "Сразу в стек", "Никуда, 0 мс — значит синхронно"], why: "Даже с 0 мс таймер ждёт конца текущей задачи и всех микрозадач." },
  { topic: "event loop", pic: "event-loop", mark: "loop", q: "Какой порядок у цикла событий браузера?", a: ["Стек пуст → все микрозадачи → одна макрозадача → (возможно) отрисовка", "Макро → микро → стек", "Все таймеры, потом промисы", "Случайный"], why: "Бесконечные микрозадачи могут заблокировать отрисовку — страница зависнет." },
  { topic: "event loop", pic: "event-loop", mark: "stack", q: "Что подсвечено?", a: ["Стек вызовов — что выполняется прямо сейчас", "Куча", "Очередь таймеров", "DOM"], why: "JS однопоточен: пока стек занят, ни клики, ни таймеры не обрабатываются." },
  { topic: "в коде", q: "В каком порядке выведется?", code: `async function f() {
  console.log(1);
  await null;
  console.log(2);
}
f();
console.log(3);`, a: ["1 3 2", "1 2 3", "3 1 2", "2 1 3"], why: "Код async-функции до первого `await` синхронный, продолжение — микрозадача." },
  { topic: "в коде", q: "Что выведет код?", code: `const a = [3, 20, 100];
a.sort();
console.log(a);`, a: ["[100, 20, 3]", "[3, 20, 100]", "[100, 3, 20]", "Ошибка"], why: "По умолчанию `sort` сравнивает строки: \"100\" < \"20\" < \"3\". Числа — `a.sort((x, y) => x - y)`." },
  { topic: "в коде", q: "Что выведет код?", code: `const user = { name: "Ann", greet() { return this.name; } };
const g = user.greet;
console.log(g());`, a: ["undefined (или ошибка в strict-режиме)", "Ann", "greet", "null"], why: "`this` определяется вызовом, а не объявлением. `user.greet.bind(user)` или стрелка в классе." },
  { topic: "в коде", q: "Что выведет код?", code: `console.log(0.1 + 0.2 === 0.3, [] + [], [] == false);`, a: ["false \"\" true", "true \"\" false", "false [] false", "false undefined true"], why: "IEEE 754, `[] + []` — пустая строка, `[] == false` — оба приводятся к 0." },
  { topic: "в коде", q: "Что выведет код?", code: `const { a = 1, b = 2 } = { a: undefined, b: null };
console.log(a, b);`, a: ["1 null", "1 2", "undefined null", "undefined 2"], why: "Значение по умолчанию срабатывает только на undefined, не на null." },
  { topic: "в коде", q: "Чего не хватает, чтобы безопасно взять город?", code: `const city = user___address___city ?? "—";`, a: ["?.", ".", "!.", "::"], why: "Optional chaining: на null/undefined цепочка вернёт undefined, `??` подставит запасное." },
  { topic: "в коде", q: "Чем `??` отличается от `||`?", code: `const port = config.port ?? 3000;  // port = 0`, a: ["`??` заменяет только null/undefined, `||` — любые ложные значения вроде 0 и \"\"", "Ничем", "`||` только для строк", "`??` бросает ошибку на null"], why: "С `||` порт 0 превратился бы в 3000." },
  { topic: "React", q: "Чего не хватает, чтобы эффект отписывался?", code: `useEffect(() => {
  const id = setInterval(tick, 1000);
  return () => ___(id);
}, []);`, a: ["clearInterval", "clearTimeout", "removeEventListener", "cancel"], why: "Функция очистки вызывается при размонтировании и перед повторным запуском эффекта." },
  { topic: "React", q: "Что не так?", code: `function List({ items }) {
  const [sorted, setSorted] = useState([]);
  useEffect(() => setSorted([...items].sort()), [items]);
  return <ul>{sorted.map(...)}</ul>;
}`, a: ["Производное состояние через эффект: лишний рендер и рассинхрон — нужно `useMemo` или вычисление в рендере", "Ничего", "useEffect нельзя с массивами", "sort нельзя в React"], why: "То, что вычисляется из props, не хранят в state." },
  { topic: "React", q: "Почему этот компонент перерисовывает `<Row>` на каждый рендер, несмотря на `memo`?", code: `<Row onClick={() => select(id)} style={{ color: "red" }} />`, a: ["Каждый рендер создаёт новые функцию и объект — ссылки разные", "memo не работает с onClick", "Из-за style вообще всегда", "Он не перерисовывает"], why: "`useCallback` и вынос константы, если перерисовка действительно дорогая." },
  { topic: "React", q: "Чего не хватает в управляемом поле ввода?", code: `<input value={name} ___={e => setName(e.target.value)} />`, a: ["onChange", "onInput", "onValue", "bind"], why: "Без обработчика поле станет read-only — React держит значение из state." },
  { topic: "TypeScript", q: "Чего не хватает, чтобы TS проверил полноту switch?", code: `type Shape = { kind: "circle"; r: number } | { kind: "square"; a: number };
function area(s: Shape) {
  switch (s.kind) {
    case "circle": return Math.PI * s.r ** 2;
    case "square": return s.a ** 2;
    default: const _x: ___ = s; return _x;
  }
}`, a: ["never", "any", "unknown", "void"], why: "Добавишь новый вид фигуры — присвоение в never не скомпилируется." },
  { topic: "TypeScript", q: "Что выведет TS-тип `keyof { id: number; title: string }`?", a: ["\"id\" | \"title\"", "string", "number | string", "[\"id\", \"title\"]"], why: "Объединение ключей как строковых литералов." },
  { topic: "CSS", q: "Чего не хватает, чтобы центрировать блок в контейнере?", code: `.box {
  display: grid;
  ___: center;
}`, a: ["place-items", "align", "center-items", "justify"], why: "`place-items` = `align-items` + `justify-items`. В flex — `justify-content` + `align-items`." },
  { topic: "CSS", q: "Какой селектор специфичнее?", a: ["`#menu a`", "`.nav .link a`", "`nav ul li a`", "`a:hover`"], why: "id весит больше любого числа классов." },
];

export default quiz;
