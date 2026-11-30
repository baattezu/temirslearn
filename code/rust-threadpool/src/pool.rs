use std::sync::mpsc::{self, Receiver, Sender};
use std::sync::{Arc, Mutex};
use std::thread::{self, JoinHandle};

// Задача — любое замыкание, которое можно один раз вызвать в другом потоке.
type Job = Box<dyn FnOnce() + Send + 'static>;

pub struct ThreadPool {
    workers: Vec<JoinHandle<()>>,
    sender: Option<Sender<Job>>,
}

impl ThreadPool {
    pub fn new(size: usize) -> ThreadPool {
        assert!(size > 0, "pool needs at least one thread");

        let (sender, receiver) = mpsc::channel::<Job>();
        // Получатель один, потоков много: делим через Arc, по очереди берём через Mutex.
        let receiver: Arc<Mutex<Receiver<Job>>> = Arc::new(Mutex::new(receiver));

        let workers = (0..size)
            .map(|id| {
                let receiver = Arc::clone(&receiver);
                thread::Builder::new()
                    .name(format!("worker-{id}"))
                    .spawn(move || loop {
                        // lock() держится только на время recv: guard умирает в конце выражения
                        let job = receiver.lock().unwrap().recv();
                        match job {
                            Ok(job) => job(),
                            Err(_) => break, // отправитель закрыт — работы больше не будет
                        }
                    })
                    .expect("spawn worker")
            })
            .collect();

        ThreadPool { workers, sender: Some(sender) }
    }

    pub fn execute<F>(&self, f: F)
    where
        F: FnOnce() + Send + 'static,
    {
        self.sender.as_ref().unwrap().send(Box::new(f)).expect("pool is shut down");
    }

    /// Отправить задачу и получить канал, в который придёт результат.
    pub fn submit<F, T>(&self, f: F) -> Receiver<T>
    where
        F: FnOnce() -> T + Send + 'static,
        T: Send + 'static,
    {
        let (tx, rx) = mpsc::channel();
        self.execute(move || {
            let _ = tx.send(f());
        });
        rx
    }
}

impl Drop for ThreadPool {
    fn drop(&mut self) {
        // Закрываем канал: recv у всех вернёт Err, циклы выйдут.
        drop(self.sender.take());
        for worker in self.workers.drain(..) {
            worker.join().expect("worker panicked");
        }
    }
}
