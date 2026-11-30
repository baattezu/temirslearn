import java.io.File

fun main() {
    val manager = TaskManager(File("data/tasks.tsv"))
    manager.load()

    while (true) {
        println("\n===== TASKFORGE =====")
        println("1. Add  2. List  3. Complete  4. Delete  0. Exit")
        print("Choose: ")
        val choice = readlnOrNull()?.trim() ?: break

        when (choice) {
            "1" -> {
                print("Title: ")
                val title = readln()
                print("Priority (low/medium/high): ")
                val input = readln().trim()
                val priority = Priority.entries.find { it.name.equals(input, ignoreCase = true) } ?: Priority.MEDIUM
                try {
                    val task = manager.add(title, priority)
                    println("Task #${task.id} created")
                } catch (e: IllegalArgumentException) {
                    println("Error: ${e.message}")
                }
            }
            "2" -> {
                val tasks = manager.all
                if (tasks.isEmpty()) println("No tasks found.")
                tasks.forEach { t ->
                    val mark = if (t.done) "x" else " "
                    println("[$mark] #${t.id} ${t.title} (${t.priority.name.lowercase()})")
                }
            }
            "3", "4" -> {
                print("Task ID: ")
                val id = readln().trim().toIntOrNull()
                val ok = id != null && if (choice == "3") manager.complete(id) else manager.delete(id)
                println(if (ok) "Done." else "Task not found.")
            }
            "0" -> break
            else -> println("Invalid option.")
        }
    }

    manager.save()
}
