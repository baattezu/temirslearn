cmake_minimum_required(VERSION 3.20)
project(ThreadPool CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

find_package(Threads REQUIRED)
add_executable(pool main.cpp)
target_link_libraries(pool PRIVATE Threads::Threads)
target_compile_options(pool PRIVATE -Wall -Wextra -O2)
