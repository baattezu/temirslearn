import type { QuizItem } from "../../quiz";

const quiz: QuizItem[] = [
  { topic: "в коде", q: "Какой это паттерн?", code: `interface Shipping { long cost(Order o); }
class Courier implements Shipping { ... }
class Pickup implements Shipping { ... }

class Checkout {
    private final Shipping shipping;
    long total(Order o) { return o.sum() + shipping.cost(o); }
}`, a: ["Стратегия", "Шаблонный метод", "Фабрика", "Состояние"], why: "Алгоритм вынесен в интерфейс и подставляется снаружи." },
  { topic: "в коде", q: "Какой это паттерн?", code: `class LoggingRepo implements TaskRepo {
    private final TaskRepo inner;
    public Task save(Task t) {
        log.info("save {}", t.id());
        return inner.save(t);
    }
}`, a: ["Декоратор", "Адаптер", "Прокси удалённого вызова", "Фасад"], why: "Тот же интерфейс, обёртка добавляет поведение и делегирует." },
  { topic: "в коде", q: "Какой это паттерн?", code: `var req = HttpRequest.newBuilder()
    .uri(URI.create(url))
    .timeout(Duration.ofSeconds(5))
    .header("Accept", "application/json")
    .build();`, a: ["Строитель", "Фабричный метод", "Прототип", "Цепочка обязанностей"], why: "Пошаговая сборка сложного неизменяемого объекта." },
  { topic: "в коде", q: "Какой это паттерн?", code: `class StripeGateway implements PaymentGateway {
    private final StripeClient stripe;
    public Receipt charge(Money m, Card c) {
        var r = stripe.charges().create(Map.of("amount", m.cents()));
        return new Receipt(r.getId());
    }
}`, a: ["Адаптер", "Декоратор", "Мост", "Наблюдатель"], why: "Переводит твой интерфейс в API чужой библиотеки." },
  { topic: "в коде", q: "Какой это паттерн?", code: `abstract class Report {
    final String render() { return header() + body() + footer(); }
    abstract String body();
    String header() { return "== "; }
    String footer() { return " =="; }
}`, a: ["Шаблонный метод", "Стратегия", "Строитель", "Компоновщик"], why: "Скелет алгоритма в базовом классе, шаги — в наследниках." },
  { topic: "в коде", q: "Какой это паттерн?", code: `@EventListener
void onPaid(OrderPaid e) { mailer.sendReceipt(e.orderId()); }

// где-то в сервисе:
events.publishEvent(new OrderPaid(order.id()));`, a: ["Наблюдатель", "Команда", "Посредник", "Состояние"], why: "Публикатор не знает подписчиков — Spring разносит событие сам." },
  { topic: "в коде", q: "Какой это паттерн?", code: `public class FilterChain {
    void doFilter(Request r) {
        if (i < filters.size()) filters.get(i++).apply(r, this);
        else servlet.handle(r);
    }
}`, a: ["Цепочка обязанностей", "Итератор", "Посетитель", "Фасад"], why: "Каждый фильтр решает, передать ли запрос дальше. Так устроены Servlet-фильтры и Spring Security." },
  { topic: "в коде", q: "Чего не хватает в ленивом потокобезопасном синглтоне через holder?", code: `class Config {
    private Config() {}
    private static class Holder {
        static ___ Config INSTANCE = new Config();
    }
    static Config get() { return Holder.INSTANCE; }
}`, a: ["final", "volatile", "transient", "synchronized"], why: "Класс Holder загрузится при первом `get()`, а инициализация классов в JVM потокобезопасна. Ещё проще — enum-синглтон." },
  { topic: "в коде", q: "Какой это паттерн?", code: `sealed interface OrderState permits New, Paid, Shipped {}
record New() implements OrderState { OrderState pay() { return new Paid(); } }
record Paid() implements OrderState { OrderState ship() { return new Shipped(); } }`, a: ["Состояние", "Стратегия", "Прототип", "Мост"], why: "Допустимые переходы закодированы типами: нельзя «отправить» неоплаченный." },
  { topic: "в коде", q: "Какой паттерн реализует `Iterable` + `Iterator`?", a: ["Итератор", "Посетитель", "Компоновщик", "Наблюдатель"], why: "Обход коллекции без знания её устройства; for-each работает с любым Iterable." },
  { topic: "в коде", q: "Какой паттерн у `Collections.unmodifiableList(list)`?", a: ["Прокси (защитный)", "Адаптер", "Строитель", "Фабрика"], why: "Тот же интерфейс, контроль доступа: запрещает изменения и делегирует чтение." },
  { topic: "в коде", q: "Какой паттерн использует `Integer.valueOf(5)` с кэшем -128..127?", a: ["Приспособленец (Flyweight) через статическую фабрику", "Синглтон", "Прототип", "Декоратор"], why: "Одинаковые маленькие значения разделяют один объект." },
];

export default quiz;
