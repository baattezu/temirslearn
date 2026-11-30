package dev.bank;

import java.util.concurrent.locks.ReentrantLock;

public class Account {
    private final int id;
    private long balance;
    final ReentrantLock lock = new ReentrantLock();

    public Account(int id, long balance) {
        this.id = id;
        this.balance = balance;
    }

    public int id() {
        return id;
    }

    // Вызывать только под lock.
    long balance() {
        return balance;
    }

    void withdraw(long amount) {
        if (amount > balance) {
            throw new InsufficientFundsException(id, amount, balance);
        }
        balance -= amount;
    }

    void deposit(long amount) {
        balance += amount;
    }
}
