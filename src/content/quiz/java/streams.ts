import type { QuizItem } from "../../quiz";

const quiz: QuizItem[] = [
  { topic: "стримы", q: "Чего не хватает, чтобы собрать результат в список?", code: `List<String> titles = tasks.stream()
    .filter(t -> !t.done())
    .map(Task::title)
    .___();`, a: ["toList", "collect", "list", "asList"], why: "`Stream.toList()` — с Java 16, неизменяемый. Раньше — `.collect(Collectors.toList())`." },
  { topic: "стримы", q: "Чего не хватает, чтобы сгруппировать задачи по приоритету?", code: `Map<Priority, List<Task>> byPrio = tasks.stream()
    .collect(Collectors.___(Task::priority));`, a: ["groupingBy", "partitioningBy", "toMap", "mapping"], why: "`partitioningBy` делит на две группы по boolean. `groupingBy(..., counting())` — посчитать." },
  { topic: "стримы", q: "Что будет при `Collectors.toMap(User::email, u -> u)`, если два пользователя с одним email?", a: ["IllegalStateException: Duplicate key", "Останется последний", "Останется первый", "Значения сложатся в список"], why: "Третий аргумент разрешает конфликт: `(a, b) -> a`." },
  { topic: "стримы", q: "Что выведет программа?", code: `Stream.of("a", "bb", "ccc")
    .peek(s -> System.out.print(s + " "))
    .filter(s -> s.length() > 1)
    .findFirst();`, a: ["a bb", "a bb ccc", "bb", "Ничего"], why: "Стримы ленивы и поэлементны: на \"bb\" нашли первое подходящее — дальше не идут." },
  { topic: "стримы", q: "Чего не хватает, чтобы развернуть список списков?", code: `List<Item> all = orders.stream()
    .___(o -> o.items().stream())
    .toList();`, a: ["flatMap", "map", "mapMulti", "concat"], why: "`map` дал бы Stream<Stream<Item>>, `flatMap` склеивает внутренние потоки." },
  { topic: "стримы", q: "Чего не хватает, чтобы сложить суммы заказов?", code: `long total = orders.stream()
    .___(Order::amount)
    .sum();`, a: ["mapToLong", "map", "reduce", "collect"], why: "Примитивные стримы (`IntStream`, `LongStream`) без упаковки и с `sum`, `average`." },
  { topic: "стримы", q: "Что будет при повторном использовании стрима?", code: `var s = list.stream();
s.count();
s.count();`, a: ["IllegalStateException: stream has already been operated upon", "Дважды то же число", "0 во второй раз", "Ошибка компиляции"], why: "Стрим одноразовый — создавай заново." },
  { topic: "стримы", q: "Когда `parallelStream()` скорее навредит?", a: ["На маленьких коллекциях, при вводе-выводе и с общим изменяемым состоянием", "На больших массивах чистых вычислений", "Никогда", "Всегда ускоряет"], why: "Работает в общем ForkJoinPool. Измеряй, прежде чем включать." },
  { topic: "стримы", q: "Что выведет программа?", code: `var r = IntStream.rangeClosed(1, 4)
    .reduce(0, (acc, x) -> acc + x * x);
System.out.println(r);`, a: ["30", "10", "16", "100"], why: "1 + 4 + 9 + 16 = 30." },
  { topic: "лямбды", q: "Почему не компилируется?", code: `int total = 0;
list.forEach(x -> total += x);`, a: ["Лямбда может захватывать только effectively final переменные", "forEach не принимает лямбды", "total должен быть static", "Нужен return"], why: "Используй `stream().mapToInt(...).sum()` — без изменяемого состояния." },
  { topic: "лямбды", q: "Какой функциональный интерфейс подходит для `x -> x.length() > 3`?", a: ["Predicate<String>", "Function<String, Integer>", "Supplier<String>", "Consumer<String>"], why: "Predicate — T → boolean, Function — T → R, Supplier — () → T, Consumer — T → void." },
  { topic: "лямбды", q: "Чего не хватает в ссылке на метод?", code: `names.forEach(System.out___println);`, a: ["::", ".", "->", "#"], why: "Ссылка на метод — `Класс::метод` или `объект::метод`." },
  { topic: "даты", q: "Какой тип взять для момента времени платежа?", a: ["`Instant` (или `OffsetDateTime` с зоной)", "`java.util.Date`", "`LocalDateTime`", "`long` миллисекунд всегда"], why: "`LocalDateTime` без зоны — «12:00 где-то». `Date` устарел и изменяем." },
  { topic: "даты", q: "Как сделать код с текущим временем тестируемым?", code: `class Billing {
    private final ___ clock;
    boolean overdue(Invoice i) { return Instant.now(clock).isAfter(i.due()); }
}`, a: ["Clock", "Instant", "Timer", "Calendar"], why: "В тесте передают `Clock.fixed(...)` — время не прыгает." },
  { topic: "BigDecimal", q: "Что выведет программа?", code: `var a = new BigDecimal("1.0");
var b = new BigDecimal("1.00");
System.out.println(a.equals(b) + " " + (a.compareTo(b) == 0));`, a: ["false true", "true true", "false false", "true false"], why: "`equals` учитывает масштаб (1.0 ≠ 1.00), `compareTo` — только значение." },
  { topic: "BigDecimal", q: "Почему `new BigDecimal(0.1)` — плохая идея?", a: ["Конструктор возьмёт уже неточный double: 0.1000000000000000055…", "Он бросает исключение", "Он округляет до 0", "Ничего плохого"], why: "Используй `new BigDecimal(\"0.1\")` или `BigDecimal.valueOf(0.1)`." },
  { topic: "BigDecimal", q: "Чего не хватает при делении денег?", code: `amount.divide(BigDecimal.valueOf(3), 2, RoundingMode.___)`, a: ["HALF_EVEN", "UP_DOWN", "NEAREST", "ROUND"], why: "Без режима округления `divide` на бесконечной дроби бросит ArithmeticException. HALF_EVEN — банковское округление." },
];

export default quiz;
