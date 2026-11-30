package dev.taskforge.http;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;

import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class TaskHandler implements HttpHandler {
    private static final Pattern ONE = Pattern.compile("^/tasks/(\\d+)(/done)?$");

    private final TaskStore store;

    public TaskHandler(TaskStore store) {
        this.store = store;
    }

    @Override
    public void handle(HttpExchange ex) throws IOException {
        String method = ex.getRequestMethod();
        String path = ex.getRequestURI().getPath();
        try {
            if (path.equals("/tasks") && method.equals("GET")) {
                send(ex, 200, Json.array(store.list().stream().map(Task::toJson).toList()));
                return;
            }
            if (path.equals("/tasks") && method.equals("POST")) {
                createTask(ex);
                return;
            }

            Matcher m = ONE.matcher(path);
            if (m.matches()) {
                int id = Integer.parseInt(m.group(1));
                boolean done = m.group(2) != null;
                if (done && method.equals("POST")) {
                    store.complete(id).ifPresentOrElse(
                            t -> sendQuietly(ex, 200, t.toJson()),
                            () -> sendQuietly(ex, 404, error("task not found")));
                    return;
                }
                if (!done && method.equals("DELETE")) {
                    if (store.delete(id)) send(ex, 204, null);
                    else send(ex, 404, error("task not found"));
                    return;
                }
            }
            send(ex, 404, error("no route " + method + " " + path));
        } catch (IllegalArgumentException | IndexOutOfBoundsException e) {
            send(ex, 400, error("bad request: " + e.getMessage()));
        }
    }

    private void createTask(HttpExchange ex) throws IOException {
        String body = new String(ex.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
        Map<String, String> json = Json.parseObject(body);
        String title = json.getOrDefault("title", "").strip();
        if (title.isEmpty()) {
            send(ex, 422, error("title is required"));
            return;
        }
        Task task = store.create(title);
        ex.getResponseHeaders().add("Location", "/tasks/" + task.id());
        send(ex, 201, task.toJson());
    }

    private static String error(String message) {
        return "{\"error\":" + Json.quote(message) + "}";
    }

    private void sendQuietly(HttpExchange ex, int status, String body) {
        try {
            send(ex, status, body);
        } catch (IOException e) {
            throw new RuntimeException(e);
        }
    }

    private static void send(HttpExchange ex, int status, String body) throws IOException {
        if (body == null) {
            ex.sendResponseHeaders(status, -1);
            ex.close();
            return;
        }
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().add("Content-Type", "application/json; charset=utf-8");
        ex.sendResponseHeaders(status, bytes.length);
        try (OutputStream out = ex.getResponseBody()) {
            out.write(bytes);
        }
    }
}
