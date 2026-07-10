// ======================================
// FineSight Expense Tracker
// Part 1 - Authentication & Storage
// ======================================

// ---------------------------
// Current Logged-in User
// ---------------------------
let currentUser = localStorage.getItem("currentUser");

// ---------------------------
// Get All Users
// ---------------------------
let users = JSON.parse(localStorage.getItem("users")) || [];

// ---------------------------
// User Transactions
// ---------------------------
let transactions = [];

if (currentUser) {
    transactions =
        JSON.parse(
            localStorage.getItem("transactions_" + currentUser)
        ) || [];
}

// ---------------------------
// Save Transactions
// ---------------------------
function saveTransactions() {

    if (!currentUser) return;

    localStorage.setItem(
        "transactions_" + currentUser,
        JSON.stringify(transactions)
    );

}

// ---------------------------
// Page Protection
// ---------------------------
const page = window.location.pathname.split("/").pop();

if (
    page !== "login.html" &&
    page !== "signup.html"
) {

    if (localStorage.getItem("isLoggedIn") !== "true") {

        window.location.href = "login.html";

    }

}

// ======================================
// SIGNUP
// ======================================

function signup() {

    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value.trim();
    const confirmPassword =
        document.getElementById("confirmPassword").value.trim();

    if (
        !name ||
        !email ||
        !password ||
        !confirmPassword
    ) {

        alert("Please fill all fields.");
        return;

    }

    if (password !== confirmPassword) {

        alert("Passwords do not match.");
        return;

    }

    let users = JSON.parse(localStorage.getItem("users")) || [];

    const alreadyExists = users.find(
        user => user.email === email
    );

    if (alreadyExists) {

        alert("Account already exists.");
        return;

    }

    users.push({

        name,
        email,
        password

    });

    localStorage.setItem(
        "users",
        JSON.stringify(users)
    );

    // Create Empty Transaction List
    localStorage.setItem(
        "transactions_" + email,
        JSON.stringify([])
    );

    alert("Account Created Successfully!");

    window.location.href = "login.html";

}

// ======================================
// LOGIN
// ======================================

function login() {

    const email =
        document.getElementById("loginEmail").value.trim();

    const password =
        document.getElementById("loginPassword").value.trim();

    if (!email || !password) {

        alert("Please fill all fields.");
        return;

    }

    const users =
        JSON.parse(localStorage.getItem("users")) || [];

    const user = users.find(

        u =>
            u.email === email &&
            u.password === password

    );

    if (!user) {

        alert("Invalid Email or Password");
        return;

    }

    localStorage.setItem("isLoggedIn", "true");
    localStorage.setItem("currentUser", email);

    alert("Login Successful!");

    window.location.href = "index.html";

}

// ======================================
// LOGOUT
// ======================================

function logout() {

    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("currentUser");

    alert("Logged Out Successfully!");

    window.location.replace("login.html");

}
// ======================================
// DASHBOARD
// ======================================

function loadDashboard() {

    const balance = document.getElementById("balance");

    if (!balance) return;

    let income = 0;
    let expense = 0;

    transactions.forEach(transaction => {

        if (transaction.type === "Income") {

            income += Number(transaction.amount);

        } else {

            expense += Number(transaction.amount);

        }

    });

    document.getElementById("income").innerHTML = "₹" + income;
    document.getElementById("expense").innerHTML = "₹" + expense;
    balance.innerHTML = "₹" + (income - expense);

    const table = document.getElementById("recentTable");

    table.innerHTML = "";

    if (transactions.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="3">No Transactions Yet</td>
            </tr>
        `;

        return;

    }

    transactions
        .slice(-5)
        .reverse()
        .forEach(transaction => {

            table.innerHTML += `
                <tr>
                    <td>${transaction.title}</td>
                    <td>${transaction.type}</td>
                    <td>₹${transaction.amount}</td>
                </tr>
            `;

        });

}

loadDashboard();


// ======================================
// ADD TRANSACTION
// ======================================

function addTransaction() {

    const title = document.getElementById("title").value.trim();
    const amount = document.getElementById("amount").value;
    const type = document.getElementById("type").value;
    const category = document.getElementById("category").value;
    const date = document.getElementById("date").value;

    if (!title || !amount || !type || !category || !date) {

        alert("Please fill all fields.");
        return;

    }

    transactions.push({

        title,
        amount,
        type,
        category,
        date

    });

    saveTransactions();

    alert("Transaction Added Successfully!");

    document.getElementById("title").value = "";
    document.getElementById("amount").value = "";
    document.getElementById("type").value = "";
    document.getElementById("category").value = "";
    document.getElementById("date").value = "";

    showTransactions();
    loadDashboard();
    loadAnalytics();
    loadProfile();

}


// ======================================
// SHOW TRANSACTIONS
// ======================================

function showTransactions() {

    const table = document.getElementById("transactionTable");

    if (!table) return;

    table.innerHTML = "";

    if (transactions.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="6">No Transactions Found</td>
            </tr>
        `;

        return;

    }

    transactions.forEach((transaction, index) => {

        table.innerHTML += `

        <tr>

            <td>${transaction.title}</td>
            <td>₹${transaction.amount}</td>
            <td>${transaction.type}</td>
            <td>${transaction.category}</td>
            <td>${transaction.date}</td>

            <td>

                <button
                    class="delete-btn"
                    onclick="deleteTransaction(${index})">

                    Delete

                </button>

            </td>

        </tr>

        `;

    });

}

showTransactions();


// ======================================
// DELETE TRANSACTION
// ======================================

function deleteTransaction(index) {

    if (!confirm("Delete this transaction?")) return;

    transactions.splice(index, 1);

    saveTransactions();

    showTransactions();
    loadDashboard();
    loadAnalytics();
    loadProfile();

}
// ======================================
// ANALYTICS
// ======================================

function loadAnalytics() {

    if (!document.getElementById("totalIncome")) return;

    let income = 0;
    let expense = 0;
    let categories = {};

    transactions.forEach(transaction => {

        if (transaction.type === "Income") {

            income += Number(transaction.amount);

        } else {

            expense += Number(transaction.amount);

            if (categories[transaction.category]) {

                categories[transaction.category] += Number(transaction.amount);

            } else {

                categories[transaction.category] = Number(transaction.amount);

            }

        }

    });

    document.getElementById("totalIncome").innerHTML = "₹" + income;
    document.getElementById("totalExpense").innerHTML = "₹" + expense;
    document.getElementById("totalBalance").innerHTML = "₹" + (income - expense);

    // Destroy previous charts (prevents duplicate chart error)
    if (window.barChartInstance) {
        window.barChartInstance.destroy();
    }

    if (window.pieChartInstance) {
        window.pieChartInstance.destroy();
    }

    const barCanvas = document.getElementById("barChart");

    if (barCanvas) {

        window.barChartInstance = new Chart(barCanvas, {

            type: "bar",

            data: {

                labels: ["Income", "Expense"],

                datasets: [{

                    label: "Amount",

                    data: [income, expense],

                    backgroundColor: ["green", "red"]

                }]

            },

            options: {

                responsive: true

            }

        });

    }

    const pieCanvas = document.getElementById("pieChart");

    if (pieCanvas) {

        window.pieChartInstance = new Chart(pieCanvas, {

            type: "pie",

            data: {

                labels: Object.keys(categories),

                datasets: [{

                    data: Object.values(categories),

                    backgroundColor: [

                        "#007bff",
                        "#28a745",
                        "#ffc107",
                        "#dc3545",
                        "#17a2b8",
                        "#6f42c1",
                        "#fd7e14",
                        "#20c997",
                        "#6c757d"

                    ]

                }]

            },

            options: {

                responsive: true

            }

        });

    }

}

loadAnalytics();


// ======================================
// PROFILE
// ======================================

function loadProfile() {

    if (!document.getElementById("userName")) return;

    const users = JSON.parse(localStorage.getItem("users")) || [];

    const user = users.find(
        u => u.email === currentUser
    );

    if (!user) return;

    document.getElementById("userName").innerHTML = user.name;
    document.getElementById("userEmail").innerHTML = user.email;

    let income = 0;
    let expense = 0;

    transactions.forEach(transaction => {

        if (transaction.type === "Income") {

            income += Number(transaction.amount);

        } else {

            expense += Number(transaction.amount);

        }

    });

    document.getElementById("profileIncome").innerHTML = "₹" + income;
    document.getElementById("profileExpense").innerHTML = "₹" + expense;
    document.getElementById("profileBalance").innerHTML = "₹" + (income - expense);

}

loadProfile();