package dev.taskforge.api;

public class TaskNotFoundException extends RuntimeException {

    public TaskNotFoundException(long id) {
        super("task " + id + " not found");
    }
}
