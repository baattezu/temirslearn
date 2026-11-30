import type { QuizItem } from "../../quiz";

const quiz: QuizItem[] = [
  { topic: "sealed", pic: "sealed-result", mark: "sealed", q: "Что даёт `sealed` у подсвеченного интерфейса?", a: ["Список реализаций закрыт и известен компилятору", "Интерфейс нельзя реализовать", "Все методы становятся final", "Объекты неизменяемы"], why: "Реализации перечислены в `permits` или лежат в том же файле — тогда `permits` можно опустить." },
  { topic: "sealed", pic: "sealed-result", mark: "ok", q: "Что это за подсвеченный вариант результата?", a: ["Успех с полезным значением", "Ошибка", "Исключение", "Пустой Optional"], why: "Record-варианты делают Result алгебраическим типом данных: «или Ok, или Err»." },
  { topic: "sealed", pic: "sealed-result", mark: "err", q: "Чем подсвеченный вариант лучше `throw new InsufficientFunds()`?", a: ["Ошибка видна в типе метода, и вызывающий обязан её обработать", "Он быстрее всегда", "Он скрывает ошибку", "Ничем"], why: "Исключение не видно в сигнатуре (unchecked) — его легко забыть. Result не забудешь." },
  { topic: "sealed", pic: "sealed-result", mark: "switch", q: "Почему в подсвеченном switch не нужен default?", a: ["Иерархия sealed — компилятор проверяет, что разобраны все варианты", "default запрещён в Java 21", "Ошибка компиляции, default нужен", "switch всегда исчерпывающий"], why: "Добавишь третий вариант — все такие switch перестанут компилироваться. Это фича." },
  { topic: "sealed", q: "Чего не хватает в объявлении?", code: `public sealed interface Payment
    ___ Card, Kaspi, Cash {}

record Card(String token) implements Payment {}
record Kaspi(String phone) implements Payment {}
record Cash() implements Payment {}`, a: ["permits", "extends", "implements", "allows"], why: "Наследник sealed обязан быть `final` (record уже final), `sealed` или `non-sealed`." },
  { topic: "sealed", q: "Что будет, если наследник sealed-интерфейса — обычный класс без модификатора?", code: `sealed interface Shape permits Circle {}
class Circle implements Shape {}`, a: ["Ошибка компиляции: нужен final, sealed или non-sealed", "Скомпилируется", "Circle станет sealed автоматически", "Предупреждение"], why: "Иначе через Circle можно было бы расширить иерархию без ведома автора." },
  { topic: "sealed", q: "Зачем `non-sealed`?", a: ["Явно открыть одну ветку иерархии для расширения", "Отменить sealed у всего интерфейса", "Запретить наследование", "Сделать класс абстрактным"], why: "Например, `non-sealed class CustomShape` — для плагинов, остальные ветки закрыты." },
  { topic: "Result", q: "Чего не хватает в Result?", code: `sealed interface Result<T> {
    record Ok<T>(T value) implements Result<T> {}
    record Err<T>(DomainError error) implements Result<T> {}
}

Result<Receipt> pay(Order o) {
    if (o.total().isNegative()) return new Result.___<>(DomainError.INVALID_AMOUNT);
    return new Result.Ok<>(bank.charge(o));
}`, a: ["Err", "Ok", "Error", "Failure"], why: "Ошибка бизнес-правила — обычное значение, а не исключение." },
  { topic: "Result", q: "Чего не хватает, чтобы разобрать результат?", code: `String msg = switch (result) {
    case Result.Ok<Receipt>(var r) -> "оплачено " + r.id();
    case Result.Err<Receipt>(var e) ___ "ошибка: " + e;
};`, a: ["->", ":", "=>", "then"], why: "Record-паттерн сразу деструктурирует значение." },
  { topic: "Result", q: "Когда исключение всё же правильнее, чем Result?", a: ["Для непредвиденных сбоев: упала база, баг, нарушен инвариант кода", "Для любой ошибки", "Для ошибок валидации ввода", "Никогда"], why: "Result — для ожидаемых бизнес-исходов («денег не хватает»), исключения — для поломок." },
  { topic: "Result", q: "Какой минус у Result в Java по сравнению с Rust?", a: ["Нет оператора `?` — цепочки приходится писать через map/flatMap или switch", "Result нельзя сделать в Java", "Он медленнее исключений в 100 раз", "Нет минусов"], why: "Поэтому Result не тащат в каждый метод — обычно на границе use case." },
  { topic: "Result", q: "Чего не хватает, чтобы преобразовать успешное значение и протащить ошибку?", code: `default <R> Result<R> map(Function<T, R> f) {
    return switch (this) {
        case Ok<T>(var v) -> new Ok<>(f.apply(v));
        case Err<T>(var e) -> new Err<>(___);
    };
}`, a: ["e", "f.apply(e)", "null", "v"], why: "Ошибка проходит насквозь неизменной — как в Optional пустота." },
  { topic: "Result", q: "Как Result выглядит на HTTP-границе в Spring?", code: `return switch (service.pay(cmd)) {
    case Ok<Receipt>(var r) -> ResponseEntity.ok(r);
    case Err<Receipt>(var e) -> ResponseEntity.status(___(e)).body(problem(e));
};`, a: ["httpStatusFor", "500", "200", "e.getCause"], why: "Маппинг «ошибка домена → HTTP-статус» живёт в адаптере, а не в домене." },
  { topic: "ADT", q: "Что значит «сделай недопустимые состояния непредставимыми»?", code: `// вместо
record Order(String status, Instant paidAt, String trackNo) {} // paidAt может быть null при PAID?
// так
sealed interface Order permits New, Paid, Shipped {}
record Paid(Instant paidAt) implements Order {}
record Shipped(Instant paidAt, String trackNo) implements Order {}`, a: ["Типы устроены так, что «отправлен без трек-номера» просто нельзя создать", "Запретить null глобально", "Хранить всё строками", "Использовать enum"], why: "Проверки переезжают из рантайма в компилятор." },
  { topic: "ADT", q: "Чем sealed-иерархия лучше enum для статусов заказа?", a: ["У каждого варианта свои поля: у Shipped есть trackNo, у New — нет", "Enum медленнее", "Enum нельзя использовать в switch", "Ничем"], why: "Enum — фиксированный набор констант без собственных данных на вариант." },
  { topic: "паттерны", q: "Что выведет программа?", code: `Object o = 42;
String s = switch (o) {
    case Integer i when i > 40 -> "большое";
    case Integer i -> "число";
    case String str -> "строка";
    default -> "?";
};`, a: ["большое", "число", "?", "Ошибка компиляции"], why: "Ветки проверяются по порядку, `when` уточняет. Более общий `case Integer i` выше дал бы ошибку компиляции — недостижимая ветка." },
  { topic: "паттерны", q: "Что будет при `switch (o)` по Object, если o == null и нет `case null`?", a: ["NullPointerException", "Сработает default", "Вернётся null", "Ошибка компиляции"], why: "С Java 21 можно написать `case null ->` явно." },
  { topic: "паттерны", q: "Чего не хватает в вложенном record-паттерне?", code: `record Point(int x, int y) {}
record Line(Point from, Point to) {}

if (obj instanceof Line(Point(var x1, var y1), ___ to)) {
    System.out.println(x1 + "," + y1 + " → " + to);
}`, a: ["Point", "var", "Line", "record"], why: "Паттерны вкладываются: можно разобрать на нужную глубину и остальное взять целиком." },
  { topic: "паттерны", q: "Что такое безымянная переменная `_` (Java 22)?", code: `case Shipped(_, var trackNo) -> notify(trackNo);`, a: ["Компонент, который не нужен, — без придумывания имени", "Wildcard дженериков", "Приватное поле", "Ошибка компиляции"], why: "Так же в `catch (Exception _)` и лямбдах `(_, v) -> v`." },
  { topic: "records", q: "Как проверить данные в record?", code: `record Money(long amount, String currency) {
    Money {
        if (amount < 0) throw new IllegalArgumentException("negative");
        currency = currency.toUpperCase();
    }
}`, a: ["Компактный конструктор: проверки и нормализация до присвоения полей", "Это ошибка компиляции", "Через сеттер", "Через static-блок"], why: "Параметры в компактном конструкторе можно переназначить — в поля попадут новые значения." },
  { topic: "records", q: "Неизменяем ли этот record?", code: `record Cart(List<Item> items) {}
var c = new Cart(new ArrayList<>());
c.items().add(item);`, a: ["Нет до конца — поле final, но список внутри изменяемый", "Да, полностью", "Ошибка компиляции", "add бросит исключение"], why: "В компактном конструкторе: `items = List.copyOf(items);`." },
  { topic: "records", q: "Как сделать «изменённую копию» record (до withers)?", code: `record Task(long id, String title, boolean done) {
    Task complete() { return new Task(id, title, ___); }
}`, a: ["true", "done", "!done", "this.done = true"], why: "Поля final — возвращаем новый объект. JEP «derived record creation» добавит синтаксис `with`." },
];

export default quiz;
