const express = require('express');
const app = express();
app.use(express.json());

let books = [
    { id: 1, title: "Book A", author: "Author A", available: true },
    { id: 2, title: "Book B", author: "Author B", available: true },
    { id: 3, title: "Book C", author: "Author C", available: true }
];

let users = [
    { id: 1, name: "lakshmi", sub: true, taken: [] },
    { id: 2, name: "deepthi", sub: false, taken: [] }
];

app.get('/books', (req, res) => {
    res.json(books);
});

app.get('/users', (req, res) => {
    res.json(users);
});

app.put('/users/:id/sub', (req, res) => {
    const user = users.find(u => u.id == req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    user.sub = req.body.sub;
    res.json({ msg: "Subscription updated", user });
});

app.post('/users/:uid/borrow/:bid', (req, res) => {
    const user = users.find(u => u.id == req.params.uid);
    const book = books.find(b => b.id == req.params.bid);

    if (!user || !book)
        return res.status(404).json({ error: "User or Book not found" });

    if (!user.sub)
        return res.status(403).json({ error: "No active subscription" });

    if (!book.available)
        return res.status(400).json({ error: "Book already taken" });

    user.taken.push(book);
    book.available = false;

    res.json({ msg: `${user.name} borrowed ${book.title}`, taken: user.taken });
});

app.post('/users/:uid/return/:bid', (req, res) => {
    const user = users.find(u => u.id == req.params.uid);
    const book = books.find(b => b.id == req.params.bid);

    if (!user || !book)
        return res.status(404).json({ error: "User or Book not found" });

    const borrowed = user.taken.some(b => b.id == book.id);
    if (!borrowed)
        return res.status(400).json({ error: "Book not borrowed by user" });

    user.taken = user.taken.filter(b => b.id != book.id);
    book.available = true;

    res.json({ msg: `${user.name} returned ${book.title}`, taken: user.taken });
});

app.get('/', (req, res) => {
    res.json({
        msg: " Welcome to Simple Library API",
        endpoints: {
            books: "/books",
            users: "/users",
            borrow: "/users/:uid/borrow/:bid",
            return: "/users/:uid/return/:bid",
            updateSub: "/users/:id/sub"
        }
    });
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
