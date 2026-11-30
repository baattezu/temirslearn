import type { QuizItem } from "../../quiz";

const quiz: QuizItem[] = [
  { topic: "Kotlin", q: "Чем `val` отличается от `var`?", a: ["`val` нельзя переприсвоить, `var` можно", "`val` — глобальная переменная", "`var` — константа времени компиляции", "Ничем"], why: "Как `final` в Java. Объект за `val` при этом может быть изменяемым." },
  { topic: "Kotlin", q: "Чего не хватает, чтобы безопасно взять длину nullable-строки?", code: `val n: Int? = name___length`, a: ["?.", "!!.", ".", "::"], why: "`?.` вернёт null, если `name` null. `!!` бросит NPE — «я уверен, что не null»." },
  { topic: "Kotlin", q: "Что выведет программа?", code: `val name: String? = null
println(name?.length ?: -1)`, a: ["-1", "null", "0", "NullPointerException"], why: "Элвис `?:` — значение по умолчанию, когда слева null." },
  { topic: "Kotlin", q: "Что выведет программа?", code: `val s = "kotlin"
println("\${s.length} letters in $s")`, a: ["6 letters in kotlin", "${s.length} letters in $s", "6 letters in s", "Ошибка"], why: "Строковые шаблоны: `$имя` или `${выражение}`." },
  { topic: "Kotlin", q: "Что выведет программа?", code: `data class Task(val id: Int, val title: String)
val a = Task(1, "x")
val b = a.copy(title = "y")
println(a == b)`, a: ["false", "true", "Ошибка компиляции", "null"], why: "data class сравнивает по полям; `copy` меняет title. `===` — сравнение ссылок." },
  { topic: "Kotlin", q: "Чего не хватает, чтобы `when` вернул значение?", code: `val label = ___ (priority) {
    Priority.HIGH -> "срочно"
    Priority.LOW -> "потом"
    else -> "обычно"
}`, a: ["when", "switch", "match", "case"], why: "`when` — выражение. По sealed-классу или enum без `else` проверяется полнота." },
  { topic: "Kotlin", q: "Что такое функция-расширение?", code: `fun String.isEmail() = contains("@") && contains(".")`, a: ["Функция, вызываемая как метод чужого класса: `\"a@b.c\".isEmail()`", "Наследование от String", "Переопределение метода String", "Аннотация"], why: "Класс не меняется — это статическая функция с удобным синтаксисом вызова." },
  { topic: "Kotlin", q: "Чем `listOf` отличается от `mutableListOf`?", a: ["`listOf` даёт read-only интерфейс List, `mutableListOf` — с add/remove", "Ничем", "`listOf` быстрее и изменяемый", "`mutableListOf` потокобезопасен"], why: "Read-only — это тип интерфейса, а не гарантия неизменности объекта." },
  { topic: "Kotlin", q: "Что выведет программа?", code: `val xs = listOf(3, 1, 2)
println(xs.sorted().map { it * 10 }.joinToString())`, a: ["10, 20, 30", "30, 10, 20", "[10, 20, 30]", "102030"], why: "`it` — имя единственного параметра лямбды. `joinToString` по умолчанию через \", \"." },
  { topic: "Kotlin", q: "Что делает `apply` в этом коде?", code: `val req = Request().apply {
    url = "/tasks"
    timeout = 5
}`, a: ["Настраивает объект с `this` внутри и возвращает сам объект", "Возвращает результат лямбды", "Создаёт копию", "Запускает в фоне"], why: "`let`/`run` возвращают результат лямбды, `apply`/`also` — сам объект." },
  { topic: "Kotlin", q: "Что такое `object` в Kotlin?", code: `object Registry { val items = mutableListOf<String>() }`, a: ["Синглтон, объявленный на уровне языка", "Анонимный класс всегда", "Тип Any", "Data class"], why: "Создаётся лениво и потокобезопасно при первом обращении." },
  { topic: "Kotlin", q: "Почему для Spring-классов в Kotlin нужен плагин `kotlin-spring` (allopen)?", a: ["Классы Kotlin final по умолчанию, а прокси Spring наследуется от них", "Kotlin не поддерживает аннотации", "Для null-safety", "Для корутин"], why: "Плагин открывает классы с `@Component`, `@Transactional` и т. п." },
  { topic: "Kotlin", q: "Чем корутина отличается от потока?", a: ["Корутина приостанавливается на `suspend`-точках, не занимая поток ОС", "Это поток с другим именем", "Корутины работают только на Android", "Корутина всегда быстрее CPU-вычислений"], why: "Тысячи корутин работают на нескольких потоках. Похожая идея — виртуальные потоки Java." },
  { topic: "Kotlin", q: "Чего не хватает, чтобы запустить два запроса конкурентно и дождаться обоих?", code: `coroutineScope {
    val a = ___ { fetch(x) }
    val b = ___ { fetch(y) }
    a.await() + b.await()
}`, a: ["async", "launch", "runBlocking", "thread"], why: "`async` возвращает Deferred с результатом, `launch` — Job без результата." },
];

export default quiz;
