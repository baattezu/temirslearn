// Набор кода: настоящие проекты, которые перепечатываешь руками.
// Исходники лежат в /code/<id>/ как обычные файлы — их можно собрать и запустить
// (каждый проект проверен компилятором). Здесь только порядок файлов и подписи.

export type CodeLang = "cpp" | "java" | "kotlin" | "go" | "python" | "typescript" | "c" | "rust";

export interface CodeFile {
  path: string;
  /** одна строка: что здесь запомнить — не лекция */
  note?: string;
}

export interface CodeProject {
  id: string;
  lang: CodeLang;
  title: string;
  summary: string;
  /** 1 — разминка, 2 — проект, 3 — жёстко */
  level: 1 | 2 | 3;
  /** серия, которую переписываем на разных языках */
  series?: "taskforge";
  files: CodeFile[];
  run: string[];
  /** что проверить после запуска */
  check?: string;
}

export const LANG_LABEL: Record<CodeLang, string> = {
  cpp: "C++",
  java: "Java",
  kotlin: "Kotlin",
  go: "Go",
  python: "Python",
  typescript: "TypeScript",
  c: "C",
  rust: "Rust",
};

/** трек в каталоге — ссылка «теория по языку» */
export const LANG_TRACK: Partial<Record<CodeLang, string>> = {
  cpp: "cpp",
  java: "java",
  kotlin: "java",
  python: "python",
  typescript: "web",
  c: "c",
};

export const LEVEL_LABEL = { 1: "разминка", 2: "проект", 3: "жёстко" } as const;

export const CODE_PROJECTS: CodeProject[] = [
  // ── C++ ──
  {
    id: "cpp-taskforge",
    lang: "cpp",
    series: "taskforge",
    title: "TaskForge — консольный MVP",
    summary: "struct, class, vector, find_if, лямбда, файлы. Тот самый 30-минутный TaskForge.",
    level: 1,
    files: [
      { path: "include/Task.hpp", note: "#pragma once и struct — данные без поведения" },
      { path: "include/TaskManager.hpp", note: "Объявление класса: private-поля, public-методы, const после метода" },
      { path: "src/TaskManager.cpp", note: "TaskManager:: — определение методов вне класса; const Task& — без копии" },
      { path: "src/main.cpp", note: "Меню в цикле, cin.ignore после >> перед getline" },
      { path: "CMakeLists.txt" },
    ],
    run: ["cmake -S . -B build", "cmake --build build", "./build/taskforge"],
    check: "Добавь две задачи, выйди через 0, запусти снова — задачи на месте в data/tasks.txt.",
  },
  {
    id: "cpp-taskforge-cli",
    lang: "cpp",
    series: "taskforge",
    title: "TaskForge — CLI на современном C++",
    summary: "enum class, optional, unique_ptr, виртуальный интерфейс, ranges, исключения, атомарная запись файла.",
    level: 2,
    files: [
      { path: "include/task.hpp", note: "enum class + optional как «может не быть значения»" },
      { path: "src/task.cpp", note: "switch по enum class и string_view без аллокаций" },
      { path: "include/storage.hpp", note: "Абстрактный класс: = 0, virtual-деструктор, override" },
      { path: "src/storage.cpp", note: "Анонимный namespace, экранирование, запись во .tmp и rename" },
      { path: "include/repository.hpp", note: "Репозиторий владеет хранилищем через unique_ptr" },
      { path: "src/repository.cpp", note: "ranges::find по проекции &Task::id, erase_if из C++20" },
      { path: "src/main.cpp", note: "span над argv, разбор флагов, коды выхода" },
      { path: "CMakeLists.txt" },
    ],
    run: ["cmake -S . -B build", "cmake --build build", './build/tf add "Read the CMake docs" -p high', "./build/tf list --all"],
    check: "tf done 1, tf list --all — задача внизу с [x]; tf rm 99 печатает ошибку и возвращает код 1.",
  },
  {
    id: "cpp-lru",
    lang: "cpp",
    title: "LRU-кэш на шаблонах",
    summary: "template, list + unordered_map, splice за O(1), тесты на assert.",
    level: 2,
    files: [
      { path: "lru_cache.hpp", note: "typename перед зависимым типом; splice двигает узел без копий" },
      { path: "test.cpp", note: "Каждый тест — функция; assert падает с номером строки" },
    ],
    run: ["c++ -std=c++20 -Wall -Wextra test.cpp -o test", "./test"],
    check: "all tests passed. Потом сломай вытеснение и посмотри, какой assert упадёт.",
  },
  {
    id: "cpp-threadpool",
    lang: "cpp",
    title: "Пул потоков",
    summary: "thread, mutex, condition_variable, packaged_task, future, variadic templates.",
    level: 3,
    files: [
      { path: "thread_pool.hpp", note: "wait с предикатом против ложных пробуждений; задачу выполняем вне лока" },
      { path: "main.cpp", note: "Режем работу на части, собираем future.get()" },
      { path: "CMakeLists.txt", note: "Threads::Threads и -O2 — замеры без оптимизаций врут" },
    ],
    run: ["cmake -S . -B build -DCMAKE_BUILD_TYPE=Release", "cmake --build build", "./build/pool"],
    check: "Суммы совпадают, speedup примерно равен числу ядер.",
  },
  {
    id: "cpp-kvstore",
    lang: "cpp",
    title: "Мини-Redis на сокетах",
    summary: "POSIX-сокеты, poll(), буфер на соединение, свой протокол, RAII для файловых дескрипторов.",
    level: 3,
    files: [
      { path: "store.hpp" },
      { path: "store.cpp", note: "insert_or_assign, structured bindings, разбор команды через istringstream" },
      { path: "server.hpp", note: "Копирование запрещено: = delete — сервер владеет сокетом" },
      { path: "server.cpp", note: "socket → bind → listen → poll → accept/recv; TCP режет команды как хочет" },
      { path: "main.cpp" },
      { path: "CMakeLists.txt" },
    ],
    run: ["cmake -S . -B build", "cmake --build build", "./build/kv 6380", "nc 127.0.0.1 6380   # во втором терминале"],
    check: "SET name Temir, GET name, KEYS. Подключись двумя nc сразу — оба обслуживаются одним потоком.",
  },

  // ── Java ──
  {
    id: "java-taskforge",
    lang: "java",
    series: "taskforge",
    title: "TaskForge — консоль на Java",
    summary: "record, List, Optional, Files, switch со стрелками. Тот же TaskForge, что на C++.",
    level: 1,
    files: [
      { path: "src/main/java/dev/taskforge/Task.java", note: "record неизменяем — «изменить» значит вернуть новый" },
      { path: "src/main/java/dev/taskforge/TaskManager.java", note: "removeIf, List.copyOf, Files.readAllLines" },
      { path: "src/main/java/dev/taskforge/Main.java", note: "Scanner.nextLine везде — никаких nextInt и висящих \\n" },
    ],
    run: ["javac -d out $(find src -name '*.java')", "java -cp out dev.taskforge.Main"],
    check: "Добавь задачу, выйди, запусти снова — она в data/tasks.txt.",
  },
  {
    id: "java-taskforge-http",
    lang: "java",
    series: "taskforge",
    title: "TaskForge — REST без фреймворков",
    summary: "HttpServer из JDK, ручной JSON, ConcurrentHashMap, AtomicInteger, пул потоков. То, что Spring прячет.",
    level: 2,
    files: [
      { path: "src/main/java/dev/taskforge/http/Task.java" },
      { path: "src/main/java/dev/taskforge/http/Json.java", note: "Экранирование строк и крошечный парсер — индекс бежит по строке" },
      { path: "src/main/java/dev/taskforge/http/TaskStore.java", note: "computeIfPresent атомарен по ключу" },
      { path: "src/main/java/dev/taskforge/http/TaskHandler.java", note: "Маршрутизация руками: метод + путь + regex" },
      { path: "src/main/java/dev/taskforge/http/Main.java", note: "Executor для сервера и shutdown hook" },
    ],
    run: [
      "javac -d out $(find src -name '*.java')",
      "java -cp out dev.taskforge.http.Main 8080",
      `curl -X POST localhost:8080/tasks -d '{"title":"Ship it"}'`,
      "curl localhost:8080/tasks",
    ],
    check: "POST пустого title даёт 422, мусор в теле — 400, POST /tasks/1/done — 200.",
  },
  {
    id: "java-taskforge-spring",
    lang: "java",
    series: "taskforge",
    title: "TaskForge — Spring Boot + JPA",
    summary: "Контроллер, сервис, репозиторий, DTO на record, валидация, ProblemDetail, @Transactional, MockMvc-тест.",
    level: 2,
    files: [
      { path: "pom.xml", note: "parent задаёт версии, стартеры тянут всё остальное" },
      { path: "src/main/resources/application.properties", note: "open-in-view=false — ленивые связи не утекают в контроллер" },
      { path: "src/main/java/dev/taskforge/api/TaskForgeApplication.java" },
      { path: "src/main/java/dev/taskforge/api/Priority.java" },
      { path: "src/main/java/dev/taskforge/api/Task.java", note: "Сущность: protected-конструктор для JPA, @Version — оптимистичная блокировка" },
      { path: "src/main/java/dev/taskforge/api/TaskRepository.java", note: "Запрос из имени метода" },
      { path: "src/main/java/dev/taskforge/api/TaskDtos.java", note: "Наружу — DTO, не сущность" },
      { path: "src/main/java/dev/taskforge/api/TaskNotFoundException.java" },
      { path: "src/main/java/dev/taskforge/api/TaskService.java", note: "readOnly по умолчанию, запись помечаем отдельно; save не нужен — dirty checking" },
      { path: "src/main/java/dev/taskforge/api/TaskController.java", note: "201 + Location на создание, 204 на удаление" },
      { path: "src/main/java/dev/taskforge/api/ApiErrors.java", note: "Ошибки в одном месте, формат RFC 7807" },
      { path: "src/test/java/dev/taskforge/api/TaskControllerTest.java", note: "MockMvc + jsonPath, H2 в памяти" },
    ],
    run: ["mvn test", "mvn spring-boot:run", `curl -X POST localhost:8080/api/tasks -H 'content-type: application/json' -d '{"title":"Learn JPA"}'`],
    check: "Три теста зелёные. В логе видны SQL-запросы — посмотри, какой UPDATE делает complete без save.",
  },
  {
    id: "java-bank",
    lang: "java",
    title: "Банк без потерянных денег",
    summary: "ReentrantLock, порядок захвата против deadlock, ExecutorService, LongAdder, проверка инварианта.",
    level: 3,
    files: [
      { path: "src/main/java/dev/bank/InsufficientFundsException.java" },
      { path: "src/main/java/dev/bank/Account.java", note: "Баланс трогаем только под локом счёта" },
      { path: "src/main/java/dev/bank/Bank.java", note: "Локи всегда по возрастанию id; unlock в finally" },
      { path: "src/main/java/dev/bank/Main.java", note: "16 потоков, 1,6 млн переводов, сумма должна сойтись" },
    ],
    run: ["javac -d out $(find src -name '*.java')", "java -cp out dev.bank.Main"],
    check: "money: ... -> OK. Потом убери упорядочивание локов и посмотри, как пул не завершится.",
  },

  // ── Kotlin ──
  {
    id: "kotlin-taskforge",
    lang: "kotlin",
    series: "taskforge",
    title: "TaskForge на Kotlin",
    summary: "data class, copy, companion object, when, null-безопасность, require, коллекции.",
    level: 1,
    files: [
      { path: "src/Task.kt", note: "?: return null — элвис как ранний выход" },
      { path: "src/TaskManager.kt", note: "compareBy().thenByDescending — сортировка в одну строку" },
      { path: "src/Main.kt", note: "readlnOrNull и when со списком веток" },
    ],
    run: ["kotlinc src/*.kt -include-runtime -d taskforge.jar", "java -jar taskforge.jar"],
  },

  // ── Go ──
  {
    id: "go-taskforge",
    lang: "go",
    series: "taskforge",
    title: "TaskForge на Go",
    summary: "Пакеты, struct-теги, ошибки как значения, errors.Is, %w, slices, JSON.",
    level: 1,
    files: [
      { path: "go.mod" },
      { path: "task/task.go", note: "Экспорт — заглавной буквой; ошибка — последнее возвращаемое значение" },
      { path: "main.go", note: "switch без break, fmt.Errorf с %w оборачивает ошибку" },
    ],
    run: ["go build -o taskforge .", "./taskforge add Buy milk", "./taskforge list"],
  },
  {
    id: "go-kvstore",
    lang: "go",
    title: "KV-сервер с горутинами",
    summary: "net.Listen, горутина на соединение, RWMutex, TTL, select + ticker, graceful shutdown.",
    level: 3,
    files: [
      { path: "go.mod" },
      { path: "store.go", note: "RLock для чтения, Lock для записи; janitor в select" },
      { path: "main.go", note: "signal.NotifyContext и WaitGroup — дождаться клиентов при Ctrl+C" },
    ],
    run: ["go run . 127.0.0.1:6379", "nc 127.0.0.1 6379   # во втором терминале"],
    check: "SET a 1 EX 2, подожди 3 секунды, GET a → $nil.",
  },

  // ── Python ──
  {
    id: "python-taskforge",
    lang: "python",
    series: "taskforge",
    title: "TaskForge на Python",
    summary: "dataclass, Enum, type hints, pathlib, argparse с подкомандами, своё исключение.",
    level: 1,
    files: [
      { path: "taskforge/models.py", note: "field(default_factory=...) — не общий изменяемый дефолт" },
      { path: "taskforge/store.py", note: "max(..., default=0) и сортировка по кортежу" },
      { path: "taskforge/__main__.py", note: "python -m taskforge запускает этот файл" },
    ],
    run: ["python3 -m taskforge add Learn asyncio -p high", "python3 -m taskforge list -a"],
  },
  {
    id: "python-chat",
    lang: "python",
    title: "Чат на asyncio",
    summary: "async/await, StreamReader/Writer, gather, моржовый оператор, один поток — много клиентов.",
    level: 2,
    files: [{ path: "chat.py", note: "await drain — обратное давление; gather(return_exceptions=True)" }],
    run: ["python3 chat.py", "nc 127.0.0.1 8888   # в двух других терминалах"],
    check: "Два клиента видят сообщения друг друга, /who показывает обоих.",
  },

  // ── TypeScript ──
  {
    id: "ts-taskforge",
    lang: "typescript",
    series: "taskforge",
    title: "TaskForge API на Node + TypeScript",
    summary: "node:http без Express, union-типы, Pick/Partial, async/await, свой класс ошибки.",
    level: 2,
    files: [
      { path: "package.json" },
      { path: "src/types.ts", note: "Pick & Partial — тип входа из типа сущности" },
      { path: "src/store.ts", note: "ENOENT — первый запуск, не ошибка" },
      { path: "src/server.ts", note: "for await по телу запроса; одна точка обработки ошибок" },
    ],
    run: ["node src/server.ts   # Node 23+ запускает .ts сам", `curl -X POST localhost:3000/tasks -d '{"title":"Type it"}'`, "curl localhost:3000/tasks"],
  },

  // ── C ──
  {
    id: "c-taskforge",
    lang: "c",
    series: "taskforge",
    title: "TaskForge на чистом C",
    summary: "struct, malloc/realloc, указатели, memmove, fgets/sscanf, ASan.",
    level: 2,
    files: [
      { path: "tasks.h", note: "Include guard и динамический массив: items, len, cap" },
      { path: "tasks.c", note: "realloc вдвое, memmove для удаления, %n в sscanf" },
      { path: "main.c", note: "strtol с проверкой end — atoi не говорит об ошибке" },
      { path: "Makefile", note: "Отступ в Makefile — только таб" },
    ],
    run: ["make asan", "./taskforge"],
    check: "Под ASan добавь 20 задач и удали из середины — никаких ошибок памяти.",
  },

  // ── Rust ──
  {
    id: "rust-taskforge",
    lang: "rust",
    series: "taskforge",
    title: "TaskForge на Rust",
    summary: "enum и match, Result и ?, свой тип ошибки, FromStr/Display, модули, iter_mut().find.",
    level: 2,
    files: [
      { path: "Cargo.toml" },
      { path: "src/task.rs", note: "impl FromStr + impl From<io::Error> — тогда ? сам конвертирует ошибки" },
      { path: "src/store.rs", note: "collect::<Result<Vec<_>, _>>() — первая ошибка останавливает разбор" },
      { path: "src/main.rs", note: "Box<dyn Error> и downcast_ref — узнать, какая именно ошибка" },
    ],
    run: ["cargo run -- add Learn ownership -p high", "cargo run -- list -a", "cargo run -- rm 9   # ошибка, код выхода 1"],
    check: "Добавь задачу с табом в названии, перезапусти list — название цело, файл data/tasks.tsv не поехал.",
  },
  {
    id: "rust-wordfreq",
    lang: "rust",
    title: "Частотный словарь",
    summary: "Времена жизни, срезы &str без копий, итераторы, HashMap::entry, библиотека + бинарь, #[test].",
    level: 2,
    files: [
      { path: "Cargo.toml" },
      { path: "src/lib.rs", note: "impl Iterator<Item = &'a str> + 'a — итератор живёт, пока жив текст" },
      { path: "src/main.rs", note: "unwrap_or_else с process::exit; {word:<width$} — ширина из переменной" },
    ],
    run: ["cargo test", "cat src/*.rs | cargo run -- -n 8", "cargo run -- src/lib.rs -f text"],
  },
  {
    id: "rust-threadpool",
    lang: "rust",
    title: "Пул потоков с нуля",
    summary: "Arc<Mutex<Receiver>>, mpsc, Box<dyn FnOnce + Send>, Drop как graceful shutdown, атомики.",
    level: 3,
    files: [
      { path: "Cargo.toml" },
      { path: "src/pool.rs", note: "Send + 'static на замыкании; drop(sender) закрывает канал — воркеры выходят" },
      { path: "src/main.rs", note: "Блок { let pool = …; } — пул дропается и ждёт потоки на закрывающей скобке" },
    ],
    run: ["cargo run --release"],
    check: "Число простых в один поток и в пуле совпадает, ускорение близко к числу ядер.",
  },
  {
    id: "rust-kvstore",
    lang: "rust",
    title: "KV-сервер на потоках",
    summary: "TcpListener, поток на клиента, Arc<RwLock<HashMap>>, TTL на Instant, match по срезам, let-else.",
    level: 3,
    files: [
      { path: "Cargo.toml" },
      { path: "src/command.rs", note: "match (name, args) с образцами [key, value] — арность проверяет компилятор" },
      { path: "src/store.rs", note: "read() для чтения, write() для записи; entry().and_modify().or_insert_with()" },
      { path: "src/main.rs", note: "try_clone — один сокет на чтение и запись; уборщик в отдельном потоке" },
    ],
    run: ["cargo run --release", "nc 127.0.0.1 6380   # во втором терминале"],
    check: "SET a 1 EX 2, подожди 3 секунды, GET a → $nil; INCR на строке → -ERR.",
  },
];

export const codeProjectById = (id: string) => CODE_PROJECTS.find((p) => p.id === id);
export const CODE_LANGS = [...new Set(CODE_PROJECTS.map((p) => p.lang))];
