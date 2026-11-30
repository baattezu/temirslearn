#include "repository.hpp"

#include <algorithm>
#include <stdexcept>

TaskRepository::TaskRepository(std::unique_ptr<Storage> storage)
    : storage_(std::move(storage)), tasks_(storage_->load()) {
    for (const auto& t : tasks_) {
        nextId_ = std::max(nextId_, t.id + 1);
    }
}

const Task& TaskRepository::add(std::string title, Priority priority) {
    if (title.empty()) {
        throw std::invalid_argument("title is empty");
    }
    tasks_.push_back(Task{nextId_++, std::move(title), priority, false});
    return tasks_.back();
}

Task* TaskRepository::find(int id) {
    auto it = std::ranges::find(tasks_, id, &Task::id);
    return it == tasks_.end() ? nullptr : &*it;
}

bool TaskRepository::complete(int id) {
    Task* t = find(id);
    if (!t) return false;
    t->done = true;
    return true;
}

bool TaskRepository::remove(int id) {
    return std::erase_if(tasks_, [id](const Task& t) { return t.id == id; }) > 0;
}

std::vector<Task> TaskRepository::list(bool includeDone) const {
    std::vector<Task> out;
    std::ranges::copy_if(tasks_, std::back_inserter(out),
                         [&](const Task& t) { return includeDone || !t.done; });

    // Сначала невыполненные, внутри — по приоритету (high выше), затем по id.
    std::ranges::sort(out, [](const Task& a, const Task& b) {
        if (a.done != b.done) return !a.done;
        if (a.priority != b.priority) return a.priority > b.priority;
        return a.id < b.id;
    });
    return out;
}

void TaskRepository::flush() { storage_->save(tasks_); }
