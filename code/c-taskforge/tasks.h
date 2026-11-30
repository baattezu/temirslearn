#ifndef TASKS_H
#define TASKS_H

#include <stdbool.h>
#include <stddef.h>

#define TITLE_MAX 128

typedef struct {
    int id;
    bool done;
    char title[TITLE_MAX];
} Task;

typedef struct {
    Task *items;     /* массив в куче */
    size_t len;      /* сколько занято */
    size_t cap;      /* сколько выделено */
    int next_id;
} TaskList;

void tasks_init(TaskList *list);
void tasks_free(TaskList *list);

Task *tasks_add(TaskList *list, const char *title);
Task *tasks_find(TaskList *list, int id);
bool tasks_remove(TaskList *list, int id);

int tasks_save(const TaskList *list, const char *path);
int tasks_load(TaskList *list, const char *path);

#endif
