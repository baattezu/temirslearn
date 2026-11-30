#include "repository.hpp"

#include <cstdlib>
#include <iostream>
#include <span>
#include <string>
#include <vector>

namespace {

void usage() {
    std::cerr << "usage:\n"
                 "  tf add <title...> [-p low|medium|high]\n"
                 "  tf list [--all]\n"
                 "  tf done <id>\n"
                 "  tf rm <id>\n";
}

int parseId(const std::string& s) {
    size_t pos = 0;
    int id = std::stoi(s, &pos);
    if (pos != s.size() || id <= 0) throw std::invalid_argument("bad id: " + s);
    return id;
}

int run(std::span<char*> args) {
    if (args.empty()) {
        usage();
        return 2;
    }

    const char* env = std::getenv("TF_FILE");
    TaskRepository repo(std::make_unique<FileStorage>(env ? env : "data/tasks.tsv"));
    std::string cmd = args[0];

    if (cmd == "add") {
        std::string title;
        Priority prio = Priority::Medium;
        for (size_t i = 1; i < args.size(); ++i) {
            std::string a = args[i];
            if (a == "-p" && i + 1 < args.size()) {
                auto p = parsePriority(args[++i]);
                if (!p) throw std::invalid_argument("priority must be low, medium or high");
                prio = *p;
            } else {
                if (!title.empty()) title += ' ';
                title += a;
            }
        }
        const Task& t = repo.add(title, prio);
        repo.flush();
        std::cout << "added #" << t.id << "\n";
    } else if (cmd == "list") {
        bool all = args.size() > 1 && std::string(args[1]) == "--all";
        auto tasks = repo.list(all);
        if (tasks.empty()) std::cout << "nothing to do\n";
        for (const auto& t : tasks) {
            std::cout << (t.done ? "[x] " : "[ ] ") << "#" << t.id << "  "
                      << t.title << "  (" << toString(t.priority) << ")\n";
        }
    } else if ((cmd == "done" || cmd == "rm") && args.size() == 2) {
        int id = parseId(args[1]);
        bool ok = cmd == "done" ? repo.complete(id) : repo.remove(id);
        if (!ok) {
            std::cerr << "task #" << id << " not found\n";
            return 1;
        }
        repo.flush();
        std::cout << (cmd == "done" ? "done #" : "removed #") << id << "\n";
    } else {
        usage();
        return 2;
    }
    return 0;
}

}  // namespace

int main(int argc, char** argv) {
    try {
        return run(std::span(argv + 1, argc - 1));
    } catch (const std::exception& e) {
        std::cerr << "error: " << e.what() << "\n";
        return 1;
    }
}
