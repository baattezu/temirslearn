#include "server.hpp"

#include <arpa/inet.h>
#include <netinet/in.h>
#include <poll.h>
#include <sys/socket.h>
#include <unistd.h>

#include <cerrno>
#include <cstring>
#include <iostream>
#include <stdexcept>
#include <vector>

namespace {

void check(int rc, const char* what) {
    if (rc < 0) throw std::runtime_error(std::string(what) + ": " + std::strerror(errno));
}

void sendAll(int fd, const std::string& data) {
    size_t sent = 0;
    while (sent < data.size()) {
        ssize_t n = ::send(fd, data.data() + sent, data.size() - sent, 0);
        if (n <= 0) return;
        sent += static_cast<size_t>(n);
    }
}

}  // namespace

Server::Server(int port, Store& store) : store_(store) {
    listenFd_ = ::socket(AF_INET, SOCK_STREAM, 0);
    check(listenFd_, "socket");

    int yes = 1;
    ::setsockopt(listenFd_, SOL_SOCKET, SO_REUSEADDR, &yes, sizeof(yes));

    sockaddr_in addr{};
    addr.sin_family = AF_INET;
    addr.sin_addr.s_addr = htonl(INADDR_LOOPBACK);
    addr.sin_port = htons(static_cast<uint16_t>(port));

    check(::bind(listenFd_, reinterpret_cast<sockaddr*>(&addr), sizeof(addr)), "bind");
    check(::listen(listenFd_, SOMAXCONN), "listen");
    std::cout << "listening on 127.0.0.1:" << port << "\n";
}

Server::~Server() {
    for (const auto& [fd, buf] : buffers_) ::close(fd);
    if (listenFd_ >= 0) ::close(listenFd_);
}

void Server::acceptClient() {
    int fd = ::accept(listenFd_, nullptr, nullptr);
    if (fd < 0) return;
    buffers_[fd] = "";
    std::cout << "client " << fd << " connected\n";
}

// false — клиент отключился, сокет надо закрыть.
bool Server::handleRead(int fd) {
    char chunk[4096];
    ssize_t n = ::recv(fd, chunk, sizeof(chunk), 0);
    if (n <= 0) return false;

    std::string& buf = buffers_[fd];
    buf.append(chunk, static_cast<size_t>(n));

    // TCP — это поток байтов: команда может прийти по частям или несколько сразу.
    size_t pos;
    while ((pos = buf.find('\n')) != std::string::npos) {
        std::string line = buf.substr(0, pos);
        buf.erase(0, pos + 1);
        if (!line.empty() && line.back() == '\r') line.pop_back();
        if (line == "QUIT") return false;
        if (!line.empty()) sendAll(fd, store_.execute(line));
    }
    return true;
}

void Server::run() {
    while (true) {
        std::vector<pollfd> fds;
        fds.push_back({listenFd_, POLLIN, 0});
        for (const auto& [fd, buf] : buffers_) fds.push_back({fd, POLLIN, 0});

        check(::poll(fds.data(), fds.size(), -1), "poll");

        for (const auto& p : fds) {
            if (!(p.revents & (POLLIN | POLLHUP | POLLERR))) continue;
            if (p.fd == listenFd_) {
                acceptClient();
            } else if (!handleRead(p.fd)) {
                ::close(p.fd);
                buffers_.erase(p.fd);
                std::cout << "client " << p.fd << " gone\n";
            }
        }
    }
}
