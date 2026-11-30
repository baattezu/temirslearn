cmake_minimum_required(VERSION 3.20)
project(TaskForgeCli CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(tf
    src/task.cpp
    src/storage.cpp
    src/repository.cpp
    src/main.cpp
)
target_include_directories(tf PRIVATE include)
target_compile_options(tf PRIVATE -Wall -Wextra -Wpedantic)
