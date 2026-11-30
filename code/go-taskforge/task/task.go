package task

import (
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"time"
)

type Task struct {
	ID        int       `json:"id"`
	Title     string    `json:"title"`
	Done      bool      `json:"done"`
	CreatedAt time.Time `json:"createdAt"`
}

var ErrNotFound = errors.New("task not found")

type Store struct {
	path  string
	Tasks []Task `json:"tasks"`
	Next  int    `json:"next"`
}

func Open(path string) (*Store, error) {
	s := &Store{path: path, Next: 1}
	data, err := os.ReadFile(path)
	if errors.Is(err, os.ErrNotExist) {
		return s, nil
	}
	if err != nil {
		return nil, err
	}
	if err := json.Unmarshal(data, s); err != nil {
		return nil, err
	}
	return s, nil
}

func (s *Store) Add(title string) (Task, error) {
	title = strings.TrimSpace(title)
	if title == "" {
		return Task{}, errors.New("title is empty")
	}
	t := Task{ID: s.Next, Title: title, CreatedAt: time.Now()}
	s.Next++
	s.Tasks = append(s.Tasks, t)
	return t, nil
}

func (s *Store) Complete(id int) error {
	for i := range s.Tasks {
		if s.Tasks[i].ID == id {
			s.Tasks[i].Done = true
			return nil
		}
	}
	return ErrNotFound
}

func (s *Store) Delete(id int) error {
	i := slices.IndexFunc(s.Tasks, func(t Task) bool { return t.ID == id })
	if i == -1 {
		return ErrNotFound
	}
	s.Tasks = slices.Delete(s.Tasks, i, i+1)
	return nil
}

func (s *Store) Save() error {
	if err := os.MkdirAll(filepath.Dir(s.path), 0o755); err != nil {
		return err
	}
	data, err := json.MarshalIndent(s, "", "  ")
	if err != nil {
		return err
	}
	tmp := s.path + ".tmp"
	if err := os.WriteFile(tmp, data, 0o644); err != nil {
		return err
	}
	return os.Rename(tmp, s.path)
}
