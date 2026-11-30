#pragma once

#include <optional>
#include <string>
#include <string_view>

enum class Priority { Low, Medium, High };

struct Task {
    int id = 0;
    std::string title;
    Priority priority = Priority::Medium;
    bool done = false;
};

std::string_view toString(Priority p);
std::optional<Priority> parsePriority(std::string_view s);
