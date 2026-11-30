import type { QuizItem } from "../../quiz";

const quiz: QuizItem[] = [
  { topic: "JUnit", q: "Чего не хватает, чтобы проверить, что код бросает исключение?", code: `var ex = ___(InsufficientFunds.class,
    () -> account.withdraw(500));
assertEquals("balance 100 < 500", ex.getMessage());`, a: ["assertThrows", "expectThrows", "assertException", "catchThrowable"], why: "JUnit 5 возвращает исключение — можно проверить сообщение и поля." },
  { topic: "JUnit", q: "Чего не хватает, чтобы прогнать тест на нескольких входах?", code: `@___
@CsvSource({"0, 0", "1, 1", "10, 55"})
void fib(int n, long expected) { assertEquals(expected, Fib.of(n)); }`, a: ["ParameterizedTest", "Test", "RepeatedTest", "TestFactory"], why: "Один тест, много строк данных — без копипасты." },
  { topic: "JUnit", q: "Чем `@BeforeEach` отличается от `@BeforeAll`?", a: ["`@BeforeEach` — перед каждым тестом, `@BeforeAll` — один раз на класс (static)", "Ничем", "`@BeforeAll` — перед каждым", "`@BeforeEach` — после теста"], why: "Каждый тест — новый экземпляр класса, поэтому `@BeforeAll` по умолчанию статический." },
  { topic: "Mockito", q: "Чего не хватает, чтобы мок вернул значение?", code: `when(repo.findById(1L)).___(Optional.of(task));`, a: ["thenReturn", "returns", "willReturn", "doReturn"], why: "BDD-стиль — `given(...).willReturn(...)`." },
  { topic: "Mockito", q: "Чего не хватает, чтобы проверить, что письмо отправлено ровно один раз?", code: `verify(mailer, ___(1)).send(any());`, a: ["times", "once", "count", "exactly"], why: "`never()`, `atLeastOnce()` — тоже варианты. Проверяй вызовы, только когда вызов и есть результат." },
  { topic: "Mockito", q: "Что такое ArgumentCaptor?", a: ["Перехватывает аргумент вызова мока, чтобы проверить его поля", "Генератор тестовых данных", "Мок для статических методов", "Аннотация для параметров"], why: "`verify(repo).save(captor.capture()); assertEquals(PAID, captor.getValue().status());`" },
  { topic: "Mockito", q: "Почему тест, в котором мокнуто всё, мало что проверяет?", a: ["Проверяется, что код вызывает моки как написано, а не что система работает", "Mockito медленный", "Моки не работают с final", "Это хороший тест"], why: "Мокают внешние границы: сеть, время, чужие сервисы. Свою логику — проверяют на настоящих объектах." },
  { topic: "интеграционные", q: "Чего не хватает, чтобы поднять настоящий Postgres на время теста?", code: `@Testcontainers
@SpringBootTest
class RepoIT {
    @Container @___
    static PostgreSQLContainer<?> pg = new PostgreSQLContainer<>("postgres:17");
}`, a: ["ServiceConnection", "Autowired", "MockBean", "Value"], why: "Spring Boot 3.1+ сам подставит URL, логин и пароль контейнера в DataSource." },
  { topic: "интеграционные", q: "Почему `@Transactional` на тесте может скрыть баг?", a: ["Тест откатывается без коммита — проверки при коммите и lazy-загрузка вне транзакции не происходят", "Транзакции в тестах запрещены", "Тест станет медленнее", "Ничего не скрывает"], why: "Например, LazyInitializationException в проде, которого нет в тесте." },
  { topic: "AssertJ", q: "Чего не хватает в fluent-проверке?", code: `assertThat(tasks)
    .extracting(Task::title)
    .___("Buy milk", "Type it");`, a: ["containsExactly", "equalsTo", "hasItems", "isEqual"], why: "`containsExactly` учитывает порядок, `containsExactlyInAnyOrder` — нет." },
];

export default quiz;
