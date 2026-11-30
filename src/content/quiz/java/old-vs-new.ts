import type { QuizItem } from "../../quiz";

// «Что из этого старый подход и чем отличается» — A и B в одном блоке кода.

const quiz: QuizItem[] = [
  { topic: "старое и новое", q: "Какой вариант — современная Java и что изменилось?", code: `// A
public final class Point {
    private final int x, y;
    public Point(int x, int y) { this.x = x; this.y = y; }
    public int getX() { return x; }
    public int getY() { return y; }
    @Override public boolean equals(Object o) { ... }
    @Override public int hashCode() { ... }
    @Override public String toString() { ... }
}

// B
public record Point(int x, int y) {}`, a: ["B — record (Java 16): конструктор, аксессоры, equals/hashCode/toString генерирует компилятор", "A — record устарели", "Одинаковые, B просто короче записан", "B — это Lombok"], why: "Record неизменяем и честно «носитель данных». Аксессоры — `x()`, без `get`." },
  { topic: "старое и новое", q: "Какой вариант новее и в чём разница?", code: `// A
if (shape instanceof Circle) {
    Circle c = (Circle) shape;
    return Math.PI * c.r() * c.r();
}

// B
if (shape instanceof Circle c) {
    return Math.PI * c.r() * c.r();
}`, a: ["B — pattern matching для instanceof (Java 16): проверка и приведение за раз", "A — B не компилируется", "Одинаково новые", "B работает только с record"], why: "Нет повторного имени типа и шанса привести не к тому классу." },
  { topic: "старое и новое", q: "Какой вариант новее и что он даёт?", code: `// A
String label;
switch (status) {
    case NEW: label = "новый"; break;
    case PAID: label = "оплачен"; break;
    default: label = "?";
}

// B
String label = switch (status) {
    case NEW -> "новый";
    case PAID -> "оплачен";
    case SHIPPED -> "отправлен";
};`, a: ["B — switch-выражение: без break и провалов, а по enum без default компилятор проверит полноту", "A — switch-выражений нет", "B медленнее", "Разницы нет"], why: "Добавишь статус в enum — B перестанет компилироваться, A молча вернёт «?»." },
  { topic: "старое и новое", q: "Какой вариант — современная обработка иерархии и почему?", code: `// A — Visitor
interface ShapeVisitor<R> { R visitCircle(Circle c); R visitSquare(Square s); }
interface Shape { <R> R accept(ShapeVisitor<R> v); }

// B
sealed interface Shape permits Circle, Square {}
double area(Shape s) {
    return switch (s) {
        case Circle c -> Math.PI * c.r() * c.r();
        case Square q -> q.a() * q.a();
    };
}`, a: ["B — sealed + pattern switch (Java 21) заменяют Visitor: полнота проверяется компилятором без двойной диспетчеризации", "A — sealed устарели", "B работает только в Kotlin", "Это разные задачи"], why: "Visitor был способом сделать «switch по типам» безопасным. Теперь это умеет язык." },
  { topic: "старое и новое", q: "Какой вариант новее?", code: `// A
Runnable r = new Runnable() {
    @Override public void run() { System.out.println("hi"); }
};

// B
Runnable r = () -> System.out.println("hi");`, a: ["B — лямбда (Java 8) для функционального интерфейса", "A — лямбды появились раньше", "Одинаково", "B работает только со стримами"], why: "Анонимный класс создаёт отдельный класс и свой `this`. Лямбда — нет: `this` внутри — внешний объект." },
  { topic: "старое и новое", q: "Какой вариант новее и чем лучше?", code: `// A
BufferedReader in = null;
try {
    in = new BufferedReader(new FileReader(path));
    return in.readLine();
} finally {
    if (in != null) in.close();
}

// B
try (var in = Files.newBufferedReader(path)) {
    return in.readLine();
}`, a: ["B — try-with-resources: закрытие гарантировано, исключение из close не теряет основное", "A — B не закрывает файл", "Одинаково", "B только для сокетов"], why: "В A исключение из `close()` в finally затирает исходное. B кладёт его в suppressed." },
  { topic: "старое и новое", q: "Какой вариант новее?", code: `// A
Date d = new Date();
Calendar c = Calendar.getInstance();
c.add(Calendar.DAY_OF_MONTH, 7);

// B
LocalDate due = LocalDate.now(clock).plusDays(7);`, a: ["B — java.time (Java 8): неизменяемые типы и понятный API", "A — java.time устарел", "Одинаково", "B без часового пояса нельзя использовать"], why: "`Date` изменяем и не потокобезопасен вместе с `SimpleDateFormat`. Месяцы в Calendar — с нуля." },
  { topic: "старое и новое", q: "Какой вариант современнее и почему?", code: `// A
List<String> names = new ArrayList<>();
for (User u : users) {
    if (u.isActive()) names.add(u.getName().toUpperCase());
}

// B
List<String> names = users.stream()
    .filter(User::isActive)
    .map(u -> u.getName().toUpperCase())
    .toList();`, a: ["B — стримы описывают «что», а не «как»; результат неизменяем", "A — стримы устарели", "B всегда быстрее", "B изменяемый список"], why: "Цикл не плох — бывает понятнее. Но декларативная цепочка — современный стиль для преобразований." },
  { topic: "старое и новое", q: "Какой вариант новее?", code: `// A
List<String> xs = Collections.unmodifiableList(Arrays.asList("a", "b"));
Map<String, Integer> m = new HashMap<>();
m.put("a", 1); m.put("b", 2);

// B
List<String> xs = List.of("a", "b");
Map<String, Integer> m = Map.of("a", 1, "b", 2);`, a: ["B — фабрики коллекций (Java 9): короче и сразу неизменяемые", "A — List.of устарел", "Одинаково", "B изменяемые"], why: "`List.of` не принимает null. `Map.of` — до 10 пар, дальше `Map.ofEntries`." },
  { topic: "старое и новое", q: "Какой вариант новее?", code: `// A
String json = "{\\n" +
    "  \\"title\\": \\"Type it\\",\\n" +
    "  \\"done\\": false\\n" +
    "}";

// B
String json = """
    {
      "title": "Type it",
      "done": false
    }
    """;`, a: ["B — текстовый блок (Java 15)", "A — текстовые блоки устарели", "B — это комментарий", "B работает только в тестах"], why: "Кавычки не экранируются, общий отступ срезается." },
  { topic: "старое и новое", q: "Какой вариант — современный подход к конкурентности для I/O-задач?", code: `// A
var pool = Executors.newFixedThreadPool(200);
for (var url : urls) pool.submit(() -> fetch(url));

// B
try (var ex = Executors.newVirtualThreadPerTaskExecutor()) {
    for (var url : urls) ex.submit(() -> fetch(url));
}`, a: ["B — виртуальные потоки (Java 21): поток на задачу без лимита в 200", "A — виртуальные потоки медленнее", "Одинаково", "B только для CPU-задач"], why: "Для CPU-вычислений пул по числу ядер остаётся правильным выбором." },
  { topic: "старое и новое", q: "Какой вариант новее?", code: `// A
Future<Long> f = pool.submit(() -> price(x));
long p = f.get();   // ждём
long total = p + tax(p);

// B
CompletableFuture.supplyAsync(() -> price(x), pool)
    .thenApply(p -> p + tax(p))
    .thenAccept(this::show);`, a: ["B — CompletableFuture (Java 8): цепочка без блокировки на get()", "A — CompletableFuture устарел", "Одинаково", "B синхронный"], why: "С виртуальными потоками блокирующий стиль A снова стал нормальным — дёшево ждать." },
  { topic: "старое и новое", q: "Какие коллекции — наследие Java 1.0?", code: `// A
Vector<Task> v; Hashtable<String, Task> h; Stack<Task> s;

// B
ArrayList<Task> l; ConcurrentHashMap<String, Task> m; ArrayDeque<Task> d;`, a: ["A — синхронизированы на каждом методе, медленные; B — их замена", "B — устарели", "Одинаковые", "A быстрее в многопоточности"], why: "Синхронизация каждого метода не делает составные операции атомарными, зато тормозит всё." },
  { topic: "старое и новое", q: "Какой вариант новее и почему?", code: `// A
public static final Config INSTANCE = new Config(); // ручной синглтон

// B
@Component
class Config { ... } // синглтон по скоупу контейнера`, a: ["B — синглтон обеспечивает DI-контейнер, класс можно подменить в тестах", "A — Spring устарел", "Одинаково", "B создаёт много экземпляров"], why: "Глобальное статическое состояние мешает тестам и скрывает зависимости." },
  { topic: "старое и новое", q: "Какой вариант — нынешний стандарт пакетов Spring Boot 3?", code: `// A
import javax.persistence.Entity;
import javax.validation.constraints.NotBlank;

// B
import jakarta.persistence.Entity;
import jakarta.validation.constraints.NotBlank;`, a: ["B — jakarta.*: Java EE переехала в Eclipse и сменила пространство имён", "A — jakarta устарел", "Можно смешивать", "Разницы нет"], why: "Boot 3 / Spring 6 требуют jakarta. Миграция 2 → 3 — в основном замена импортов." },
  { topic: "старое и новое", q: "Какой вариант новее?", code: `// A
@Configuration
public class Security extends WebSecurityConfigurerAdapter {
    @Override protected void configure(HttpSecurity http) { ... }
}

// B
@Bean
SecurityFilterChain api(HttpSecurity http) throws Exception {
    return http.authorizeHttpRequests(a -> a.anyRequest().authenticated()).build();
}`, a: ["B — бин SecurityFilterChain; адаптер удалён в Spring Security 6", "A — бины устарели", "Одинаково", "B только для WebFlux"], why: "Композиция бинов вместо наследования от базового класса." },
  { topic: "старое и новое", q: "Какой HTTP-клиент Spring — современный для синхронного кода?", code: `// A
restTemplate.getForObject(url, Rate.class);

// B
restClient.get().uri(url).retrieve().body(Rate.class);`, a: ["B — RestClient (Spring 6.1) с fluent API; RestTemplate в режиме поддержки", "A — RestClient устарел", "B реактивный", "Одинаково"], why: "Реактивный — WebClient. Декларативный — `@HttpExchange`-интерфейсы." },
  { topic: "старое и новое", q: "Какой вариант новее?", code: `// A — JUnit 4
@RunWith(SpringRunner.class)
public class T {
    @Test(expected = IllegalStateException.class)
    public void fails() { ... }
}

// B — JUnit 5
class T {
    @Test void fails() { assertThrows(IllegalStateException.class, () -> ...); }
}`, a: ["B — JUnit 5 (Jupiter): расширения вместо раннеров, assertThrows возвращает исключение", "A — JUnit 5 устарел", "Одинаково", "B не работает со Spring"], why: "Тестовые классы и методы в JUnit 5 могут быть package-private." },
  { topic: "старое и новое", q: "Какой вариант — современная регистрация автоконфигурации?", code: `// A — META-INF/spring.factories
org.springframework.boot.autoconfigure.EnableAutoConfiguration=com.x.MyAutoConfig

// B — META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports
com.x.MyAutoConfig`, a: ["B — с Boot 2.7, а в Boot 3 A для автоконфигураций больше не работает", "A — B устарел", "Оба равноправны в Boot 3", "Это не связано с автоконфигурацией"], why: "И класс помечают `@AutoConfiguration` вместо `@Configuration`." },
  { topic: "старое и новое", q: "Какой вариант современнее?", code: `// A
@Autowired private OrderRepo repo;

// B
private final OrderRepo repo;
OrderService(OrderRepo repo) { this.repo = repo; }`, a: ["B — внедрение через конструктор: final, явно, тестируемо без Spring", "A — конструкторы устарели", "Одинаково", "B требует @Autowired обязательно"], why: "С Spring 4.3 при единственном конструкторе `@Autowired` не нужен." },
  { topic: "старое и новое", q: "Какой вариант новее?", code: `// A
private static final ThreadLocal<User> CURRENT = new ThreadLocal<>();

// B
private static final ScopedValue<User> CURRENT = ScopedValue.newInstance();
ScopedValue.where(CURRENT, user).run(() -> handle(req));`, a: ["B — ScopedValue: неизменяемое значение на время вызова, дешёвое для виртуальных потоков", "A — ScopedValue устарел", "Одинаково", "B — глобальная переменная"], why: "Финализирован в Java 25. Не нужно помнить про `remove()`, нет утечек между задачами." },
  { topic: "старое и новое", q: "Какой вариант новее?", code: `// A
String s = String.format("%s: %d", name, n);

// B
String s = "%s: %d".formatted(name, n);`, a: ["B — метод экземпляра formatted (Java 15), то же самое короче", "A — formatted устарел", "B быстрее в 10 раз", "B не поддерживает %d"], why: "Мелочь, но читается слева направо." },
  { topic: "старое и новое", q: "Какой вариант новее и почему лучше?", code: `// A
@Override protected void finalize() { socket.close(); }

// B
try (var socket = open()) { ... }   // или java.lang.ref.Cleaner`, a: ["B — finalize deprecated: вызов не гарантирован, тормозит GC", "A — try-with-resources устарел", "Одинаково", "A вызывается сразу после выхода из блока"], why: "Ресурсы закрывают явно и детерминированно." },
  { topic: "старое и новое", q: "Какой вариант новее?", code: `// A
var it = tasks.iterator();
while (it.hasNext()) if (it.next().done()) it.remove();

// B
tasks.removeIf(Task::done);`, a: ["B — removeIf (Java 8)", "A — removeIf устарел", "B бросает ConcurrentModificationException", "Одинаково и по смыслу, и по версии"], why: "Тот же итератор внутри, но без ручного цикла." },
  { topic: "старое и новое", q: "Какой стиль — у современной Spring-конфигурации?", code: `// A — applicationContext.xml
<bean id="orderService" class="com.x.OrderService">
    <constructor-arg ref="orderRepo"/>
</bean>

// B
@Service
class OrderService { OrderService(OrderRepo repo) { ... } }`, a: ["B — аннотации и сканирование компонентов вместо XML", "A — аннотации устарели", "Одинаково", "B не поддерживает DI"], why: "XML ещё встречается в легаси, но новые проекты на Boot его не используют." },
  { topic: "старое и новое", q: "Какой вариант — современный подход к данным в Spring?", code: `// A
try (var c = ds.getConnection(); var ps = c.prepareStatement("select * from task where id = ?")) {
    ps.setLong(1, id);
    try (var rs = ps.executeQuery()) { ... }
}

// B
interface TaskRepo extends JpaRepository<Task, Long> {}
// или JdbcClient: jdbc.sql("select * from task where id = ?").param(id).query(Task.class).optional()`, a: ["B — Spring Data / JdbcClient убирают ручной JDBC-шаблон", "A — B устарел", "A безопаснее", "Одинаково"], why: "Сырой JDBC остаётся под капотом. `JdbcClient` — с Spring 6.1." },
  { topic: "старое и новое", q: "Какой вариант новее?", code: `// A
Map<String, List<Order>> m = new HashMap<>();
for (Order o : orders) {
    if (!m.containsKey(o.client())) m.put(o.client(), new ArrayList<>());
    m.get(o.client()).add(o);
}

// B
var m = orders.stream().collect(Collectors.groupingBy(Order::client));`, a: ["B — groupingBy (Java 8)", "A — groupingBy устарел", "A быстрее и новее", "B возвращает Set"], why: "Или `computeIfAbsent`, если нужен цикл." },
  { topic: "старое и новое", q: "Какой вариант — новее в Java 21?", code: `// A
var last = list.get(list.size() - 1);
var first = list.get(0);

// B
var last = list.getLast();
var first = list.getFirst();`, a: ["B — Sequenced Collections (Java 21)", "A — getLast устарел", "B только для LinkedList", "Одинаково"], why: "Ещё `reversed()`, `addFirst`, `addLast` у List, Deque и LinkedHashSet/Map." },
];

export default quiz;
