package dev.taskforge;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class TaskManager {
    private final Path file;
    private final List<Task> tasks = new ArrayList<>();
    private int nextId = 1;

    public TaskManager(Path file) {
        this.file = file;
    }

    public Task add(String title, String description) {
        Task task = new Task(nextId++, title, description, false);
        tasks.add(task);
        return task;
    }

    public List<Task> all() {
        return List.copyOf(tasks);
    }

    public boolean complete(int id) {
        Optional<Integer> index = indexOf(id);
        index.ifPresent(i -> tasks.set(i, tasks.get(i).complete()));
        return index.isPresent();
    }

    public boolean delete(int id) {
        return tasks.removeIf(t -> t.id() == id);
    }

    private Optional<Integer> indexOf(int id) {
        for (int i = 0; i < tasks.size(); i++) {
            if (tasks.get(i).id() == id) {
                return Optional.of(i);
            }
        }
        return Optional.empty();
    }

    public void save() throws IOException {
        Files.createDirectories(file.getParent());
        List<String> lines = tasks.stream().map(Task::toLine).toList();
        Files.write(file, lines);
    }

    public void load() throws IOException {
        if (!Files.exists(file)) {
            return;
        }
        tasks.clear();
        for (String line : Files.readAllLines(file)) {
            if (line.isBlank()) continue;
            Task task = Task.fromLine(line);
            tasks.add(task);
            nextId = Math.max(nextId, task.id() + 1);
        }
    }
}
