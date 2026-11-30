package dev.taskforge.api;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class TaskDtos {
    private TaskDtos() {}

    public record CreateTask(
            @NotBlank @Size(max = 200) String title,
            @Size(max = 2000) String description,
            Priority priority) {}

    public record UpdateTask(
            @NotBlank @Size(max = 200) String title,
            @Size(max = 2000) String description) {}

    public record TaskView(
            Long id,
            String title,
            String description,
            Priority priority,
            boolean completed,
            Instant createdAt) {

        static TaskView of(Task t) {
            return new TaskView(t.getId(), t.getTitle(), t.getDescription(),
                    t.getPriority(), t.isCompleted(), t.getCreatedAt());
        }
    }
}
