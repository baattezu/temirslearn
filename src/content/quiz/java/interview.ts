import type { QuizItem } from "../../quiz";

const quiz: QuizItem[] = [
  { topic: "собес", q: "Что выведет программа?", code: `class Init {
    static { System.out.print("S "); }
    { System.out.print("I "); }
    Init() { System.out.print("C "); }
}
new Init(); new Init();`, a: ["S I C I C", "S I C S I C", "I C I C", "C I S C I"], why: "Статический блок — один раз при загрузке класса. Блок экземпляра — перед телом каждого конструктора." },
  { topic: "собес", q: "Что выведет программа?", code: `List<Integer> xs = new ArrayList<>(List.of(1, 2, 3));
for (int i = 0; i < xs.size(); i++) {
    if (xs.get(i) == 2) xs.remove(i);
}
System.out.println(xs);`, a: ["[1, 3]", "ConcurrentModificationException", "[1, 2, 3]", "[1]"], why: "Цикл по индексу не использует итератор — исключения нет. Но после удаления следующий элемент сдвигается и пропускается — на [2, 2] это видно." },
  { topic: "собес", q: "Почему `String` неизменяем?", a: ["Безопасный пул строк, кэш хеша, безопасная передача между потоками и в ключи HashMap", "Чтобы экономить процессор при конкатенации", "Так исторически сложилось без причин", "Для сериализации"], why: "Если бы строку-ключ можно было поменять, HashMap и проверки безопасности сломались бы." },
  { topic: "собес", q: "Как сделать класс неизменяемым?", code: `public final class Money {
    private ___ long amount;
    private final String currency;
    // только конструктор и геттеры, без сеттеров
}`, a: ["final", "static", "volatile", "transient"], why: "Плюс: класс final, изменяемые поля (списки) — защитные копии на входе и выходе. Или просто `record`." },
  { topic: "собес", q: "Чем `final`, `finally` и `finalize` отличаются?", a: ["Модификатор неизменности; блок, выполняющийся всегда; устаревший метод перед сборкой мусора", "Это синонимы", "Все три — блоки try", "Все три — модификаторы"], why: "`finalize` deprecated с Java 9 — для ресурсов есть try-with-resources и Cleaner." },
  { topic: "собес", q: "Что выведет программа?", code: `String s = null;
System.out.println(s + "!");`, a: ["null!", "NullPointerException", "!", "Ошибка компиляции"], why: "Конкатенация превращает null в строку \"null\". А `s.length()` дал бы NPE." },
  { topic: "собес", q: "Что выведет программа?", code: `Integer a = null;
int b = a;`, a: ["NullPointerException при распаковке", "b = 0", "Ошибка компиляции", "b = null"], why: "Автораспаковка вызывает `a.intValue()`. Частая причина NPE в `map.get(k)` с int-переменной." },
  { topic: "собес", q: "Можно ли переопределить метод, сузив модификатор доступа (public → protected)?", a: ["Нет, только расширить", "Да", "Только для абстрактных методов", "Только в интерфейсах"], why: "Наследник должен быть подставим везде, где родитель, — LSP на уровне компилятора." },
  { topic: "собес", q: "Что вернёт `hashCode()` объекта без переопределения?", a: ["Число, связанное с идентичностью объекта (не адрес напрямую)", "Всегда 0", "Хеш всех полей", "Адрес в памяти точно"], why: "Объекты переезжают при GC, поэтому identity hash сохраняется в заголовке объекта." },
  { topic: "собес", q: "Что такое контракт equals/hashCode?", a: ["Если `a.equals(b)`, то `a.hashCode() == b.hashCode()`; обратное не обязательно", "Равные хеши — равные объекты", "hashCode уникален для каждого объекта", "equals вызывает hashCode"], why: "Разные объекты могут иметь один хеш — это коллизия, и это нормально." },
  { topic: "собес", q: "Чем интерфейс `Comparable` отличается от `Comparator`?", a: ["Comparable — естественный порядок внутри класса (`compareTo`), Comparator — внешний способ сравнения", "Ничем", "Comparator устарел", "Comparable только для чисел"], why: "Сортируешь по разным полям — несколько компараторов, класс не меняешь." },
  { topic: "собес", q: "Что выведет программа?", code: `var sb = new StringBuilder("ab");
change(sb);
System.out.println(sb);

static void change(StringBuilder x) {
    x.append("c");
    x = new StringBuilder("zzz");
}`, a: ["abc", "zzz", "ab", "abczzz"], why: "Метод меняет объект по копии ссылки, а переприсвоение `x` снаружи не видно." },
  { topic: "собес", q: "Что такое `transient`?", a: ["Поле не сериализуется стандартной Java-сериализацией", "Поле видно только в транзакции", "Временная переменная в стеке", "Неизменяемое поле"], why: "У JPA для того же — аннотация `@Transient`." },
  { topic: "собес", q: "Чем `Error` отличается от `Exception`?", a: ["Error — проблемы JVM (OutOfMemory, StackOverflow), их обычно не ловят", "Ничем", "Error — checked", "Exception нельзя поймать"], why: "Иерархия: Throwable → Error | Exception → RuntimeException." },
  { topic: "собес", q: "Что выведет программа?", code: `System.out.println(Math.round(-1.5) + " " + Math.round(1.5));`, a: ["-1 2", "-2 2", "-1 1", "-2 1"], why: "`round` = floor(x + 0.5): −1.5 + 0.5 = −1." },
  { topic: "собес", q: "Что выведет программа?", code: `System.out.println((int) 'A' + 1);
System.out.println((char) ('A' + 1));`, a: ["66 и B", "A1 и B", "66 и 66", "B и B"], why: "char — числовой тип (код UTF-16). Арифметика даёт int." },
  { topic: "собес", q: "Почему `Thread.stop()` убрали?", a: ["Поток останавливался в любой точке, оставляя данные в полусломанном состоянии", "Он был медленный", "Его заменил sleep", "Он не работал на Linux"], why: "Правильно — прерывание: `interrupt()` и проверка `isInterrupted()` или `InterruptedException`." },
  { topic: "собес", q: "Что правильно делать, поймав InterruptedException?", code: `try {
    queue.take();
} catch (InterruptedException e) {
    Thread.currentThread().___();
    return;
}`, a: ["interrupt", "stop", "resume", "notify"], why: "Восстанови флаг прерывания, иначе вызывающий код не узнает, что поток просили остановиться." },
  { topic: "собес", q: "Сколько объектов String создаст `new String(\"hi\")`, если литерала ещё нет в пуле?", a: ["Два: литерал в пуле и новый объект в куче", "Один", "Ноль", "Три"], why: "Поэтому `new String(\"...\")` почти никогда не нужен." },
  { topic: "собес", q: "Можно ли в интерфейсе объявить private-метод?", a: ["Да, с Java 9 — для общего кода default-методов", "Нет", "Только static", "Только abstract"], why: "Интерфейсы давно не «только абстрактные методы»: default, static, private." },
];

export default quiz;
