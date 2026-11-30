package dev.taskforge;

import java.io.IOException;
import java.nio.file.Path;
import java.util.Scanner;

public class Main {

    public static void main(String[] args) throws IOException {
        TaskManager manager = new TaskManager(Path.of("data", "tasks.txt"));
        manager.load();

        Scanner in = new Scanner(System.in);
        boolean running = true;

        while (running) {
            System.out.println();
            System.out.println("===== TASKFORGE =====");
            System.out.println("1. Add task");
            System.out.println("2. List tasks");
            System.out.println("3. Complete task");
            System.out.println("4. Delete task");
            System.out.println("0. Exit");
            System.out.print("Choose: ");

            if (!in.hasNextLine()) break;
            String choice = in.nextLine().trim();

            switch (choice) {
                case "1" -> {
                    System.out.print("Title: ");
                    String title = in.nextLine();
                    System.out.print("Description: ");
                    String description = in.nextLine();
                    Task task = manager.add(title, description);
                    System.out.println("Task #" + task.id() + " created!");
                }
                case "2" -> printTasks(manager);
                case "3" -> {
                    int id = readId(in);
                    System.out.println(manager.complete(id) ? "Task completed!" : "Task not found.");
                }
                case "4" -> {
                    int id = readId(in);
                    System.out.println(manager.delete(id) ? "Task deleted!" : "Task not found.");
                }
                case "0" -> running = false;
                default -> System.out.println("Invalid option.");
            }
        }

        manager.save();
    }

    private static void printTasks(TaskManager manager) {
        if (manager.all().isEmpty()) {
            System.out.println("No tasks found.");
            return;
        }
        for (Task task : manager.all()) {
            System.out.printf("%n[%d] %s%n", task.id(), task.title());
            System.out.println("Description: " + task.description());
            System.out.println("Status: " + (task.completed() ? "Done" : "Pending"));
        }
    }

    private static int readId(Scanner in) {
        System.out.print("Task ID: ");
        try {
            return Integer.parseInt(in.nextLine().trim());
        } catch (NumberFormatException e) {
            return -1;
        }
    }
}
