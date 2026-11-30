mod pool;

use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::Arc;
use std::thread;
use std::time::Instant;

use pool::ThreadPool;

fn is_prime(n: u64) -> bool {
    if n < 2 {
        return false;
    }
    (2..).take_while(|d| d * d <= n).all(|d| !n.is_multiple_of(d))
}

fn count_primes(from: u64, to: u64) -> usize {
    (from..to).filter(|&n| is_prime(n)).count()
}

fn main() {
    const LIMIT: u64 = 3_000_000;
    let threads = thread::available_parallelism().map_or(4, |n| n.get());

    let start = Instant::now();
    let single = count_primes(0, LIMIT);
    let single_time = start.elapsed();
    println!("1 thread:   {single} primes in {single_time:?}");

    let start = Instant::now();
    let done = Arc::new(AtomicUsize::new(0));
    let total: usize = {
        let pool = ThreadPool::new(threads);
        let chunk = LIMIT / 64;

        let results: Vec<_> = (0..64)
            .map(|i| {
                let done = Arc::clone(&done);
                let (from, to) = (i * chunk, if i == 63 { LIMIT } else { (i + 1) * chunk });
                pool.submit(move || {
                    let n = count_primes(from, to);
                    done.fetch_add(1, Ordering::Relaxed);
                    n
                })
            })
            .collect();

        results.into_iter().map(|rx| rx.recv().unwrap()).sum()
    }; // здесь pool дропается и дожидается потоков
    let pool_time = start.elapsed();

    println!("{threads} threads: {total} primes in {pool_time:?}");
    println!("chunks done: {}", done.load(Ordering::Relaxed));
    println!("speedup: {:.1}x", single_time.as_secs_f64() / pool_time.as_secs_f64());
    assert_eq!(single, total);
}
