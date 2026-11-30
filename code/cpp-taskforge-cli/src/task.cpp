#include "task.hpp"

std::string_view toString(Priority p) {
    switch (p) {
        case Priority::Low:
            return "low";
        case Priority::Medium:
            return "medium";
        case Priority::High:
            return "high";
    }
    return "medium";
}

std::optional<Priority> parsePriority(std::string_view s) {
    if (s == "low") return Priority::Low;
    if (s == "medium") return Priority::Medium;
    if (s == "high") return Priority::High;
    return std::nullopt;
}
