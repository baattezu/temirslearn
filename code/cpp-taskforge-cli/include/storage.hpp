#pragma once

#include "task.hpp"

#include <filesystem>
#include <vector>

class Storage {
public:
    virtual ~Storage() = default;
    virtual std::vector<Task> load() = 0;
    virtual void save(const std::vector<Task>& tasks) = 0;
};

class FileStorage : public Storage {
public:
    explicit FileStorage(std::filesystem::path path);

    std::vector<Task> load() override;
    void save(const std::vector<Task>& tasks) override;

private:
    std::filesystem::path path_;
};
