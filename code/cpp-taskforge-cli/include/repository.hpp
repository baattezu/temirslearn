#pragma once

#include "storage.hpp"
#include "task.hpp"

#include <memory>
#include <string>
#include <vector>

class TaskRepository {
public:
    explicit TaskRepository(std::unique_ptr<Storage> storage);

    const Task& add(std::string title, Priority priority);
    bool complete(int id);
    bool remove(int id);
    std::vector<Task> list(bool includeDone) const;
    void flush();

private:
    Task* find(int id);

    std::unique_ptr<Storage> storage_;
    std::vector<Task> tasks_;
    int nextId_ = 1;
};
