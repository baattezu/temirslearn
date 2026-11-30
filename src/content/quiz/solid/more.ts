import type { QuizItem } from "../../quiz";

const quiz: QuizItem[] = [
  { topic: "в коде", q: "Какой принцип нарушен?", code: `class Invoice {
    long total() { ... }
    String toPdf() { ... }
    void sendEmail(String to) { ... }
    void saveToDb() { ... }
}`, a: ["SRP", "LSP", "ISP", "DIP"], why: "Расчёт, формат, доставка, хранение — четыре причины для изменений в одном классе." },
  { topic: "в коде", q: "Какой принцип нарушен?", code: `long fee(Payment p) {
    if (p.type() == CARD) return p.amount() * 2 / 100;
    if (p.type() == KASPI) return 0;
    if (p.type() == CRYPTO) return p.amount() / 100;
    // + новый if на каждый способ
}`, a: ["OCP", "SRP", "ISP", "LSP"], why: "Каждый новый способ оплаты правит проверенный код. Полиморфизм: `p.method().fee(amount)`." },
  { topic: "в коде", q: "Какой принцип нарушен?", code: `class ReadOnlyList<T> extends ArrayList<T> {
    @Override public boolean add(T t) {
        throw new UnsupportedOperationException();
    }
}`, a: ["LSP", "OCP", "SRP", "DIP"], why: "Код, ожидающий ArrayList, вправе вызвать add — наследник ломает контракт." },
  { topic: "в коде", q: "Какой принцип нарушен?", code: `interface Worker {
    void work();
    void eat();
    void sleep();
}
class Robot implements Worker {
    public void eat() { /* не ест */ }
    public void sleep() { /* не спит */ }
    public void work() { ... }
}`, a: ["ISP", "LSP", "SRP", "OCP"], why: "Робот вынужден реализовывать ненужные методы. Разбей на `Workable`, `Feedable`." },
  { topic: "в коде", q: "Какой принцип нарушен?", code: `class OrderService {
    private final PostgresOrderRepo repo = new PostgresOrderRepo();
    private final SmtpMailer mailer = new SmtpMailer("smtp.local");
}`, a: ["DIP", "ISP", "LSP", "OCP"], why: "Бизнес-логика жёстко создаёт детали. Зависеть от `OrderRepo` и `Mailer`, получать их в конструкторе." },
  { topic: "в коде", q: "Чего не хватает, чтобы сервис зависел от абстракции?", code: `class OrderService {
    private final ___ repo;
    OrderService(OrderRepo repo) { this.repo = repo; }
}`, a: ["OrderRepo", "PostgresOrderRepo", "JdbcTemplate", "Object"], why: "Поле — интерфейс, реализацию подставляет конфигурация или тест." },
  { topic: "в коде", q: "Как исправить нарушение OCP с типами оплаты?", code: `interface PaymentMethod { long fee(long amount); }
record Card() implements PaymentMethod { public long fee(long a) { return a * 2 / 100; } }
// новый способ = ___`, a: ["новый класс, реализующий PaymentMethod", "новая ветка if в fee()", "новое поле enum", "изменение интерфейса"], why: "Расширение новым кодом, без правки старого." },
  { topic: "в коде", q: "Нарушает ли LSP этот наследник?", code: `class Rect { int w, h; void setW(int w) { this.w = w; } void setH(int h) { this.h = h; } }
class Square extends Rect {
    void setW(int w) { this.w = w; this.h = w; }
    void setH(int h) { this.w = h; this.h = h; }
}`, a: ["Да — после setW(5); setH(4) площадь 16, а не 20", "Нет", "Только если методы final", "Нет, квадрат — это прямоугольник"], why: "Математическое «является» не равно поведенческому. Сделай оба неизменяемыми value-объектами." },
  { topic: "в коде", q: "Какой принцип помогает протестировать это без настоящих часов?", code: `class Billing {
    private final Clock clock;
    Billing(Clock clock) { this.clock = clock; }
    boolean overdue(Invoice i) { return LocalDate.now(clock).isAfter(i.due()); }
}`, a: ["DIP — время пришло как абстракция снаружи", "ISP", "LSP", "SRP"], why: "В тесте — `Clock.fixed(...)`." },
  { topic: "смысл", q: "Что обычно говорит о нарушении SRP?", a: ["Класс меняют разные люди по разным поводам, и правки конфликтуют", "Класс длиннее 50 строк", "У класса больше трёх методов", "Класс назван с суффиксом Manager"], why: "Размер — косвенный признак, а не определение." },
  { topic: "смысл", q: "Когда применять OCP заранее не стоит?", a: ["Когда вариантов поведения один и новых не видно", "Всегда стоит", "Когда класс маленький", "Когда есть тесты"], why: "Абстракцию вводят на втором-третьем варианте, а не «на будущее»." },
  { topic: "смысл", q: "Какую проблему решает ISP на уровне сборки?", a: ["Клиенты не перекомпилируются и не тянут зависимости методов, которыми не пользуются", "Ускоряет рантайм", "Уменьшает размер jar вдвое", "Никакую"], why: "Широкий интерфейс связывает всех его клиентов между собой." },
  { topic: "смысл", q: "Чему соответствует DIP в архитектуре «порты и адаптеры»?", a: ["Ядро объявляет порты-интерфейсы, адаптеры (БД, HTTP) их реализуют", "Контроллеры зависят от базы", "Всё в одном модуле", "Ядро зависит от фреймворка"], why: "Зависимости направлены внутрь, к бизнес-логике." },
];

export default quiz;
