package dev.bank;

import java.util.List;
import java.util.concurrent.atomic.LongAdder;

public class Bank {
    private final List<Account> accounts;
    private final LongAdder transfers = new LongAdder();
    private final LongAdder rejected = new LongAdder();

    public Bank(List<Account> accounts) {
        this.accounts = List.copyOf(accounts);
    }

    public Account account(int id) {
        return accounts.get(id);
    }

    /**
     * Блокируем оба счёта всегда в одном порядке — по id.
     * Если A→B берёт lock(A), lock(B), а B→A берёт lock(B), lock(A), будет deadlock.
     */
    public void transfer(int fromId, int toId, long amount) {
        if (fromId == toId || amount <= 0) {
            throw new IllegalArgumentException("bad transfer");
        }
        Account from = account(fromId);
        Account to = account(toId);
        Account first = fromId < toId ? from : to;
        Account second = fromId < toId ? to : from;

        first.lock.lock();
        try {
            second.lock.lock();
            try {
                from.withdraw(amount);
                to.deposit(amount);
                transfers.increment();
            } finally {
                second.lock.unlock();
            }
        } catch (InsufficientFundsException e) {
            rejected.increment();
        } finally {
            first.lock.unlock();
        }
    }

    /** Сумма по всем счетам. Берём все локи по порядку — получаем согласованный снимок. */
    public long total() {
        accounts.forEach(a -> a.lock.lock());
        try {
            return accounts.stream().mapToLong(Account::balance).sum();
        } finally {
            accounts.forEach(a -> a.lock.unlock());
        }
    }

    public long transfers() {
        return transfers.sum();
    }

    public long rejected() {
        return rejected.sum();
    }
}
