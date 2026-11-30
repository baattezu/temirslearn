#include "TaskManager.hpp"

#include <iostream>
#include <limits>
#include <string>

int readId() {
    int id;
    std::cout << "Task ID: ";
    std::cin >> id;
    std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
    return id;
}

int main() {
    TaskManager manager;
    manager.loadFromFile();

    bool running = true;
    while (running) {
        std::cout << "\n===== TASKFORGE =====\n";
        std::cout << "1. Add task\n";
        std::cout << "2. List tasks\n";
        std::cout << "3. Complete task\n";
        std::cout << "4. Delete task\n";
        std::cout << "0. Exit\n";
        std::cout << "Choose: ";

        int choice;
        if (!(std::cin >> choice)) {
            if (std::cin.eof()) break;
            std::cin.clear();
            std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
            continue;
        }
        std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');

        switch (choice) {
            case 1: {
                std::string title;
                std::string description;
                std::cout << "Title: ";
                std::getline(std::cin, title);
                std::cout << "Description: ";
                std::getline(std::cin, description);
                manager.addTask(title, description);
                break;
            }
            case 2:
                manager.listTasks();
                break;
            case 3:
                manager.completeTask(readId());
                break;
            case 4:
                manager.deleteTask(readId());
                break;
            case 0:
                running = false;
                break;
            default:
                std::cout << "Invalid option.\n";
        }
    }

    manager.saveToFile();
    return 0;
}
