package main

import (
	"bufio"
	"context"
	"fmt"
	"log"
	"net"
	"os"
	"os/signal"
	"strconv"
	"strings"
	"sync"
	"time"
)

func handle(conn net.Conn, store *Store) {
	defer conn.Close()
	r := bufio.NewScanner(conn)
	w := bufio.NewWriter(conn)

	for r.Scan() {
		fields := strings.Fields(r.Text())
		if len(fields) == 0 {
			continue
		}
		cmd := strings.ToUpper(fields[0])
		args := fields[1:]

		switch {
		case cmd == "PING":
			fmt.Fprintln(w, "+PONG")
		case cmd == "SET" && len(args) >= 2:
			ttl := time.Duration(0)
			if len(args) == 4 && strings.ToUpper(args[2]) == "EX" {
				sec, err := strconv.Atoi(args[3])
				if err != nil {
					fmt.Fprintln(w, "-ERR bad ttl")
					break
				}
				ttl = time.Duration(sec) * time.Second
			}
			store.Set(args[0], args[1], ttl)
			fmt.Fprintln(w, "+OK")
		case cmd == "GET" && len(args) == 1:
			if v, ok := store.Get(args[0]); ok {
				fmt.Fprintln(w, "$"+v)
			} else {
				fmt.Fprintln(w, "$nil")
			}
		case cmd == "DEL" && len(args) == 1:
			if store.Del(args[0]) {
				fmt.Fprintln(w, ":1")
			} else {
				fmt.Fprintln(w, ":0")
			}
		case cmd == "KEYS":
			keys := store.Keys()
			fmt.Fprintf(w, "*%d\n", len(keys))
			for _, k := range keys {
				fmt.Fprintln(w, k)
			}
		case cmd == "QUIT":
			w.Flush()
			return
		default:
			fmt.Fprintln(w, "-ERR unknown command")
		}
		w.Flush()
	}
}

func main() {
	addr := "127.0.0.1:6379"
	if len(os.Args) > 1 {
		addr = os.Args[1]
	}

	ln, err := net.Listen("tcp", addr)
	if err != nil {
		log.Fatal(err)
	}
	log.Printf("listening on %s", addr)

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt)
	defer stop()

	store := NewStore()
	go store.Janitor(time.Second, ctx.Done())

	// Ctrl+C: закрываем listener, Accept вернёт ошибку и цикл выйдет.
	go func() {
		<-ctx.Done()
		ln.Close()
	}()

	var wg sync.WaitGroup
	for {
		conn, err := ln.Accept()
		if err != nil {
			break
		}
		wg.Add(1)
		go func() {
			defer wg.Done()
			handle(conn, store)
		}()
	}

	log.Println("shutting down, waiting for clients")
	wg.Wait()
}
