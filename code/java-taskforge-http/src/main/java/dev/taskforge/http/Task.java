package dev.taskforge.http;

import java.time.Instant;

public record Task(int id, String title, boolean done, Instant createdAt) {

    public Task markDone() {
        return new Task(id, title, true, createdAt);
    }

    public String toJson() {
        return "{\"id\":" + id
                + ",\"title\":" + Json.quote(title)
                + ",\"done\":" + done
                + ",\"createdAt\":" + Json.quote(createdAt.toString()) + "}";
    }
}
