package main

import (
	"fmt"
	"os"
	"strconv"
	"strings"

	"taskforge/task"
)

func usage() {
	fmt.Fprintln(os.Stderr, "usage: taskforge add <title> | list | done <id> | rm <id>")
	os.Exit(2)
}

func main() {
	if len(os.Args) < 2 {
		usage()
	}

	store, err := task.Open("data/tasks.json")
	if err != nil {
		fmt.Fprintln(os.Stderr, "open:", err)
		os.Exit(1)
	}

	if err := run(store, os.Args[1], os.Args[2:]); err != nil {
		fmt.Fprintln(os.Stderr, "error:", err)
		os.Exit(1)
	}
}

func run(store *task.Store, cmd string, args []string) error {
	switch cmd {
	case "add":
		t, err := store.Add(strings.Join(args, " "))
		if err != nil {
			return err
		}
		fmt.Printf("added #%d\n", t.ID)
		return store.Save()

	case "list":
		if len(store.Tasks) == 0 {
			fmt.Println("nothing to do")
		}
		for _, t := range store.Tasks {
			mark := " "
			if t.Done {
				mark = "x"
			}
			fmt.Printf("[%s] #%-3d %s  (%s)\n", mark, t.ID, t.Title, t.CreatedAt.Format("02 Jan 15:04"))
		}
		return nil

	case "done", "rm":
		if len(args) != 1 {
			usage()
		}
		id, err := strconv.Atoi(args[0])
		if err != nil {
			return fmt.Errorf("bad id %q", args[0])
		}
		if cmd == "done" {
			err = store.Complete(id)
		} else {
			err = store.Delete(id)
		}
		if err != nil {
			return fmt.Errorf("#%d: %w", id, err)
		}
		return store.Save()
	}

	usage()
	return nil
}
