import java.io.File

class TaskManager(private val file: File) {
    private val tasks = mutableListOf<Task>()
    private var nextId = 1

    val all: List<Task> get() = tasks.sortedWith(compareBy<Task> { it.done }.thenByDescending { it.priority }.thenBy { it.id })

    fun add(title: String, priority: Priority): Task {
        require(title.isNotBlank()) { "title is empty" }
        val task = Task(nextId++, title.trim(), priority)
        tasks += task
        return task
    }

    fun complete(id: Int): Boolean {
        val index = tasks.indexOfFirst { it.id == id }
        if (index == -1) return false
        tasks[index] = tasks[index].copy(done = true)
        return true
    }

    fun delete(id: Int): Boolean = tasks.removeIf { it.id == id }

    fun load() {
        if (!file.exists()) return
        tasks.clear()
        file.readLines().mapNotNullTo(tasks) { Task.fromLine(it) }
        nextId = (tasks.maxOfOrNull { it.id } ?: 0) + 1
    }

    fun save() {
        file.parentFile?.mkdirs()
        file.writeText(tasks.joinToString("\n", postfix = "\n") { it.toLine() })
    }
}
