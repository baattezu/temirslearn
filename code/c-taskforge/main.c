#include "tasks.h"

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define DB "tasks.txt"

/* Прочитать строку без '\n'. false — конец ввода. */
static bool read_line(const char *prompt, char *buf, size_t size) {
    printf("%s", prompt);
    fflush(stdout);
    if (!fgets(buf, (int)size, stdin)) return false;
    buf[strcspn(buf, "\n")] = '\0';
    return true;
}

static int read_id(void) {
    char buf[32];
    if (!read_line("Task ID: ", buf, sizeof buf)) return -1;
    char *end;
    long id = strtol(buf, &end, 10);
    return (*end == '\0' && end != buf) ? (int)id : -1;
}

static void print_tasks(const TaskList *list) {
    if (list->len == 0) {
        puts("No tasks found.");
        return;
    }
    for (size_t i = 0; i < list->len; i++) {
        const Task *t = &list->items[i];
        printf("[%c] #%d %s\n", t->done ? 'x' : ' ', t->id, t->title);
    }
}

int main(void) {
    TaskList list;
    tasks_init(&list);
    tasks_load(&list, DB);

    char choice[16];
    while (read_line("\n1 add  2 list  3 done  4 delete  0 exit\n> ", choice, sizeof choice)) {
        if (strcmp(choice, "0") == 0) break;

        if (strcmp(choice, "1") == 0) {
            char title[TITLE_MAX];
            if (read_line("Title: ", title, sizeof title) && title[0] != '\0') {
                Task *t = tasks_add(&list, title);
                if (t) printf("Task #%d created\n", t->id);
                else puts("Out of memory");
            }
        } else if (strcmp(choice, "2") == 0) {
            print_tasks(&list);
        } else if (strcmp(choice, "3") == 0) {
            Task *t = tasks_find(&list, read_id());
            if (t) t->done = true;
            puts(t ? "Done." : "Task not found.");
        } else if (strcmp(choice, "4") == 0) {
            puts(tasks_remove(&list, read_id()) ? "Deleted." : "Task not found.");
        } else {
            puts("Invalid option.");
        }
    }

    if (tasks_save(&list, DB) != 0) perror("save");
    tasks_free(&list);
    return 0;
}
