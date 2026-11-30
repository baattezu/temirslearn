#include "thread_pool.hpp"

#include <chrono>
#include <cstdint>
#include <iostream>
#include <numeric>
#include <vector>

// Сумма квадратов на отрезке — «тяжёлая» работа для демонстрации.
uint64_t sumSquares(uint64_t from, uint64_t to) {
    uint64_t s = 0;
    for (uint64_t i = from; i < to; ++i) s += i * i % 7;
    return s;
}

template <typename F>
double timeIt(F&& f) {
    auto start = std::chrono::steady_clock::now();
    f();
    std::chrono::duration<double, std::milli> ms = std::chrono::steady_clock::now() - start;
    return ms.count();
}

int main() {
    const uint64_t N = 400'000'000;
    uint64_t single = 0;
    uint64_t parallel = 0;

    double t1 = timeIt([&] { single = sumSquares(0, N); });

    ThreadPool pool;
    double t2 = timeIt([&] {
        const uint64_t parts = 32;
        std::vector<std::future<uint64_t>> futures;
        for (uint64_t p = 0; p < parts; ++p) {
            futures.push_back(pool.submit(sumSquares, p * N / parts, (p + 1) * N / parts));
        }
        for (auto& f : futures) parallel += f.get();
    });

    std::cout << "threads:  " << std::thread::hardware_concurrency() << "\n";
    std::cout << "single:   " << single << " in " << t1 << " ms\n";
    std::cout << "pool:     " << parallel << " in " << t2 << " ms\n";
    std::cout << "speedup:  " << t1 / t2 << "x\n";
    return single == parallel ? 0 : 1;
}
