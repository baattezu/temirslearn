import type { QuizItem } from "../../quiz";

const quiz: QuizItem[] = [
  { topic: "синтаксис", q: "Чего не хватает в точке входа?", code: `public class App {
    public ___ void main(String[] args) {
        System.out.println("hi");
    }
}`, a: ["static", "final", "abstract", "native"], why: "JVM вызывает `main` без объекта, поэтому метод статический. В Java 21+ есть превью «instance main», но классика — `public static void main`." },
  { topic: "синтаксис", q: "Что выведет программа?", code: `int x = 5;
System.out.println(x++ + ++x);`, a: ["12", "11", "10", "13"], why: "`x++` даёт 5 и делает x=6, `++x` делает x=7 и даёт 7. 5 + 7 = 12." },
  { topic: "синтаксис", q: "Что выведет программа?", code: `System.out.println(1 + 2 + "3" + 4 + 5);`, a: ["3345", "12345", "15", "339"], why: "Слева направо: 1+2=3 (числа), потом \"3\"+\"3\" — строка, дальше всё приклеивается как текст." },
  { topic: "синтаксис", q: "Что выведет программа?", code: `char c = 'A';
c += 1;
System.out.println(c);`, a: ["B", "66", "A1", "Ошибка компиляции"], why: "Составное присваивание неявно приводит тип обратно к `char`. А вот `c = c + 1` не скомпилируется." },
  { topic: "синтаксис", q: "Что выведет программа?", code: `int[] a = {1, 2, 3};
int[] b = a;
b[0] = 99;
System.out.println(a[0]);`, a: ["99", "1", "0", "Ошибка"], why: "Массив — объект. `b = a` копирует ссылку, а не элементы. Копия — `a.clone()` или `Arrays.copyOf`." },
  { topic: "синтаксис", q: "Чего не хватает, чтобы switch не «проваливался»?", code: `switch (day) {
    case MONDAY:
        System.out.println("тяжело");
        ___;
    case FRIDAY:
        System.out.println("пятница!");
}`, a: ["break", "continue", "return null", "yield"], why: "Старый `switch` проваливается в следующую ветку. Новый `case MONDAY -> ...` так не делает." },
  { topic: "синтаксис", q: "Что выведет программа?", code: `String s = switch (3) {
    case 1, 2 -> "мало";
    case 3 -> "три";
    default -> "много";
};
System.out.println(s);`, a: ["три", "мало", "много", "Ошибка компиляции"], why: "Switch-выражение (Java 14+) возвращает значение, стрелки не проваливаются." },
  { topic: "синтаксис", q: "Что выведет `System.out.println(0.1 + 0.2 == 0.3);`?", a: ["false", "true", "Ошибка компиляции", "0.3"], why: "Двоичные дроби неточны. Для денег — `BigDecimal` или целые копейки." },
  { topic: "синтаксис", q: "Что выведет программа?", code: `System.out.println(10 / 0.0);
System.out.println(10 / 0);`, a: ["Infinity, затем ArithmeticException", "ArithmeticException дважды", "0 и 0", "NaN и Infinity"], why: "Деление double на ноль даёт Infinity. Целочисленное — исключение." },
  { topic: "синтаксис", q: "Что выведет `System.out.println(Integer.MAX_VALUE + 1);`?", a: ["-2147483648", "2147483648", "Исключение переполнения", "0"], why: "int переполняется молча по модулю 2³². Проверка — `Math.addExact`." },
  { topic: "строки", q: "Что выведет программа?", code: `String s = "java";
s.toUpperCase();
System.out.println(s);`, a: ["java", "JAVA", "Java", "null"], why: "Строки неизменяемы: метод возвращает новую строку, а результат выброшен. Нужно `s = s.toUpperCase();`." },
  { topic: "строки", q: "Что выведет программа?", code: `String a = "ja" + "va";
String b = "java";
System.out.println(a == b);`, a: ["true", "false", "Ошибка", "Зависит от JVM"], why: "Конкатенация литералов вычисляется при компиляции, обе ссылки ведут на одну строку из пула. С переменными было бы false." },
  { topic: "строки", q: "Как правильно сравнить строки, если `s` может быть null?", a: ["`\"admin\".equals(s)` или `Objects.equals(s, \"admin\")`", "`s.equals(\"admin\")`", "`s == \"admin\"`", "`s.compareTo(\"admin\")`"], why: "Вызов метода у null — NPE. Литерал слева никогда не null." },
  { topic: "строки", q: "Что вернёт `\"a,b,,c,\".split(\",\").length`?", a: ["4", "5", "3", "6"], why: "Пустые строки в конце отбрасываются, пустая в середине остаётся: [a, b, \"\", c]." },
  { topic: "строки", q: "Чего не хватает, чтобы собрать строку эффективно?", code: `var sb = new ___();
for (var t : tasks) sb.append(t.title()).append('\\n');
return sb.toString();`, a: ["StringBuilder", "String", "StringBuffer", "StringJoiner"], why: "`StringBuffer` — синхронизированная старая версия, без нужды не берут." },
  { topic: "строки", q: "Как получить строку из шаблона в современной Java?", a: ["`\"%s: %d\".formatted(name, n)`", "`\"%s: %d\".printf(name, n)`", "`String.template(name, n)`", "`${name}: ${n}`"], why: "`formatted` — с Java 15, то же, что `String.format`." },
  { topic: "ООП", q: "Что выведет программа?", code: `class A { String name() { return "A"; } }
class B extends A { String name() { return "B"; } }

A x = new B();
System.out.println(x.name());`, a: ["B", "A", "Ошибка компиляции", "AB"], why: "Вызов виртуальный: метод выбирается по реальному типу объекта, а не переменной." },
  { topic: "ООП", q: "Что выведет программа?", code: `class A { static String hi() { return "A"; } }
class B extends A { static String hi() { return "B"; } }

A x = new B();
System.out.println(x.hi());`, a: ["A", "B", "Ошибка компиляции", "null"], why: "Статические методы не переопределяются, а скрываются — выбор по типу переменной. IDE подсветит такой вызов." },
  { topic: "ООП", q: "Что выведет программа?", code: `class Base {
    Base() { hello(); }
    void hello() { System.out.println("base"); }
}
class Child extends Base {
    String name = "child";
    void hello() { System.out.println(name); }
}
new Child();`, a: ["null", "child", "base", "NullPointerException"], why: "Конструктор Base вызывает переопределённый метод, когда поля Child ещё не инициализированы. Не вызывай переопределяемые методы из конструктора." },
  { topic: "ООП", q: "Чего не хватает, чтобы вызвать конструктор родителя?", code: `class Admin extends User {
    Admin(String name) {
        ___(name, Role.ADMIN);
    }
}`, a: ["super", "this", "base", "parent"], why: "`super(...)` — первая строка конструктора. `this(...)` вызывает другой конструктор того же класса." },
  { topic: "ООП", q: "Какой модификатор доступа даёт видимость в пакете и наследникам?", a: ["protected", "private", "без модификатора", "public"], why: "Без модификатора (package-private) — только пакет. `protected` — пакет плюс наследники." },
  { topic: "ООП", q: "Что такое sealed-класс?", code: `sealed interface Shape permits Circle, Square {}`, a: ["Иерархия, где все наследники перечислены — компилятор знает их полный список", "Класс, который нельзя создать", "Неизменяемый класс", "Класс с приватным конструктором"], why: "Тогда `switch` по Shape без `default` проверяется на полноту (Java 17+)." },
  { topic: "ООП", q: "Чего не хватает в pattern matching для instanceof?", code: `if (obj instanceof String ___) {
    System.out.println(s.length());
}`, a: ["s", "(String) s", "as s", "-> s"], why: "С Java 16 переменная объявляется прямо в `instanceof` — без ручного приведения." },
  { topic: "ООП", q: "Что выведет switch по record-паттернам?", code: `record Point(int x, int y) {}
Object o = new Point(0, 5);
String r = switch (o) {
    case Point(int x, int y) when x == 0 -> "на оси Y";
    case Point p -> "точка";
    default -> "не точка";
};`, a: ["на оси Y", "точка", "не точка", "Ошибка компиляции"], why: "Java 21: деконструкция record в `case` и уточнение `when`." },
  { topic: "equals", q: "Что выведет программа без переопределения equals и hashCode?", code: `class Money { int amount; Money(int a) { amount = a; } }

var set = new HashSet<Money>();
set.add(new Money(5));
System.out.println(set.contains(new Money(5)));`, a: ["false", "true", "Ошибка", "null"], why: "По умолчанию equals — сравнение ссылок. Record или переопределённые `equals`/`hashCode` дадут true." },
  { topic: "equals", q: "Объект — ключ в HashMap. Его поле, участвующее в hashCode, изменили после put. Что будет?", a: ["`get` по этому ключу, скорее всего, вернёт null — объект лежит в «старой» корзине", "Ничего, map перестроится", "ConcurrentModificationException", "Ключ удалится"], why: "Ключи должны быть неизменяемыми — строки, числа, record." },
  { topic: "исключения", q: "Что вернёт метод?", code: `int f() {
    try {
        return 1;
    } finally {
        return 2;
    }
}`, a: ["2", "1", "Ошибка компиляции", "Исключение"], why: "`return` в finally перебивает всё, даже исключение. Так не пишут." },
  { topic: "исключения", q: "Чего не хватает, чтобы файл закрылся сам?", code: `try (___ in = Files.newBufferedReader(path)) {
    return in.readLine();
}`, a: ["var", "final", "AutoCloseable", "new"], why: "Ресурс объявляется в скобках `try (...)`; `var` подойдёт для любого `AutoCloseable`." },
  { topic: "исключения", q: "Чем плох `catch (Exception e) {}`?", a: ["Ошибка исчезает бесследно, а программа продолжает в сломанном состоянии", "Он медленный", "Он не ловит RuntimeException", "Ничем"], why: "Минимум — залогировать с контекстом и пробросить или превратить в осмысленный ответ." },
  { topic: "исключения", q: "Как сохранить исходную причину при оборачивании исключения?", code: `catch (IOException e) {
    throw new StorageException("save failed", ___);
}`, a: ["e", "e.getMessage()", "null", "e.toString()"], why: "Передай cause — в стектрейсе появится «Caused by: IOException…»." },
  { topic: "дженерики", q: "Почему нельзя написать `new T()` в дженерик-классе?", a: ["Из-за стирания типов: в рантайме T неизвестен", "T всегда интерфейс", "Нужно ключевое слово generic", "Это можно"], why: "Передают фабрику: `Supplier<T>` или `Class<T>`." },
  { topic: "дженерики", q: "Какой параметр принимает список любых чисел только для чтения?", a: ["`List<? extends Number>`", "`List<Number>`", "`List<? super Number>`", "`List<Object>`"], why: "PECS: Producer Extends, Consumer Super. Из `? extends` читаем, в `? super` пишем." },
  { topic: "дженерики", q: "Скомпилируется ли `List<Object> xs = new ArrayList<String>();`?", a: ["Нет — дженерики инвариантны", "Да", "Да, с предупреждением", "Только в Java 21"], why: "Иначе можно было бы положить Integer в список строк. Массивы ковариантны и ловят это в рантайме `ArrayStoreException`." },
  { topic: "Optional", q: "Что не так с этим кодом?", code: `Optional<User> u = repo.find(id);
if (u.isPresent()) {
    return u.get().name();
}
return "guest";`, a: ["Работает, но идиоматичнее `u.map(User::name).orElse(\"guest\")`", "Ошибка компиляции", "NPE при пустом", "Optional нельзя возвращать"], why: "`isPresent` + `get` — тот же null-check в обёртке." },
  { topic: "Optional", q: "Чем `orElse(compute())` отличается от `orElseGet(() -> compute())`?", a: ["`orElse` вычисляет аргумент всегда, `orElseGet` — только если пусто", "Ничем", "`orElseGet` вычисляет всегда", "`orElse` бросает исключение"], why: "Если `compute()` дорогой или с побочным эффектом — только `orElseGet`." },
  { topic: "var", q: "Где нельзя использовать `var`?", a: ["Для полей класса и параметров метода", "Для локальной переменной", "В цикле for", "В try-with-resources"], why: "`var` — только локальный вывод типа (и параметры лямбд). Тип вычисляется при компиляции, это не динамическая типизация." },
  { topic: "text blocks", q: "Что такое этот литерал?", code: `String json = """
    {"title": "Type it", "done": false}
    """;`, a: ["Текстовый блок: многострочная строка без экранирования кавычек", "Комментарий", "Аннотация", "Шаблон с подстановкой"], why: "Java 15+. Общий отступ слева срезается автоматически." },
  { topic: "enum", q: "Что выведет программа?", code: `enum Priority { LOW, MEDIUM, HIGH }
System.out.println(Priority.valueOf("HIGH").ordinal());`, a: ["2", "3", "HIGH", "1"], why: "ordinal — позиция с нуля. В базе по ordinal хранить опасно: переставишь константы — данные поедут." },
  { topic: "enum", q: "Что произойдёт при `Priority.valueOf(\"URGENT\")`?", a: ["IllegalArgumentException", "Вернётся null", "Вернётся LOW", "Ошибка компиляции"], why: "Неизвестное имя — исключение. Ввод пользователя проверяй заранее." },
];

export default quiz;
