#pragma once

#include "store.hpp"

#include <string>
#include <unordered_map>

// Однопоточный сервер на poll(): один цикл обслуживает все соединения.
class Server {
public:
    Server(int port, Store& store);
    ~Server();

    Server(const Server&) = delete;
    Server& operator=(const Server&) = delete;

    void run();

private:
    void acceptClient();
    bool handleRead(int fd);

    int listenFd_ = -1;
    Store& store_;
    std::unordered_map<int, std::string> buffers_;  // fd -> недочитанный хвост
};
