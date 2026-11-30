#include "server.hpp"
#include "store.hpp"

#include <iostream>
#include <string>

int main(int argc, char** argv) {
    int port = argc > 1 ? std::stoi(argv[1]) : 6380;
    try {
        Store store;
        Server server(port, store);
        server.run();
    } catch (const std::exception& e) {
        std::cerr << "fatal: " << e.what() << "\n";
        return 1;
    }
}
