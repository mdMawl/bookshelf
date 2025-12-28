const books = [];
const RENDER_EVENT = "render-books";

document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("bookForm");
    const searchForm = document.getElementById("searchBook");

    if (isStorageExist()) {
        loadDataFromStorage();
    }

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        addBook();
    });

    searchForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const searchTitle = document.getElementById("searchBookTitle").value;
        searchBooks(searchTitle);
    });

    const searchInput = document.getElementById("searchBookTitle");

    searchInput.addEventListener("input", function () {
        searchBooks(searchInput.value);
    });
});

function addBook() {
    const title = document.getElementById("bookFormTitle").value;
    const author = document.getElementById("bookFormAuthor").value;
    const year = Number(document.getElementById("bookFormYear").value);
    const isComplete = document.getElementById("bookFormIsComplete").checked;

    const id = generateId();
    const bookObject = generateBookObject(id, title, author, year, isComplete);
    books.push(bookObject);

    document.dispatchEvent(new Event(RENDER_EVENT));
    saveData();
}

function generateId() {
    return +new Date();
}

function generateBookObject(id, title, author, year, isComplete) {
    return {
        id,
        title,
        author,
        year,
        isComplete,
    };
}

document.addEventListener(RENDER_EVENT, function () {
    const incompleteList = document.getElementById("incompleteBookList");
    const completeList = document.getElementById("completeBookList");

    incompleteList.innerHTML = "";
    completeList.innerHTML = "";

    for (const book of books) {
        const element = createBookElement(book);

        if (book.isComplete) {
            completeList.append(element);
        } else {
            incompleteList.append(element);
        }
    }
});

function createBookElement(book) {
    const title = document.createElement("h3");
    title.innerText = book.title;
    title.setAttribute("data-testid", "bookItemTitle");

    const author = document.createElement("p");
    author.innerText = `Penulis: ${book.author}`;
    author.setAttribute("data-testid", "bookItemAuthor");

    const year = document.createElement("p");
    year.innerText = `Tahun: ${book.year}`;
    year.setAttribute("data-testid", "bookItemYear");

    const container = document.createElement("div");
    container.classList.add("bookItem");
    container.setAttribute("data-bookid", book.id);
    container.setAttribute("data-testid", "bookItem");

    const buttonContainer = document.createElement("div");

    const toggleButton = document.createElement("button");
    toggleButton.innerText = book.isComplete
        ? "Belum selesai"
        : "Selesai dibaca";
    toggleButton.addEventListener("click", function () {
        toggleBookStatus(book.id);
    });
    toggleButton.setAttribute("data-testid", "bookItemIsCompleteButton");

    const deleteButton = document.createElement("button");
    deleteButton.innerText = "Hapus";
    deleteButton.addEventListener("click", function () {
        deleteBook(book.id);
    });
    deleteButton.setAttribute("data-testid", "bookItemDeleteButton");

    const editButton = document.createElement("button");
    editButton.innerText = "Edit";
    editButton.addEventListener("click", function () {
        editBook(book.id);
    });
    editButton.setAttribute("data-testid", "bookItemEditButton");

    buttonContainer.append(toggleButton, editButton, deleteButton);
    container.append(title, author, year, buttonContainer);

    return container;
}

function toggleBookStatus(id) {
    const target = findBook(id);
    if (!target) return;

    target.isComplete = !target.isComplete;

    document.dispatchEvent(new Event(RENDER_EVENT));
    saveData();
}

function deleteBook(id) {
    const index = findBookIndex(id);
    if (index === -1) return;

    books.splice(index, 1);

    document.dispatchEvent(new Event(RENDER_EVENT));
    saveData();
}

function editBook(id) {
    const target = findBook(id);

    const newTitle = prompt("Judul Buku:", target.title);
    const newAuthor = prompt("Penulis:", target.author);
    const newYear = prompt("Tahun:", target.year);

    if (newTitle !== null) target.title = newTitle;
    if (newAuthor !== null) target.author = newAuthor;
    if (newYear !== null) target.year = Number(newYear);

    document.dispatchEvent(new Event(RENDER_EVENT));
    saveData();
}

function editBook(id) {
    const target = findBook(id);
    if (!target) return;

    const newTitle = prompt("Judul Buku:", target.title);
    if (newTitle === null || newTitle.trim() === "") return;

    const newAuthor = prompt("Penulis:", target.author);
    if (newAuthor === null || newAuthor.trim() === "") return;

    const newYear = prompt("Tahun:", target.year);
    if (newYear === null || isNaN(newYear)) return;

    target.title = newTitle;
    target.author = newAuthor;
    target.year = Number(newYear);

    document.dispatchEvent(new Event(RENDER_EVENT));
    saveData();
}


function findBook(bookId) {
    for (const bookItem of books) {
        if (bookItem.id == bookId) return bookItem;
    }

    return null;
}

function findBookIndex(bookId) {
    for (const index in books) {
        if (books[index].id === bookId) {
            return index;
        }
    }
    return -1;
}

// SEARCHING

function searchBooks(keyword) {
    const incompleteList = document.getElementById("incompleteBookList");
    const completeList = document.getElementById("completeBookList");

    // 1. Bersihkan tampilan rak buku saat ini
    incompleteList.innerHTML = "";
    completeList.innerHTML = "";

    // 2. Filter buku berdasarkan keyword (case insensitive)
    const filteredBooks = books.filter((book) =>
        book.title.toLowerCase().includes(keyword.toLowerCase())
    );

    // 3. Render hasil filter ke DOM
    for (const book of filteredBooks) {
        const element = createBookElement(book);

        if (book.isComplete) {
            completeList.append(element);
        } else {
            incompleteList.append(element);
        }
    }
}

//LOKAL

const SAVED_EVENT = "saved-books";
const STORAGE_KEY = "BOOKSHELF_APPS";

function saveData() {
    if (isStorageExist()) {
        const parsed = JSON.stringify(books);
        localStorage.setItem(STORAGE_KEY, parsed);
        document.dispatchEvent(new Event(SAVED_EVENT));
    }
}

function isStorageExist() {
    if (typeof Storage === "undefined") {
        alert("Browser tidak mendukung local storage");
        return false;
    }
    return true;
}

function loadDataFromStorage() {
    const rawData = localStorage.getItem(STORAGE_KEY);
    const data = JSON.parse(rawData);

    if (data !== null) {
        for (const item of data) {
            books.push(item);
        }
    }

    document.dispatchEvent(new Event(RENDER_EVENT));
}

document.addEventListener(SAVED_EVENT, () => {
    const container = document.getElementById("toast-container");

    const toast = document.createElement("div");
    toast.classList.add("toast-box");
    toast.innerText = "Book Updated";

    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add("hide");
        toast.addEventListener("animationend", () => {
            toast.remove();
        });
    }, 2000);
});
