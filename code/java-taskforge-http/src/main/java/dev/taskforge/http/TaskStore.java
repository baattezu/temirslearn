package dev.taskforge.http;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/** Потокобезопасное хранилище: HttpServer вызывает нас из нескольких потоков. */
public class TaskStore {
    private final Map<Integer, Task> tasks = new ConcurrentHashMap<>();
    private final AtomicInteger nextId = new AtomicInteger(1);

    public Task create(String title) {
        int id = nextId.getAndIncrement();
        Task task = new Task(id, title, false, Instant.now());
        tasks.put(id, task);
        return task;
    }

    public List<Task> list() {
        return tasks.values().stream()
                .sorted(Comparator.comparingInt(Task::id))
                .toList();
    }

    public Optional<Task> complete(int id) {
        // computeIfPresent атомарен для ключа: два параллельных PATCH не потеряют обновление
        return Optional.ofNullable(tasks.computeIfPresent(id, (k, t) -> t.markDone()));
    }

    public boolean delete(int id) {
        return tasks.remove(id) != null;
    }
}
