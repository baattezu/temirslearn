package dev.taskforge.api;

import dev.taskforge.api.TaskDtos.CreateTask;
import dev.taskforge.api.TaskDtos.TaskView;
import dev.taskforge.api.TaskDtos.UpdateTask;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class TaskService {
    private final TaskRepository repository;

    public TaskService(TaskRepository repository) {
        this.repository = repository;
    }

    public List<TaskView> list(Boolean completed) {
        List<Task> tasks = completed == null
                ? repository.findAllByOrderByIdAsc()
                : repository.findByCompletedOrderByPriorityDescIdAsc(completed);
        return tasks.stream().map(TaskView::of).toList();
    }

    public TaskView get(long id) {
        return TaskView.of(find(id));
    }

    @Transactional
    public TaskView create(CreateTask req) {
        Priority priority = req.priority() == null ? Priority.MEDIUM : req.priority();
        Task saved = repository.save(new Task(req.title().strip(), req.description(), priority));
        return TaskView.of(saved);
    }

    @Transactional
    public TaskView update(long id, UpdateTask req) {
        Task task = find(id);
        task.rename(req.title().strip(), req.description());
        // save не нужен: сущность managed, dirty checking запишет изменения при коммите
        return TaskView.of(task);
    }

    @Transactional
    public TaskView complete(long id) {
        Task task = find(id);
        task.complete();
        return TaskView.of(task);
    }

    @Transactional
    public void delete(long id) {
        repository.delete(find(id));
    }

    private Task find(long id) {
        return repository.findById(id).orElseThrow(() -> new TaskNotFoundException(id));
    }
}
