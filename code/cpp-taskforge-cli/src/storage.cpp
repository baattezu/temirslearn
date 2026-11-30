#include "storage.hpp"

#include <fstream>
#include <sstream>
#include <stdexcept>

namespace {

// Табы и переводы строк внутри названия экранируем, чтобы строка файла = одна задача.
std::string escape(const std::string& s) {
    std::string out;
    for (char c : s) {
        switch (c) {
            case '\\': out += "\\\\"; break;
            case '\t': out += "\\t"; break;
            case '\n': out += "\\n"; break;
            default: out += c;
        }
    }
    return out;
}

std::string unescape(const std::string& s) {
    std::string out;
    for (size_t i = 0; i < s.size(); ++i) {
        if (s[i] == '\\' && i + 1 < s.size()) {
            char next = s[++i];
            out += next == 't' ? '\t' : next == 'n' ? '\n' : next;
        } else {
            out += s[i];
        }
    }
    return out;
}

std::vector<std::string> split(const std::string& line, char sep) {
    std::vector<std::string> parts;
    std::stringstream ss(line);
    std::string part;
    while (std::getline(ss, part, sep)) {
        parts.push_back(part);
    }
    return parts;
}

}  // namespace

FileStorage::FileStorage(std::filesystem::path path) : path_(std::move(path)) {}

std::vector<Task> FileStorage::load() {
    std::vector<Task> tasks;
    std::ifstream in(path_);
    if (!in) return tasks;

    std::string line;
    int lineNo = 0;
    while (std::getline(in, line)) {
        ++lineNo;
        auto parts = split(line, '\t');
        if (parts.size() != 4) {
            throw std::runtime_error("broken line " + std::to_string(lineNo) + " in " + path_.string());
        }

        Task t;
        t.id = std::stoi(parts[0]);
        t.done = parts[1] == "1";
        t.priority = parsePriority(parts[2]).value_or(Priority::Medium);
        t.title = unescape(parts[3]);
        tasks.push_back(std::move(t));
    }
    return tasks;
}

void FileStorage::save(const std::vector<Task>& tasks) {
    if (path_.has_parent_path()) {
        std::filesystem::create_directories(path_.parent_path());
    }

    // Пишем во временный файл и подменяем — так файл не останется полузаписанным.
    auto tmp = path_;
    tmp += ".tmp";
    {
        std::ofstream out(tmp, std::ios::trunc);
        if (!out) throw std::runtime_error("cannot write " + tmp.string());
        for (const auto& t : tasks) {
            out << t.id << '\t' << (t.done ? 1 : 0) << '\t'
                << toString(t.priority) << '\t' << escape(t.title) << '\n';
        }
    }
    std::filesystem::rename(tmp, path_);
}
