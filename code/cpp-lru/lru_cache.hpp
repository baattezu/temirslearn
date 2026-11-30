#pragma once

#include <cstddef>
#include <list>
#include <optional>
#include <unordered_map>
#include <utility>

// LRU-кэш: список хранит порядок использования, хеш-таблица — быстрый доступ к узлу.
// get и put — O(1).
template <typename K, typename V>
class LruCache {
public:
    explicit LruCache(size_t capacity) : capacity_(capacity) {}

    std::optional<V> get(const K& key) {
        auto it = index_.find(key);
        if (it == index_.end()) {
            ++misses_;
            return std::nullopt;
        }
        ++hits_;
        // splice переносит узел в начало без копирования и без аллокаций
        order_.splice(order_.begin(), order_, it->second);
        return it->second->second;
    }

    void put(const K& key, V value) {
        if (capacity_ == 0) return;

        if (auto it = index_.find(key); it != index_.end()) {
            it->second->second = std::move(value);
            order_.splice(order_.begin(), order_, it->second);
            return;
        }

        if (order_.size() == capacity_) {
            index_.erase(order_.back().first);
            order_.pop_back();
        }
        order_.emplace_front(key, std::move(value));
        index_[key] = order_.begin();
    }

    size_t size() const { return order_.size(); }
    size_t hits() const { return hits_; }
    size_t misses() const { return misses_; }

private:
    using Node = std::pair<K, V>;

    size_t capacity_;
    std::list<Node> order_;  // front — самый свежий
    std::unordered_map<K, typename std::list<Node>::iterator> index_;
    size_t hits_ = 0;
    size_t misses_ = 0;
};
