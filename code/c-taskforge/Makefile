CC = cc
CFLAGS = -std=c17 -Wall -Wextra -Wpedantic -g

taskforge: main.c tasks.c tasks.h
	$(CC) $(CFLAGS) -o $@ main.c tasks.c

asan: main.c tasks.c tasks.h
	$(CC) $(CFLAGS) -fsanitize=address,undefined -o taskforge main.c tasks.c

clean:
	rm -f taskforge
