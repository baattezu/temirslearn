package dev.bank;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.ThreadLocalRandom;
import java.util.concurrent.TimeUnit;

public class Main {
    static final int ACCOUNTS = 10;
    static final long START_BALANCE = 1_000;
    static final int THREADS = 16;
    static final int TRANSFERS_PER_THREAD = 100_000;

    public static void main(String[] args) throws InterruptedException {
        List<Account> accounts = new ArrayList<>();
        for (int i = 0; i < ACCOUNTS; i++) {
            accounts.add(new Account(i, START_BALANCE));
        }
        Bank bank = new Bank(accounts);
        long expected = bank.total();

        ExecutorService pool = Executors.newFixedThreadPool(THREADS);
        long start = System.nanoTime();

        for (int t = 0; t < THREADS; t++) {
            pool.submit(() -> {
                ThreadLocalRandom rnd = ThreadLocalRandom.current();
                for (int i = 0; i < TRANSFERS_PER_THREAD; i++) {
                    int from = rnd.nextInt(ACCOUNTS);
                    int to = rnd.nextInt(ACCOUNTS - 1);
                    if (to >= from) to++;  // гарантированно другой счёт
                    bank.transfer(from, to, rnd.nextLong(1, 200));
                }
            });
        }

        pool.shutdown();
        if (!pool.awaitTermination(1, TimeUnit.MINUTES)) {
            System.out.println("deadlock? pool did not finish");
            System.exit(1);
        }

        long ms = (System.nanoTime() - start) / 1_000_000;
        long total = bank.total();
        System.out.printf("transfers: %,d ok, %,d rejected in %d ms%n", bank.transfers(), bank.rejected(), ms);
        System.out.printf("money: expected %,d, actual %,d -> %s%n", expected, total, expected == total ? "OK" : "LOST MONEY");
    }
}
