const STORAGE_KEY = "flashcardQuizCards";
const defaultFlashcards = [
    {
        question: "What does HTML stand for?",
        answer: "HyperText Markup Language"
    },
    {
        question: "What does CSS stand for?",
        answer: "Cascading Style Sheets"
    },
    {
        question: "What does JS stand for?",
        answer: "JavaScript"
    }
];

let flashcards = loadFlashcards();
let currentIndex = 0;
let showAnswer = false;
let editingIndex = -1;

const questionElement = document.getElementById("card-question");
const answerElement = document.getElementById("card-answer");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const showBtn = document.getElementById("show-btn");
const editBtn = document.getElementById("edit-btn");
const deleteBtn = document.getElementById("delete-btn");
const addBtn = document.getElementById("add-btn");
const flashcard = document.getElementById("flashcard");
const progressElement = document.getElementById("progress");
const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modal-title");
const form = document.getElementById("flashcard-form");
const questionInput = document.getElementById("question-input");
const answerInput = document.getElementById("answer-input");
const cancelBtn = document.getElementById("cancel-btn");

function loadFlashcards() {
    const savedCards = localStorage.getItem(STORAGE_KEY);

    if (savedCards) {
        try {
            const parsed = JSON.parse(savedCards);
            if (Array.isArray(parsed) && parsed.length > 0) {
                return parsed;
            }
        } catch (error) {
            console.error("Failed to load flashcards", error);
        }
    }

    return [...defaultFlashcards];
}

function saveFlashcards() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(flashcards));
}

function renderCard() {
    if (flashcards.length === 0) {
        questionElement.textContent = "No flashcards yet";
        answerElement.textContent = "Add your first flashcard to begin.";
        answerElement.classList.remove("hidden");
        progressElement.textContent = "0 / 0";
        prevBtn.disabled = true;
        nextBtn.disabled = true;
        showBtn.disabled = true;
        editBtn.disabled = true;
        deleteBtn.disabled = true;
        return;
    }

    if (currentIndex >= flashcards.length) {
        currentIndex = flashcards.length - 1;
    }

    const card = flashcards[currentIndex];
    questionElement.textContent = card.question;
    answerElement.textContent = card.answer;
    answerElement.classList.add("hidden");
    showAnswer = false;
    progressElement.textContent = `${currentIndex + 1} / ${flashcards.length}`;
    prevBtn.disabled = false;
    nextBtn.disabled = false;
    showBtn.disabled = false;
    editBtn.disabled = false;
    deleteBtn.disabled = false;
}

function showAnswerHandler() {
    if (flashcards.length === 0) {
        return;
    }

    if (showAnswer) {
        answerElement.classList.add("hidden");
        showAnswer = false;
    } else {
        answerElement.classList.remove("hidden");
        showAnswer = true;
    }
}

function nextCard() {
    if (flashcards.length === 0) {
        return;
    }

    currentIndex = (currentIndex + 1) % flashcards.length;
    renderCard();
}

function prevCard() {
    if (flashcards.length === 0) {
        return;
    }

    currentIndex = (currentIndex - 1 + flashcards.length) % flashcards.length;
    renderCard();
}

function openModal() {
    modal.classList.remove("hidden");
    questionInput.focus();
}

function closeModal() {
    modal.classList.add("hidden");
    form.reset();
    editingIndex = -1;
}

function addFlashcard() {
    modalTitle.textContent = "Add Flashcard";
    editingIndex = -1;
    form.reset();
    openModal();
}

function editFlashcard() {
    if (flashcards.length === 0) {
        return;
    }

    const card = flashcards[currentIndex];
    modalTitle.textContent = "Edit Flashcard";
    editingIndex = currentIndex;
    questionInput.value = card.question;
    answerInput.value = card.answer;
    openModal();
}

function deleteFlashcard() {
    if (flashcards.length === 0) {
        return;
    }

    const confirmed = confirm("Delete this flashcard?");
    if (!confirmed) {
        return;
    }

    flashcards.splice(currentIndex, 1);

    if (currentIndex >= flashcards.length) {
        currentIndex = flashcards.length - 1;
    }

    saveFlashcards();
    renderCard();
}

prevBtn.addEventListener("click", prevCard);
nextBtn.addEventListener("click", nextCard);
showBtn.addEventListener("click", showAnswerHandler);
editBtn.addEventListener("click", editFlashcard);
deleteBtn.addEventListener("click", deleteFlashcard);
addBtn.addEventListener("click", addFlashcard);
flashcard.addEventListener("click", showAnswerHandler);

form.addEventListener("submit", function (event) {
    event.preventDefault();

    const question = questionInput.value.trim();
    const answer = answerInput.value.trim();

    if (!question || !answer) {
        return;
    }

    if (editingIndex >= 0) {
        flashcards[editingIndex] = { question, answer };
    } else {
        flashcards.push({ question, answer });
        currentIndex = flashcards.length - 1;
    }

    saveFlashcards();
    renderCard();
    closeModal();
});

cancelBtn.addEventListener("click", closeModal);
modal.addEventListener("click", function (event) {
    if (event.target === modal) {
        closeModal();
    }
});

renderCard();
