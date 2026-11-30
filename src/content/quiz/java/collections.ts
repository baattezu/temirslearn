import type { QuizItem } from "../../quiz";

const quiz: QuizItem[] = [
  { topic: "HashMap", pic: "hashmap", mark: "table", q: "Что такое подсвеченный массив внутри HashMap?", a: ["Массив корзин: индекс = хеш ключа & (n − 1)", "Массив ключей по порядку вставки", "Кэш последних get", "Отсортированные ключи"], why: "Размер всегда степень двойки, поэтому вместо `%` работает быстрое `&`." },
  { topic: "HashMap", pic: "hashmap", mark: "collision", q: "Как называется ситуация, когда два ключа попали в одну корзину?", a: ["Коллизия", "Перехеширование", "Переполнение", "Дубликат ключа"], why: "Разные ключи, один индекс — они живут в одной корзине списком, а `equals` их различает." },
  { topic: "HashMap", pic: "hashmap", mark: "tree", q: "Что происходит с корзиной, где накопилось 8+ элементов (при таблице от 64)?", a: ["Список превращается в красно-чёрное дерево", "Корзина удаляется", "Бросается исключение", "Элементы переезжают в соседнюю корзину"], why: "Java 8+: защита от плохих хешей — поиск в корзине O(log n) вместо O(n)." },
  { topic: "HashMap", pic: "hashmap", mark: "resize", q: "Что запускает подсвеченное условие?", a: ["Расширение таблицы вдвое и перенос элементов", "Сборку мусора", "Удаление старых ключей", "Сортировку корзин"], why: "Load factor 0.75. Если размер известен заранее — передай ёмкость в конструктор и избегай перестроек." },
  { topic: "HashMap", q: "Что выведет программа?", code: `var m = new HashMap<String, Integer>();
m.put("a", 1);
m.put("a", 2);
System.out.println(m.size() + " " + m.get("a"));`, a: ["1 2", "2 2", "2 1", "1 1"], why: "Ключ уникален: повторный `put` заменяет значение и возвращает старое (1)." },
  { topic: "HashMap", q: "Чего не хватает, чтобы посчитать частоты слов одной строкой?", code: `for (var w : words) {
    freq.___(w, 1, Integer::sum);
}`, a: ["merge", "put", "compute", "putIfAbsent"], why: "`merge`: нет ключа — положит 1, есть — сложит со старым." },
  { topic: "HashMap", q: "Чего не хватает, чтобы сгруппировать заказы по клиенту?", code: `map.___(order.clientId(), k -> new ArrayList<>()).add(order);`, a: ["computeIfAbsent", "getOrDefault", "putIfAbsent", "merge"], why: "`computeIfAbsent` создаёт список только при первом ключе и возвращает его." },
  { topic: "HashMap", q: "Что не так с `map.getOrDefault(k, new ArrayList<>()).add(x)`?", a: ["Новый список не кладётся в map — добавление теряется", "Ошибка компиляции", "NPE", "Всё правильно"], why: "`getOrDefault` только возвращает значение по умолчанию, ничего не сохраняя." },
  { topic: "HashMap", q: "Можно ли положить null-ключ в HashMap? А в ConcurrentHashMap?", a: ["В HashMap — да, один; в ConcurrentHashMap — нет", "Нигде нельзя", "Везде можно", "Только в ConcurrentHashMap"], why: "В конкурентной карте null неотличим от «нет ключа» при гонке, поэтому запрещён." },
  { topic: "List", q: "Что выведет программа?", code: `List<Integer> xs = new ArrayList<>(List.of(10, 20, 30));
xs.remove(1);
System.out.println(xs);`, a: ["[10, 30]", "[20, 30]", "[10, 20, 30]", "Ошибка"], why: "`remove(int)` удаляет по индексу. По значению — `remove(Integer.valueOf(20))`." },
  { topic: "List", q: "Что будет?", code: `List<String> xs = List.of("a", "b");
xs.add("c");`, a: ["UnsupportedOperationException", "Список станет [a, b, c]", "Ошибка компиляции", "Ничего"], why: "`List.of` — неизменяемый. `Arrays.asList` — фиксированного размера: `set` можно, `add` нельзя." },
  { topic: "List", q: "Как безопасно удалить элементы по условию во время обхода?", code: `tasks.___(t -> t.done());`, a: ["removeIf", "forEach", "filter", "deleteIf"], why: "`removeIf` удаляет через итератор, без ConcurrentModificationException." },
  { topic: "List", q: "Какая сложность у `add(0, x)` в ArrayList на n элементах?", a: ["O(n)", "O(1)", "O(log n)", "Амортизированно O(1)"], why: "Все элементы сдвигаются вправо. Для вставок в начало — `ArrayDeque`." },
  { topic: "List", q: "Почему `ArrayList` почти всегда быстрее `LinkedList`, даже на вставках?", a: ["Элементы лежат подряд в памяти — кэш процессора работает, а LinkedList скачет по узлам", "LinkedList синхронизирован", "ArrayList написан на C", "Это не так"], why: "Плюс у LinkedList на каждый элемент — отдельный объект узла с двумя ссылками." },
  { topic: "Set/Map", q: "Какую коллекцию взять, чтобы хранить порядок вставки и искать за O(1)?", a: ["LinkedHashMap / LinkedHashSet", "TreeMap", "HashMap", "ArrayList"], why: "LinkedHashMap с `accessOrder=true` и `removeEldestEntry` — готовый LRU-кэш." },
  { topic: "Set/Map", q: "Чего не хватает, чтобы найти ближайший ключ не больше данного?", code: `TreeMap<Integer, String> rates = ...;
var e = rates.___(amount); // наибольший ключ ≤ amount`, a: ["floorEntry", "ceilingEntry", "higherEntry", "firstEntry"], why: "floor ≤, ceiling ≥, lower <, higher >. Всё за O(log n)." },
  { topic: "Queue", q: "Какую структуру использовать как стек в современной Java?", a: ["ArrayDeque (push/pop)", "Stack", "LinkedList всегда", "Vector"], why: "`Stack` наследует синхронизированный `Vector` — устаревший класс." },
  { topic: "Queue", q: "Что выведет программа?", code: `var pq = new PriorityQueue<Integer>(List.of(5, 1, 3));
System.out.println(pq.poll() + " " + pq.poll());`, a: ["1 3", "5 3", "5 1", "1 5"], why: "PriorityQueue — min-куча по умолчанию. Max — `new PriorityQueue<>(Comparator.reverseOrder())`." },
  { topic: "Comparator", q: "Чего не хватает, чтобы отсортировать по приоритету, затем по id?", code: `tasks.sort(Comparator.comparing(Task::priority).___(Task::id));`, a: ["thenComparing", "andThen", "reversed", "compose"], why: "Цепочка компараторов: `comparing(...).reversed().thenComparing(...)`." },
  { topic: "Comparator", q: "Чем опасен компаратор `(a, b) -> a.amount - b.amount` для int?", a: ["Переполнением при больших разностях — порядок станет неверным", "Ничем", "Он медленный", "Он не работает с отрицательными никогда"], why: "Используй `Integer.compare(a, b)` или `Comparator.comparingInt`." },
  { topic: "итераторы", q: "Что будет?", code: `for (var t : tasks) {
    if (t.done()) tasks.remove(t);
}`, a: ["Скорее всего ConcurrentModificationException", "Все выполненные удалятся", "Ошибка компиляции", "Бесконечный цикл"], why: "Изменение коллекции в обходе — fail-fast итератор бросает исключение. Используй `removeIf`." },
  { topic: "иммутабельность", q: "Что вернёт `Collections.unmodifiableList(xs)`, если потом изменить `xs`?", a: ["Изменения будут видны — это обёртка-представление, а не копия", "Ошибку", "Старую версию списка", "Пустой список"], why: "Неизменяемая копия — `List.copyOf(xs)`." },
];

export default quiz;
