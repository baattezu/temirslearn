cmake_minimum_required(VERSION 3.20)
project(KvStore CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(kv main.cpp store.cpp server.cpp)
target_compile_options(kv PRIVATE -Wall -Wextra)
