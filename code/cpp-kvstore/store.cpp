#include "store.hpp"

#include <algorithm>
#include <cctype>
#include <sstream>

void Store::set(std::string key, std::string value) {
    data_.insert_or_assign(std::move(key), std::move(value));
}

std::optional<std::string> Store::get(const std::string& key) const {
    auto it = data_.find(key);
    if (it == data_.end()) return std::nullopt;
    return it->second;
}

bool Store::del(const std::string& key) { return data_.erase(key) > 0; }

std::vector<std::string> Store::keys() const {
    std::vector<std::string> out;
    out.reserve(data_.size());
    for (const auto& [k, v] : data_) out.push_back(k);
    std::sort(out.begin(), out.end());
    return out;
}

std::string Store::execute(std::string_view line) {
    std::istringstream in{std::string(line)};
    std::string cmd, key;
    in >> cmd >> key;
    std::transform(cmd.begin(), cmd.end(), cmd.begin(),
                   [](unsigned char c) { return std::toupper(c); });

    if (cmd == "PING") return "+PONG\n";

    if (cmd == "SET" && !key.empty()) {
        std::string value;
        std::getline(in >> std::ws, value);
        set(key, value);
        return "+OK\n";
    }
    if (cmd == "GET" && !key.empty()) {
        auto v = get(key);
        return v ? "$" + *v + "\n" : "$nil\n";
    }
    if (cmd == "DEL" && !key.empty()) {
        return del(key) ? ":1\n" : ":0\n";
    }
    if (cmd == "KEYS") {
        std::string out = "*" + std::to_string(data_.size()) + "\n";
        for (const auto& k : keys()) out += k + "\n";
        return out;
    }
    return "-ERR unknown command\n";
}
