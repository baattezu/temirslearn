enum class Priority { LOW, MEDIUM, HIGH }

data class Task(
    val id: Int,
    val title: String,
    val priority: Priority = Priority.MEDIUM,
    val done: Boolean = false,
) {
    fun toLine(): String = listOf(id, done, priority, title).joinToString("\t")

    companion object {
        fun fromLine(line: String): Task? {
            val parts = line.split("\t", limit = 4)
            if (parts.size != 4) return null
            return Task(
                id = parts[0].toIntOrNull() ?: return null,
                done = parts[1].toBoolean(),
                priority = runCatching { Priority.valueOf(parts[2]) }.getOrDefault(Priority.MEDIUM),
                title = parts[3],
            )
        }
    }
}
