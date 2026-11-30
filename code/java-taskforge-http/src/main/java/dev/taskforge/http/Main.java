package dev.taskforge.http;

import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class Main {

    public static void main(String[] args) throws IOException {
        int port = args.length > 0 ? Integer.parseInt(args[0]) : 8080;

        HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);
        server.createContext("/tasks", new TaskHandler(new TaskStore()));

        ExecutorService pool = Executors.newFixedThreadPool(8);
        server.setExecutor(pool);

        Runtime.getRuntime().addShutdownHook(new Thread(() -> {
            server.stop(1);
            pool.shutdown();
            System.out.println("bye");
        }));

        server.start();
        System.out.println("TaskForge API on http://localhost:" + port + "/tasks");
    }
}
