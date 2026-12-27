
const form = document.getElementById("productForm");
const salesForm = document.getElementById("salesForm");
const customerForm = document.getElementById("customerForm");

let salesHistory = JSON.parse(localStorage.getItem("salesHistory")) || [];
let products = JSON.parse(localStorage.getItem("products")) || [];
let customers = JSON.parse(localStorage.getItem("customers")) || [];
let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let totalSales = Number(localStorage.getItem("totalSales")) || 0;
let totalProfit = Number(localStorage.getItem("totalProfit")) || 0;
let totalLoss = Number(localStorage.getItem("totalLoss")) || 0;

const searchCustomer = document.getElementById("searchCustomer");
const searchProduct = document.getElementById("searchProduct");


// SAVE PRODUCTS
function saveProducts() {
    localStorage.setItem("products", JSON.stringify(products));
}


// DASHBOARD UPDATE
function updateDashboard() {

    const soldQuantity = salesHistory.reduce(function(total, sale) {
        return total + Number(sale.quantity);
    }, 0);

    document.getElementById("totalSold").textContent = soldQuantity;

    document.getElementById("totalCustomers").textContent = customers.length;

    document.getElementById("totalProducts").textContent = products.length;

    const stock = products.reduce(function(sum, p) {
        return sum + Number(p.quantity);
    }, 0);

    document.getElementById("availableStock").textContent = stock;

    document.getElementById("totalSales").textContent =
        "₹" + totalSales.toLocaleString("en-IN");

    document.getElementById("totalProfit").textContent =
        "₹" + totalProfit.toLocaleString("en-IN");

    document.getElementById("totalLoss").textContent =
        "₹" + totalLoss.toLocaleString("en-IN");
        
}


// DISPLAY PRODUCTS
function displayProducts(filter = "") {

    const productList = document.getElementById("productList");

    productList.innerHTML = "";

    products.forEach(function(product, index) {

        if (!product.name.toLowerCase().includes(filter.toLowerCase())) {
            return;
        }

        const row = document.createElement("tr");

        [
            product.name,
            "₹" + product.price,
            product.quantity
        ].forEach(function(value) {

            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);

        });

        const actionCell = document.createElement("td");

        // EDIT BUTTON
        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";

        editBtn.onclick = function() {

            const name = prompt("Product Name:", product.name);
            if (name === null || !name.trim()) return;

            const price = prompt("Selling Price:", product.price);
            if (price === null || price.trim() === "" ||
                !Number.isFinite(Number(price)) || Number(price) < 0) return;

            const purchasePrice = prompt(
                "Purchase Price:",
                product.purchasePrice ?? ""
            );

            if (purchasePrice === null || purchasePrice.trim() === "" ||
                !Number.isFinite(Number(purchasePrice)) ||
                Number(purchasePrice) < 0) return;

            const quantity = prompt("Product Quantity:", product.quantity);

            if (quantity === null || !/^\d+$/.test(quantity.trim())) return;

            products[index] = {
                name: name.trim(),
                price: Number(price),
                purchasePrice: Number(purchasePrice),
                quantity: Number(quantity)
            };

            saveProducts();
            displayProducts(searchProduct.value);
            alert("Product Updated Successfully!");
        };


        // DELETE BUTTON
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";

        deleteBtn.onclick = function() {

            if (confirm("Delete this product?")) {

                products.splice(index, 1);

                saveProducts();
                displayProducts(searchProduct.value);
            }
        };

        actionCell.appendChild(editBtn);
        actionCell.appendChild(deleteBtn);

        row.appendChild(actionCell);

        productList.appendChild(row);

    });


    // LOW STOCK ALERT
    const lowStockProducts = products.filter(function(product) {
        return product.quantity <= 5;
    });

    const alertBox = document.getElementById("lowStockAlert");

    alertBox.innerHTML = "";

    if (lowStockProducts.length > 0) {

        lowStockProducts.forEach(function(product) {

            const message = document.createElement("p");

            message.textContent =
                product.quantity === 0
                ? "❌ Out of Stock: " + product.name
                : "⚠️ Low Stock: " + product.name +
                  " (Only " + product.quantity + " left)";

            alertBox.appendChild(message);

        });

    } else {

        alertBox.textContent = "All products have sufficient stock!";

    }

    updateDashboard();
    updateProfitLossReport();
}


// DISPLAY SALES HISTORY
function displaySalesHistory() {

    const salesList = document.getElementById("salesList");

    salesList.innerHTML = "";

    salesHistory.forEach(function(sale) {

        const row = document.createElement("tr");

        const values = [
            sale.name,
            sale.quantity,
            "₹" + sale.amount,
            sale.date
        ];

        values.forEach(function(value) {

            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);

        });

        salesList.appendChild(row);

    });
}


// ADD PRODUCT
form.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("productName").value.trim();

    const price = Number(document.getElementById("productPrice").value);

    const purchasePrice =
        Number(document.getElementById("purchasePrice").value);

    const quantity =
        Number(document.getElementById("productQuantity").value);


    if (!name ||
        !Number.isFinite(price) || price < 0 ||
        !Number.isFinite(purchasePrice) || purchasePrice < 0 ||
        !Number.isInteger(quantity) || quantity < 0) {

        alert("Enter valid details!");
        return;
    }


    products.push({
        name: name,
        price: price,
        purchasePrice: purchasePrice,
        quantity: quantity
    });

    saveProducts();

    displayProducts(searchProduct.value);

    form.reset();

    alert("Product Added Successfully!");

});


// SELL PRODUCT
salesForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name =
        document.getElementById("saleProductName").value.trim();

    const quantity =
        Number(document.getElementById("saleQuantity").value);


    const product = products.find(function(p) {
        return p.name.toLowerCase() === name.toLowerCase();
    });


    if (!product) {
        alert("Product Not Found!");
        return;
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
        alert("Enter valid quantity!");
        return;
    }

    if (quantity > product.quantity) {
        alert("Not Enough Stock!");
        return;
    }

    if (!Number.isFinite(Number(product.purchasePrice))) {
        alert("Please edit this product and enter its Purchase Price first!");
        return;
    }


    // STOCK UPDATE
    product.quantity -= quantity;


    // SALES CALCULATION
    const amount = product.price * quantity;

    const cost = product.purchasePrice * quantity;

    const profit = amount - cost;

    totalSales += amount;


    // PROFIT AND LOSS
    if (profit >= 0) {

        totalProfit += profit;

    } else {

        totalLoss += Math.abs(profit);

    }


    // SAVE SALES HISTORY
    const saleRecord = {

        name: product.name,
        quantity: quantity,
        amount: amount,
        cost: cost,
        profit: profit,

        date: new Date().toLocaleDateString("en-IN")

    };

    salesHistory.push(saleRecord);


    // SAVE DATA
    localStorage.setItem("salesHistory", JSON.stringify(salesHistory));

    localStorage.setItem("totalSales", totalSales);

    localStorage.setItem("totalProfit", totalProfit);

    localStorage.setItem("totalLoss", totalLoss);

    saveProducts();


    displaySalesHistory();

    displayProducts(searchProduct.value);

    salesForm.reset();

    alert(
        "Sale Successful!\n" +
        "Sales Amount: ₹" + amount + "\n" +
        (profit >= 0
            ? "Profit: ₹" + profit
            : "Loss: ₹" + Math.abs(profit))
    );

});


// DISPLAY CUSTOMERS
function displayCustomers(customerData = customers) {

    const customerList = document.getElementById("customerList");

    customerList.innerHTML = "";

    customerData.forEach(function(customer) {

        const row = document.createElement("tr");

        [
            customer.name,
            customer.phone,
            customer.product,
            "₹" + customer.amount

        ].forEach(function(value) {

            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);

        });


        const actionCell = document.createElement("td");


        // EDIT CUSTOMER
        const editBtn = document.createElement("button");

        editBtn.textContent = "Edit";

        editBtn.onclick = function() {

            const index = customers.indexOf(customer);

            const name = prompt("Customer Name:", customer.name);

            if (name === null || !name.trim()) return;

            const phone = prompt("Mobile Number:", customer.phone);

            if (phone === null || !/^\d{10}$/.test(phone.trim())) {
                alert("Enter valid 10 digit mobile number!");
                return;
            }

            const product = prompt("Product:", customer.product);

            if (product === null || !product.trim()) return;

            const amount = prompt("Amount:", customer.amount);

            if (amount === null || amount.trim() === "" ||
                !Number.isFinite(Number(amount)) ||
                Number(amount) < 0) return;


            customers[index] = {

                name: name.trim(),
                phone: phone.trim(),
                product: product.trim(),
                amount: Number(amount)

            };

            localStorage.setItem("customers", JSON.stringify(customers));

            displayCustomers(
                getFilteredCustomers()
            );

            alert("Customer Updated Successfully!");

        };


        // DELETE CUSTOMER
        const deleteBtn = document.createElement("button");

        deleteBtn.textContent = "Delete";

        deleteBtn.onclick = function() {

            if (confirm("Are you sure you want to delete this customer?")) {

                const index = customers.indexOf(customer);

                if (index !== -1) {

                    customers.splice(index, 1);

                    localStorage.setItem(
                        "customers",
                        JSON.stringify(customers)
                    );

                    displayCustomers(getFilteredCustomers());

                    alert("Customer Deleted Successfully!");

                }

            }

        };


        actionCell.appendChild(editBtn);
        actionCell.appendChild(deleteBtn);

        row.appendChild(actionCell);

        customerList.appendChild(row);

    });

    updateDashboard();

}


// ADD CUSTOMER
customerForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("customerName").value.trim();

    const phone = document.getElementById("customerPhone").value.trim();

    const product = document.getElementById("customerProduct").value.trim();

    const amount = Number(document.getElementById("customerAmount").value);


    if (!name || !/^\d{10}$/.test(phone) ||
        !product || !Number.isFinite(amount) || amount < 0) {

        alert("Please enter valid customer details!");
        return;
    }


    customers.push({

        name: name,
        phone: phone,
        product: product,
        amount: amount

    });


    localStorage.setItem("customers", JSON.stringify(customers));

    displayCustomers(getFilteredCustomers());

    customerForm.reset();

    alert("Customer Added Successfully!");

});


// CUSTOMER SEARCH
function getFilteredCustomers() {

    const searchValue = searchCustomer.value.toLowerCase().trim();

    return customers.filter(function(customer) {

        return customer.name.toLowerCase().includes(searchValue) ||
               customer.phone.includes(searchValue);

    });

}

searchCustomer.addEventListener("input", function() {

    displayCustomers(getFilteredCustomers());

});


// PRODUCT SEARCH
searchProduct.addEventListener("input", function() {

    displayProducts(searchProduct.value);

});


// LOAD SAVED DATA
displayProducts();

displaySalesHistory();

displayCustomers();

updateDashboard();

// GENERATE INVOICE

function generateInvoice() {

    const customer = document.getElementById("invoiceCustomer").value.trim();

    const phone = document.getElementById("invoicePhone").value.trim();

    const productName = document.getElementById("invoiceProduct").value.trim();

    const quantity = Number(document.getElementById("invoiceQuantity").value);

    const product = products.find(function(p) {
        return p.name.toLowerCase() === productName.toLowerCase();
    });

    if (!customer || !/^\d{10}$/.test(phone) ||
        !product || !Number.isInteger(quantity) || quantity <= 0) {

        alert("Please enter valid invoice details!");
        return;
    }

    const amount = product.price * quantity;

    const invoiceNumber = "INV-" + Date.now();

    document.getElementById("invoiceResult").innerHTML = `
        <div id="printArea">
            <h2>MY BUSINESS INVOICE</h2>
            <hr>

            <p><b>Invoice No:</b> ${invoiceNumber}</p>
            <p><b>Date:</b> ${new Date().toLocaleDateString("en-IN")}</p>

            <hr>

            <p><b>Customer:</b> ${customer}</p>
            <p><b>Phone:</b> ${phone}</p>

            <hr>

            <table border="1" width="100%" cellpadding="8">
                <tr>
                    <th>Product</th>
                    <th>Quantity</th>
                    <th>Price</th>
                    <th>Total</th>
                </tr>

                <tr>
                    <td>${product.name}</td>
                    <td>${quantity}</td>
                    <td>₹${product.price}</td>
                    <td>₹${amount}</td>
                </tr>
            </table>

            <h3>Total Amount: ₹${amount.toLocaleString("en-IN")}</h3>

            <p>Thank You For Shopping!</p>
        </div>
    `;

}


// PRINT INVOICE

function printInvoice() {

    const invoice = document.getElementById("printArea");

    if (!invoice) {
        alert("Please generate invoice first!");
        return;
    }

    const printWindow = window.open("", "", "width=800,height=600");

    if (!printWindow) {
        alert("Please allow pop-ups to print invoice!");
        return;
    }

    printWindow.document.write(`
        <html>
        <head>
            <title>Customer Invoice</title>
            <style>
                body {
                    font-family: Arial;
                    padding: 30px;
                }

                table {
                    border-collapse: collapse;
                    margin-top: 20px;
                }

                th, td {
                    border: 1px solid black;
                    padding: 10px;
                    text-align: center;
                }

                h2, h3 {
                    text-align: center;
                }
            </style>
        </head>
        <body>
            ${invoice.innerHTML}
        </body>
        </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();

}

// Expense Management

const expenseForm = document.getElementById("expenseForm");


function saveExpenses() {
    localStorage.setItem("expenses", JSON.stringify(expenses));
}

function displayExpenses() {
    const expenseList = document.getElementById("expenseList");
    const totalExpenses = document.getElementById("totalExpenses");

    expenseList.innerHTML = "";

    let total = 0;

    expenses.forEach((expense, index) => {
        total += expense.amount;

        const li = document.createElement("li");

        li.innerHTML = `
            ${expense.name} - ₹${expense.amount.toFixed(2)}
            - ${expense.date}
            <button onclick="deleteExpense(${index})">Delete</button>
        `;

        expenseList.appendChild(li);
    });

    totalExpenses.innerText = total.toFixed(2);
}

expenseForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("expenseName").value;
    const amount = Number(document.getElementById("expenseAmount").value);
    const date = document.getElementById("expenseDate").value;

    if (!name.trim() || amount <= 0 || !date) {
        alert("Please enter valid expense details!");
        return;
    }

    expenses.push({
        name: name,
        amount: amount,
        date: date
    });

    saveExpenses();
    displayExpenses();

    expenseForm.reset();

    alert("Expense Added Successfully!");
});

function deleteExpense(index) {
    expenses.splice(index, 1);
    saveExpenses();
    displayExpenses();
    updateProfitLossReport();
updateBusinessReport();
}

displayExpenses();

// =====================================
// PROFIT & LOSS REPORT
// =====================================

function updateProfitLossReport() {

    const totalRevenue = salesHistory.reduce(
        (sum, sale) => sum + Number(sale.amount || 0), 0
    );

    const purchaseCost = salesHistory.reduce(
        (sum, sale) => sum + Number(sale.cost || 0), 0
    );

    const totalExpensesAmount = expenses.reduce(
        (sum, expense) => sum + Number(expense.amount || 0), 0
    );

    const netProfit = totalRevenue - purchaseCost - totalExpensesAmount;

    document.getElementById("reportSales").innerText =
        "₹" + totalRevenue.toFixed(2);

    document.getElementById("reportCost").innerText =
        "₹" + purchaseCost.toFixed(2);

    document.getElementById("reportExpenses").innerText =
        "₹" + totalExpensesAmount.toFixed(2);

    document.getElementById("reportProfit").innerText =
        "₹" + Math.max(0, netProfit).toFixed(2);

    document.getElementById("reportLoss").innerText =
        "₹" + Math.max(0, -netProfit).toFixed(2);
}

// MONTHLY AND YEARLY REPORT

const reportMonth = document.getElementById("reportMonth");
const reportYear = document.getElementById("reportYear");

const today = new Date();

reportMonth.value =
    today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0");

reportYear.value = today.getFullYear();

function updateBusinessReport() {

    const month = reportMonth.value;
    const year = reportYear.value;

    // Monthly Sales
    const monthlySalesData = salesHistory.filter(sale => {
        const parts = sale.date.split("/");
        if (parts.length !== 3) return false;

        const saleMonth = parts[1].padStart(2, "0");
        const saleYear = parts[2];

        return saleYear === month.split("-")[0] &&
               saleMonth === month.split("-")[1];
    });

    const mSales = monthlySalesData.reduce(
        (sum, sale) => sum + Number(sale.amount || 0), 0
    );

    const mCost = monthlySalesData.reduce(
        (sum, sale) => sum + Number(sale.cost || 0), 0
    );

    const mExpenses = expenses.filter(expense =>
        expense.date.startsWith(month)
    ).reduce((sum, expense) =>
        sum + Number(expense.amount || 0), 0
    );

    const mProfit = mSales - mCost - mExpenses;

    document.getElementById("monthlySales").innerText =
        "₹" + mSales.toFixed(2);

    document.getElementById("monthlyExpenses").innerText =
        "₹" + mExpenses.toFixed(2);

    document.getElementById("monthlyProfit").innerText =
        (mProfit < 0 ? "Loss: " : "Profit: ") +
        "₹" + Math.abs(mProfit).toFixed(2);

    // Yearly Sales
    const yearlySalesData = salesHistory.filter(sale => {
        const parts = sale.date.split("/");
        return parts.length === 3 && parts[2] === String(year);
    });

    const ySales = yearlySalesData.reduce(
        (sum, sale) => sum + Number(sale.amount || 0), 0
    );

    const yCost = yearlySalesData.reduce(
        (sum, sale) => sum + Number(sale.cost || 0), 0
    );

    const yExpenses = expenses.filter(expense =>
        expense.date.startsWith(String(year))
    ).reduce((sum, expense) =>
        sum + Number(expense.amount || 0), 0
    );

    const yProfit = ySales - yCost - yExpenses;

    document.getElementById("yearlySales").innerText =
        "₹" + ySales.toFixed(2);

    document.getElementById("yearlyExpenses").innerText =
        "₹" + yExpenses.toFixed(2);

    document.getElementById("yearlyProfit").innerText =
        (yProfit < 0 ? "Loss: " : "Profit: ") +
        "₹" + Math.abs(yProfit).toFixed(2);
}

reportMonth.addEventListener("change", updateBusinessReport);
reportYear.addEventListener("input", updateBusinessReport);

updateProfitLossReport();
updateBusinessReport();

function exportSales() {
    if (salesHistory.length === 0) {
        alert("No sales data available!");
        return;
    }

    let csv = "Product Name,Quantity,Total Amount,Date\n";

    salesHistory.forEach(sale => {
        csv += `${sale.productName},${sale.quantity},${sale.total},${sale.date}\n`;
    });

    const blob = new Blob([csv], {
        type: "text/csv"
    });

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "BizSmart_Sales_Report.csv";
    link.click();

    URL.revokeObjectURL(link.href);
}

function exportCustomers() {

    if (customers.length === 0) {
        alert("No customer data available!");
        return;
    }

    let csv = "Name,Mobile,Product,Amount\n";

    customers.forEach(customer => {
        csv += `"${customer.name}","${customer.phone}","${customer.product}","${customer.amount}"\n`;
    });

    const blob = new Blob([csv], {
        type: "text/csv"
    });

    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);
    link.download = "BizSmart_Customers.csv";

    link.click();

    URL.revokeObjectURL(link.href);
}

function backupData() {

    const backup = {
        products: products,
        customers: customers,
        salesHistory: salesHistory,
        expenses: expenses,
        totalSales: totalSales
    };

    const blob = new Blob(
        [JSON.stringify(backup, null, 2)],
        { type: "application/json" }
    );

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "BizSmart_Backup.json";
    link.click();

    URL.revokeObjectURL(link.href);

    alert("Backup downloaded successfully!");
}


function restoreData() {

    const file = document.getElementById("restoreFile").files[0];

    if (!file) {
        alert("Please select a backup file!");
        return;
    }

    const reader = new FileReader();

    reader.onload = function(event) {

        try {
            const data = JSON.parse(event.target.result);

            if (
                !Array.isArray(data.products) ||
                !Array.isArray(data.customers) ||
                !Array.isArray(data.salesHistory) ||
                !Array.isArray(data.expenses) ||
                !Number.isFinite(data.totalSales)
            ) {
                throw new Error("Invalid backup");
            }

            products = data.products;
            customers = data.customers;
            salesHistory = data.salesHistory;
            expenses = data.expenses;
            totalSales = data.totalSales;

            localStorage.setItem("products", JSON.stringify(products));
            localStorage.setItem("customers", JSON.stringify(customers));
            localStorage.setItem("salesHistory", JSON.stringify(salesHistory));
            localStorage.setItem("expenses", JSON.stringify(expenses));
            localStorage.setItem("totalSales", totalSales);

            alert("Backup restored successfully!");

            location.reload();

        } catch (error) {
            alert("Invalid backup file!");
        }
    };

    reader.readAsText(file);
}
