package dev.bank;

public class InsufficientFundsException extends RuntimeException {

    public InsufficientFundsException(int account, long amount, long balance) {
        super("account " + account + ": need " + amount + ", have " + balance);
    }
}
