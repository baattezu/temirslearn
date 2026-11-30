#pragma once

#include <optional>
#include <string>
#include <string_view>
#include <unordered_map>
#include <vector>

// Хранилище ключ-значение и разбор команд протокола.
// Одна команда = одна строка: SET key value | GET key | DEL key | KEYS | PING
class Store {
public:
    void set(std::string key, std::string value);
    std::optional<std::string> get(const std::string& key) const;
    bool del(const std::string& key);
    std::vector<std::string> keys() const;

    // Выполнить строку-команду и вернуть ответ (с переводом строки в конце).
    std::string execute(std::string_view line);

private:
    std::unordered_map<std::string, std::string> data_;
};
