#include "lru_cache.hpp"

#include <cassert>
#include <iostream>
#include <string>

void testEvictsLeastRecent() {
    LruCache<int, std::string> cache(2);
    cache.put(1, "one");
    cache.put(2, "two");
    assert(cache.get(1) == "one");  // теперь 1 свежее, чем 2

    cache.put(3, "three");          // вытесняет 2
    assert(!cache.get(2).has_value());
    assert(cache.get(1) == "one");
    assert(cache.get(3) == "three");
    assert(cache.size() == 2);
}

void testUpdateMovesToFront() {
    LruCache<std::string, int> cache(2);
    cache.put("a", 1);
    cache.put("b", 2);
    cache.put("a", 10);             // обновление делает "a" свежим
    cache.put("c", 3);              // вытесняет "b"
    assert(cache.get("a") == 10);
    assert(!cache.get("b"));
}

void testZeroCapacity() {
    LruCache<int, int> cache(0);
    cache.put(1, 1);
    assert(cache.size() == 0);
    assert(!cache.get(1));
}

void testCounters() {
    LruCache<int, int> cache(1);
    cache.put(1, 1);
    cache.get(1);
    cache.get(2);
    assert(cache.hits() == 1);
    assert(cache.misses() == 1);
}

int main() {
    testEvictsLeastRecent();
    testUpdateMovesToFront();
    testZeroCapacity();
    testCounters();
    std::cout << "all tests passed\n";
}
