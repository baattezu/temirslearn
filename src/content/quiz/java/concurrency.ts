import type { QuizItem } from "../../quiz";

const quiz: QuizItem[] = [
  { topic: "состояния потока", pic: "thread-states", mark: "new", q: "В каком состоянии поток сразу после `new Thread(r)`?", a: ["NEW", "RUNNABLE", "WAITING", "BLOCKED"], why: "Поток ещё не запущен. Второй `start()` на одном объекте бросит `IllegalThreadStateException`." },
  { topic: "состояния потока", pic: "thread-states", mark: "blocked", q: "В каком состоянии поток, ждущий вход в `synchronized`-блок, занятый другим?", a: ["BLOCKED", "WAITING", "TIMED_WAITING", "RUNNABLE"], why: "BLOCKED — только ожидание монитора. Ожидание `ReentrantLock` выглядит как WAITING (park)." },
  { topic: "состояния потока", pic: "thread-states", mark: "waiting", q: "В каком состоянии поток после `otherThread.join()` без таймаута?", a: ["WAITING", "BLOCKED", "TIMED_WAITING", "TERMINATED"], why: "Ждёт без срока, пока другой поток не завершится." },
  { topic: "состояния потока", pic: "thread-states", mark: "timed", q: "В каком состоянии поток во время `Thread.sleep(1000)`?", a: ["TIMED_WAITING", "WAITING", "BLOCKED", "RUNNABLE"], why: "Ожидание со сроком. `sleep` не отпускает мониторы, в отличие от `wait`." },
  { topic: "состояния потока", pic: "thread-states", mark: "runnable", q: "Поток читает из сокета и ждёт данных. Какое состояние покажет jstack?", a: ["RUNNABLE", "WAITING", "BLOCKED", "TIMED_WAITING"], why: "Блокирующий нативный ввод-вывод для JVM выглядит как RUNNABLE — не путай с «работает на CPU»." },
  { topic: "основы", q: "Что выведет программа (чаще всего)?", code: `int[] count = {0};
Runnable inc = () -> { for (int i = 0; i < 100_000; i++) count[0]++; };
var t1 = new Thread(inc); var t2 = new Thread(inc);
t1.start(); t2.start(); t1.join(); t2.join();
System.out.println(count[0]);`, a: ["Число меньше 200000", "Ровно 200000", "100000", "Исключение"], why: "`count++` — чтение, сложение, запись. Потоки перетирают друг друга. Нужен `AtomicInteger`, `LongAdder` или блокировка." },
  { topic: "основы", q: "Чем `run()` отличается от `start()`?", a: ["`start()` создаёт новый поток, `run()` просто вызывает метод в текущем", "Ничем", "`run()` запускает поток в фоне", "`start()` ждёт завершения"], why: "Классическая ошибка: `t.run()` — никакой параллельности." },
  { topic: "synchronized", q: "Чего не хватает, чтобы метод выполнялся одним потоком за раз?", code: `public ___ void transfer(Account to, long amount) {
    this.balance -= amount;
    to.balance += amount;
}`, a: ["synchronized", "volatile", "static", "atomic"], why: "Метод захватывает монитор `this`. Но для перевода между двумя счетами одного монитора мало — нужны оба, в одном порядке." },
  { topic: "synchronized", q: "Чем `wait()` отличается от `sleep()`?", a: ["`wait()` отпускает монитор и ждёт `notify`, `sleep()` монитор держит", "Ничем", "`sleep()` отпускает монитор", "`wait()` работает без synchronized"], why: "`wait` вызывают только внутри synchronized и всегда в цикле `while (!условие)` — бывают ложные пробуждения." },
  { topic: "дедлок", q: "Почему это может зависнуть навсегда?", code: `// поток 1: transfer(a, b)     // поток 2: transfer(b, a)
synchronized (from) {
    synchronized (to) {
        move(from, to);
    }
}`, a: ["Потоки захватят мониторы в разном порядке и будут ждать друг друга", "synchronized нельзя вкладывать", "Из-за volatile", "Не зависнет"], why: "Лечение — единый порядок: сначала счёт с меньшим id." },
  { topic: "Lock", q: "Чего не хватает, чтобы блокировка точно освободилась?", code: `lock.lock();
try {
    balance -= amount;
} ___ {
    lock.unlock();
}`, a: ["finally", "catch", "else", "after"], why: "Исключение в теле не должно оставить замок закрытым навсегда." },
  { topic: "Lock", q: "Что умеет ReentrantLock, чего нет у synchronized?", a: ["`tryLock` с таймаутом, прерываемое ожидание, честную очередь", "Блокировку нескольких объектов сразу", "Работу без потоков", "Автоматическое освобождение без unlock"], why: "Зато synchronized проще и снимается сам. Берут Lock, когда нужны его возможности." },
  { topic: "Lock", q: "Когда выгоден ReadWriteLock?", a: ["Чтений намного больше, чем записей: читатели не мешают друг другу", "Записей больше, чем чтений", "Всегда", "Только для файлов"], why: "Писатель всё ещё исключителен. При частых записях выигрыша нет." },
  { topic: "атомики", q: "Чего не хватает для потокобезопасного счётчика?", code: `private final AtomicLong count = new AtomicLong();

void hit() { count.___(); }`, a: ["incrementAndGet", "increment", "set(count + 1)", "add"], why: "Атомики работают через CAS — без блокировок. Для очень горячих счётчиков — `LongAdder`." },
  { topic: "атомики", q: "Что такое CAS?", a: ["Атомарная инструкция «сравни с ожидаемым и запиши, если совпало»", "Блокировка таблицы", "Тип кэша", "Сборщик мусора"], why: "Если не совпало — кто-то успел раньше, повторяем в цикле. Основа атомиков и lock-free структур." },
  { topic: "атомики", q: "Почему LongAdder быстрее AtomicLong при сильной конкуренции?", a: ["Распределяет счёт по ячейкам для разных потоков и суммирует при чтении", "Использует synchronized", "Не гарантирует точный результат", "Работает на GPU"], why: "Меньше потоков дерутся за одну кэш-линию. Чтение `sum()` дороже." },
  { topic: "пулы", pic: "executor", mark: "queue", q: "Чем опасна подсвеченная часть у `newFixedThreadPool`?", a: ["Очередь неограниченная — при перегрузке задачи копятся до OutOfMemoryError", "Она теряет задачи", "Она медленная", "Она сортирует задачи"], why: "В проде пул создают через `ThreadPoolExecutor` с ограниченной очередью и политикой отказа." },
  { topic: "пулы", pic: "executor", mark: "future", q: "Что возвращает `submit` и как из него взять результат?", a: ["`Future` — результат через `get()`, который ждёт завершения", "Сам результат", "Поток Thread", "Ничего"], why: "`get()` блокирует; бери с таймаутом. Исключение задачи придёт как `ExecutionException`." },
  { topic: "пулы", pic: "executor", mark: "workers", q: "Почему пул выгоднее, чем `new Thread()` на каждую задачу?", a: ["Потоки создаются один раз и переиспользуются, а их число ограничено", "Пулы не используют потоки", "Задачи выполняются быстрее процессором", "Пулы не требуют памяти"], why: "Поток ОС дорогой: стек, создание, переключение. Тысяча потоков на тысячу запросов кладёт сервер." },
  { topic: "пулы", q: "Что будет, если не вызвать `shutdown()` у пула в `main`?", a: ["Программа может не завершиться — рабочие потоки не демоны", "Пул сам закроется", "Задачи потеряются", "Исключение"], why: "С Java 19 `ExecutorService` — `AutoCloseable`, удобно в try-with-resources." },
  { topic: "CompletableFuture", q: "Чего не хватает, чтобы выполнить два запроса параллельно и сложить?", code: `var a = CompletableFuture.supplyAsync(() -> price(x));
var b = CompletableFuture.supplyAsync(() -> price(y));
var sum = a.___(b, Long::sum).join();`, a: ["thenCombine", "thenApply", "thenCompose", "allOf"], why: "`thenApply` — преобразовать один результат, `thenCompose` — цепочка асинхронных, `thenCombine` — свести два." },
  { topic: "CompletableFuture", q: "Где выполняется `supplyAsync(task)` без своего executor?", a: ["В общем ForkJoinPool.commonPool()", "В текущем потоке", "В новом потоке каждый раз", "В виртуальном потоке"], why: "Блокирующие вызовы в commonPool душат весь процесс — передавай свой executor." },
  { topic: "коллекции", q: "Чем ConcurrentHashMap лучше `Collections.synchronizedMap`?", a: ["Блокирует не всю карту, а отдельные корзины — читатели почти не ждут", "Ничем", "Он однопоточный", "Он хранит порядок"], why: "И атомарные операции: `compute`, `merge`, `putIfAbsent` — без внешних блокировок." },
  { topic: "коллекции", q: "Почему это гонка даже с ConcurrentHashMap?", code: `if (!map.containsKey(k)) {
    map.put(k, load(k));
}`, a: ["Проверка и вставка — две отдельные операции, между ними вклинится другой поток", "ConcurrentHashMap не потокобезопасна", "containsKey медленный", "Гонки нет"], why: "Атомарно: `map.computeIfAbsent(k, this::load)`." },
  { topic: "коллекции", q: "Какая очередь подходит для схемы «производитель — потребитель»?", a: ["BlockingQueue: `put` ждёт места, `take` ждёт элемента", "ArrayList", "HashMap", "PriorityQueue без блокировок"], why: "`ArrayBlockingQueue` с ограничением даёт обратное давление производителю." },
  { topic: "синхронизаторы", q: "Чего не хватает, чтобы дождаться трёх воркеров?", code: `var done = new CountDownLatch(3);
// каждый воркер в конце: done.countDown();
done.___();`, a: ["await", "join", "wait", "countUp"], why: "CountDownLatch одноразовый. Многоразовый барьер — `CyclicBarrier`, ограничение числа доступов — `Semaphore`." },
  { topic: "ThreadLocal", q: "Чем опасен ThreadLocal в пуле потоков?", a: ["Значение переживёт задачу и достанется следующей на том же потоке, если не вызвать remove", "Он медленный", "Он общий для всех потоков", "Его нельзя использовать в пулах"], why: "Утечки данных между запросами и памяти. Чисти в finally." },
];

export default quiz;
