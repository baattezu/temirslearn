package dev.taskforge;

public record Task(int id, String title, String description, boolean completed) {

    public Task complete() {
        return new Task(id, title, description, true);
    }

    public String toLine() {
        return id + "|" + completed + "|" + title + "|" + description;
    }

    public static Task fromLine(String line) {
        String[] parts = line.split("\\|", 4);
        if (parts.length != 4) {
            throw new IllegalArgumentException("broken line: " + line);
        }
        return new Task(
                Integer.parseInt(parts[0]),
                parts[2],
                parts[3],
                Boolean.parseBoolean(parts[1]));
    }
}
