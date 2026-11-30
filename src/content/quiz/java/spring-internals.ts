import type { QuizItem } from "../../quiz";

const quiz: QuizItem[] = [
  { topic: "жизненный цикл бина", pic: "bean-lifecycle", mark: "definition", q: "Что подсвечено — первое, что Spring узнаёт о бине?", a: ["BeanDefinition — описание: класс, скоуп, зависимости, ещё без объекта", "Готовый объект", "Прокси", "Конфиг YAML"], why: "Сначала контекст собирает все определения, и только потом создаёт объекты." },
  { topic: "жизненный цикл бина", pic: "bean-lifecycle", mark: "instantiate", q: "Почему в подсвеченном шаге уже могут быть доступны зависимости?", a: ["При внедрении через конструктор они приходят прямо в аргументы", "Spring внедряет их до конструктора", "Никогда не доступны", "Через static"], why: "С полевым внедрением в конструкторе поля ещё null — ещё один довод за конструктор." },
  { topic: "жизненный цикл бина", pic: "bean-lifecycle", mark: "init", q: "Когда безопасно использовать внедрённые поля для инициализации (прогреть кэш)?", a: ["В подсвеченном @PostConstruct — все зависимости уже на месте", "В конструкторе при полевом внедрении", "В static-блоке", "В main"], why: "Альтернатива — `InitializingBean.afterPropertiesSet()` или `@Bean(initMethod=...)`." },
  { topic: "жизненный цикл бина", pic: "bean-lifecycle", mark: "bppafter", q: "Что Spring делает на подсвеченном шаге для бинов с `@Transactional`?", a: ["BeanPostProcessor подменяет бин прокси", "Удаляет бин", "Открывает транзакцию сразу", "Копирует бин"], why: "Поэтому в контейнере лежит прокси, а не твой объект. Так же работают `@Async`, `@Cacheable`." },
  { topic: "жизненный цикл бина", pic: "bean-lifecycle", mark: "destroy", q: "Когда вызывается подсвеченный метод?", a: ["При закрытии контекста — у singleton-бинов", "После каждого запроса", "Никогда", "При GC"], why: "У prototype-бинов Spring не управляет уничтожением — это делает тот, кто взял бин." },
  { topic: "жизненный цикл бина", pic: "bean-lifecycle", mark: "aware", q: "Что дают интерфейсы `*Aware` (ApplicationContextAware и т. п.)?", a: ["Доступ бина к инфраструктуре контейнера — без нужды лучше не использовать", "Ускоряют бин", "Делают бин потокобезопасным", "Включают логирование"], why: "Чаще всего нужное можно просто внедрить в конструктор." },
  { topic: "контейнер", q: "Чем BeanFactoryPostProcessor отличается от BeanPostProcessor?", a: ["BFPP меняет определения бинов до их создания, BPP обрабатывает уже созданные объекты", "Ничем", "BPP работает раньше", "BFPP создаёт прокси"], why: "Подстановка `${...}` в определения — работа BFPP." },
  { topic: "контейнер", q: "Что выведет программа?", code: `@Configuration
class Cfg {
    @Bean A a() { return new A(b()); }
    @Bean B b() { System.out.println("new B"); return new B(); }
}`, a: ["«new B» один раз — @Configuration проксируется, и b() возвращает бин из контекста", "«new B» дважды", "Ни разу", "Ошибка"], why: "С `@Configuration(proxyBeanMethods = false)` (lite-режим) было бы дважды." },
  { topic: "контейнер", q: "Что будет, если в singleton внедрить бин со скоупом request без прокси?", a: ["Ошибка при старте (нет активного запроса) или навсегда один экземпляр", "Каждый запрос получит свой", "Spring сам разберётся без настроек", "Ничего"], why: "Нужен scoped proxy: `@RequestScope` его включает — прокси ищет нужный экземпляр при каждом вызове." },
  { topic: "контейнер", q: "Чего не хватает, чтобы получать новый prototype-бин при каждом вызове из singleton?", code: `@Service
class Reports {
    private final ___<ReportBuilder> builders;
    Report make() { return builders.getObject().build(); }
}`, a: ["ObjectProvider", "Optional", "Supplier только", "List"], why: "Внедрённый напрямую prototype создастся один раз — при создании singleton." },
  { topic: "контейнер", q: "Как внедрить все реализации интерфейса сразу?", code: `PaymentRouter(___<PaymentGateway> gateways) { ... }`, a: ["List", "Set только", "Array нельзя", "Optional"], why: "Spring соберёт все бины типа, порядок — `@Order`. Ещё можно `Map<String, PaymentGateway>` по именам." },
  { topic: "автоконфигурация", q: "Почему твой бин DataSource «побеждает» автоконфигурацию Boot?", code: `@AutoConfiguration
class DataSourceAutoConfiguration {
    @Bean @___
    DataSource dataSource(...) { ... }
}`, a: ["ConditionalOnMissingBean", "Primary", "Lazy", "Order"], why: "Автоконфигурация отступает, если пользователь объявил свой бин." },
  { topic: "автоконфигурация", q: "Как увидеть, почему автоконфигурация сработала или нет?", a: ["Запустить с `--debug` — Conditions Evaluation Report", "Читать исходники Boot", "Никак", "`mvn dependency:tree`"], why: "Или `/actuator/conditions`." },
  { topic: "автоконфигурация", q: "Что включает `spring-boot-starter-web`?", a: ["Spring MVC, встроенный Tomcat, Jackson и их автоконфигурацию", "Только Tomcat", "Только Spring Security", "Базу данных"], why: "Стартер — набор согласованных зависимостей; поведение даёт автоконфигурация." },
  { topic: "конфигурация", q: "Что перебьёт `server.port` из application.yml?", a: ["Переменная окружения SERVER_PORT", "Значение в application.properties внутри jar", "Ничего", "Аннотация @Value"], why: "Порядок источников: аргументы командной строки, env, внешние файлы выше упакованных." },
  { topic: "конфигурация", q: "Чем `@Profile(\"!prod\")` полезен?", a: ["Бин создаётся во всех профилях, кроме prod — например, фейковый платёжный шлюз", "Удаляет prod-профиль", "Синтаксическая ошибка", "Отключает логи"], why: "В тестах и локально — заглушки, в проде — настоящие адаптеры." },
  { topic: "AOP", q: "Чего не хватает в аспекте замера времени?", code: `@Around("@annotation(Timed)")
Object time(ProceedingJoinPoint pjp) throws Throwable {
    long t = System.nanoTime();
    try { return pjp.___(); }
    finally { log.info("took {} ns", System.nanoTime() - t); }
}`, a: ["proceed", "invoke", "call", "execute"], why: "Без `proceed()` исходный метод не вызовется вовсе." },
  { topic: "AOP", q: "Почему `@Async` на методе не делает его асинхронным?", code: `@Service class Mailer {
    void sendAll() { users.forEach(this::send); }
    @Async void send(User u) { ... }
}`, a: ["Вызов через this обходит прокси — плюс нужен @EnableAsync", "@Async работает только на интерфейсах", "Методы void нельзя", "Он асинхронный"], why: "Та же история, что с `@Transactional`." },
  { topic: "события", q: "Чем `@TransactionalEventListener` отличается от `@EventListener`?", a: ["Срабатывает после коммита транзакции (по умолчанию AFTER_COMMIT), а не сразу", "Ничем", "Работает в другой JVM", "Откатывает транзакцию"], why: "Письмо «заказ оплачен» не уйдёт, если транзакция потом откатится." },
  { topic: "MVC", q: "Чем фильтр (Filter) отличается от HandlerInterceptor?", a: ["Фильтр — уровень Servlet до DispatcherServlet, интерцептор — внутри Spring MVC и знает про handler", "Ничем", "Интерцептор работает раньше", "Фильтры только для статики"], why: "Spring Security — цепочка фильтров, поэтому срабатывает до контроллеров." },
  { topic: "MVC", q: "Чего не хватает, чтобы вернуть 404 из обработчика исключений?", code: `@RestControllerAdvice
class Errors {
    @ExceptionHandler(OrderNotFound.class)
    ProblemDetail notFound(OrderNotFound e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.___, e.getMessage());
    }
}`, a: ["NOT_FOUND", "BAD_REQUEST", "GONE", "NO_CONTENT"], why: "ProblemDetail — стандарт RFC 9457 для ошибок API." },
  { topic: "MVC", q: "В каком потоке выполняется контроллер Spring MVC по умолчанию?", a: ["В потоке из пула Tomcat — один поток на запрос", "В event loop", "В main", "В новом потоке на каждый вызов метода"], why: "С `spring.threads.virtual.enabled=true` (Boot 3.2+) — в виртуальном потоке." },
  { topic: "MVC", q: "Когда выбирать WebFlux вместо MVC?", a: ["Когда нужен полностью неблокирующий стек и потоковые ответы, а вся цепочка реактивная", "Всегда — он новее", "Для JPA", "Для простого CRUD"], why: "С виртуальными потоками у MVC пропала главная причина уходить в реактив ради масштаба I/O." },
  { topic: "транзакции", q: "Что выведет — откатится ли запись аудита?", code: `@Transactional
void pay(Order o) {
    audit.log(o);          // @Transactional(propagation = REQUIRES_NEW)
    throw new RuntimeException("bank down");
}`, a: ["Аудит сохранится, а pay откатится — у аудита своя транзакция", "Откатится всё", "Ничего не сохранится и аудит тоже", "Ошибка компиляции"], why: "Если `audit` — отдельный бин. Внутренний вызов через this прокси бы обошёл." },
  { topic: "транзакции", q: "Что произойдёт?", code: `@Transactional
void outer() {
    try { inner.fail(); }          // @Transactional, бросает RuntimeException
    catch (RuntimeException e) { } // проглотили
}`, a: ["UnexpectedRollbackException при коммите — внутренний метод пометил общую транзакцию rollback-only", "Всё закоммитится", "Откатится только inner", "Ничего"], why: "REQUIRED делит одну транзакцию: «поймал и продолжил» не отменяет пометку." },
  { topic: "Security", q: "Что такое SecurityContextHolder?", a: ["Хранилище текущей аутентификации, по умолчанию в ThreadLocal", "Таблица пользователей", "Фильтр CORS", "Конфигурация паролей"], why: "Поэтому при ручном переходе в другой поток контекст теряется." },
  { topic: "Security", q: "Чего не хватает, чтобы разрешить метод только админам?", code: `@___("hasRole('ADMIN')")
void deleteUser(long id) { ... }`, a: ["PreAuthorize", "Secured", "RolesAllowed", "Authorize"], why: "Нужно `@EnableMethodSecurity`. Работает тоже через прокси." },
  { topic: "Boot", q: "Что делает Spring Boot при `SpringApplication.run`?", a: ["Создаёт контекст, применяет автоконфигурацию, поднимает встроенный сервер и вызывает runners", "Только запускает Tomcat", "Компилирует код", "Создаёт базу"], why: "`CommandLineRunner` / `ApplicationRunner` — код после полного старта." },
  { topic: "Boot", q: "Зачем graceful shutdown (`server.shutdown=graceful`)?", a: ["При остановке перестать принимать новые запросы и дождаться текущих", "Ускорить старт", "Сохранить логи", "Отключить health"], why: "В Kubernetes вместе с preStop и readiness — без 502 при деплое." },
];

export default quiz;
