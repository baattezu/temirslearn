#include "tasks.h"

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

void tasks_init(TaskList *list) {
    list->items = NULL;
    list->len = 0;
    list->cap = 0;
    list->next_id = 1;
}

void tasks_free(TaskList *list) {
    free(list->items);
    tasks_init(list);
}

/* Растим массив вдвое: амортизированно O(1) на добавление, как std::vector. */
static int grow(TaskList *list) {
    size_t cap = list->cap ? list->cap * 2 : 8;
    Task *items = realloc(list->items, cap * sizeof *items);
    if (!items) return -1;
    list->items = items;
    list->cap = cap;
    return 0;
}

Task *tasks_add(TaskList *list, const char *title) {
    if (list->len == list->cap && grow(list) != 0) return NULL;

    Task *t = &list->items[list->len++];
    t->id = list->next_id++;
    t->done = false;
    snprintf(t->title, sizeof t->title, "%s", title);
    return t;
}

Task *tasks_find(TaskList *list, int id) {
    for (size_t i = 0; i < list->len; i++) {
        if (list->items[i].id == id) return &list->items[i];
    }
    return NULL;
}

bool tasks_remove(TaskList *list, int id) {
    Task *t = tasks_find(list, id);
    if (!t) return false;

    size_t index = (size_t)(t - list->items);
    memmove(&list->items[index], &list->items[index + 1],
            (list->len - index - 1) * sizeof *t);
    list->len--;
    return true;
}

int tasks_save(const TaskList *list, const char *path) {
    FILE *f = fopen(path, "w");
    if (!f) return -1;
    for (size_t i = 0; i < list->len; i++) {
        const Task *t = &list->items[i];
        fprintf(f, "%d|%d|%s\n", t->id, t->done, t->title);
    }
    return fclose(f);
}

int tasks_load(TaskList *list, const char *path) {
    FILE *f = fopen(path, "r");
    if (!f) return -1;

    char line[TITLE_MAX + 32];
    while (fgets(line, sizeof line, f)) {
        line[strcspn(line, "\n")] = '\0';

        int id, done, offset;
        if (sscanf(line, "%d|%d|%n", &id, &done, &offset) != 2) continue;

        Task *t = tasks_add(list, line + offset);
        if (!t) break;
        t->id = id;
        t->done = done;
        if (id >= list->next_id) list->next_id = id + 1;
    }
    fclose(f);
    return 0;
}
