const API_BASE = "http://localhost:8080/api";

const messageBox = document.getElementById("messageBox");

const categoryForm = document.getElementById("categoryForm");
const categoryIdInput = document.getElementById("categoryId");
const categoryNameInput = document.getElementById("categoryName");
const categoriesTableBody = document.getElementById("categoriesTableBody");
const loadCategoriesBtn = document.getElementById("loadCategoriesBtn");
const cancelCategoryEditBtn = document.getElementById("cancelCategoryEdit");

const productForm = document.getElementById("productForm");
const productIdInput = document.getElementById("productId");
const productNameInput = document.getElementById("productName");
const productPriceInput = document.getElementById("productPrice");
const productDescriptionInput = document.getElementById("productDescription");
const productCategoryIdInput = document.getElementById("productCategoryId");
const filterCategoryIdInput = document.getElementById("filterCategoryId");
const productsTableBody = document.getElementById("productsTableBody");
const cancelProductEditBtn = document.getElementById("cancelProductEdit");

const searchProductNameInput = document.getElementById("searchProductName");
const searchProductBtn = document.getElementById("searchProductBtn");

const filterByCategoryBtn = document.getElementById("filterByCategoryBtn");

const greaterThanPriceInput = document.getElementById("greaterThanPrice");
const greaterThanBtn = document.getElementById("greaterThanBtn");

function showMessage(text, type = "success") {
    messageBox.textContent = text;
    messageBox.className = `message ${type}`;
}

function hideMessage() {
    messageBox.className = "message hidden";
    messageBox.textContent = "";
}

async function handleResponse(response) {
    const contentType = response.headers.get("content-type");

    if (!response.ok) {
        let errorMessage = `HTTP error ${response.status}`;

        try {
            if (contentType && contentType.includes("application/json")) {
                const errorData = await response.json();
                errorMessage =
                    errorData.message ||
                    errorData.error ||
                    JSON.stringify(errorData);
            } else {
                errorMessage = await response.text();
            }
        } catch (e) {
            errorMessage = `HTTP error ${response.status}`;
        }

        throw new Error(errorMessage);
    }

    if (contentType && contentType.includes("application/json")) {
        return response.json();
    }

    return response.text();
}

function resetCategoryForm() {
    categoryIdInput.value = "";
    categoryNameInput.value = "";
}

function resetProductForm() {
    productIdInput.value = "";
    productNameInput.value = "";
    productPriceInput.value = "";
    productDescriptionInput.value = "";
    productCategoryIdInput.value = "";
}

async function loadCategories() {
    try {
        hideMessage();
        const response = await fetch(`${API_BASE}/categories`);
        const categories = await handleResponse(response);

        renderCategories(categories);
        fillCategorySelects(categories);
    } catch (error) {
        showMessage(error.message, "error");
    }
}

function renderCategories(categories) {
    categoriesTableBody.innerHTML = "";

    categories.forEach((category) => {
        const row = document.createElement("tr");

        row.innerHTML = `
      <td>${category.id}</td>
      <td>${category.name}</td>
      <td>
        <div class="action-buttons">
          <button class="edit-btn" onclick="editCategory(${category.id}, '${escapeQuotes(category.name)}')">Edit</button>
          <button class="delete-btn" onclick="deleteCategory(${category.id})">Delete</button>
        </div>
      </td>
    `;

        categoriesTableBody.appendChild(row);
    });
}

function fillCategorySelects(categories) {
    const options = ['<option value="">Select category</option>']
        .concat(
            categories.map(
                (category) =>
                    `<option value="${category.id}">${category.name}</option>`
            )
        )
        .join("");

    productCategoryIdInput.innerHTML = options;
    filterCategoryIdInput.innerHTML = options;
}

window.editCategory = function (id, name) {
    categoryIdInput.value = id;
    categoryNameInput.value = name;
};

window.deleteCategory = async function (id) {
    const confirmed = confirm("Are you sure you want to delete this category?");
    if (!confirmed) return;

    try {
        hideMessage();
        const response = await fetch(`${API_BASE}/categories/${id}`, {
            method: "DELETE",
        });

        await handleResponse(response);
        showMessage("Category deleted successfully");
        loadCategories();
    } catch (error) {
        showMessage(error.message, "error");
    }
};

categoryForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const id = categoryIdInput.value;
    const payload = {
        name: categoryNameInput.value.trim(),
    };

    try {
        hideMessage();

        const url = id
            ? `${API_BASE}/categories/${id}`
            : `${API_BASE}/categories`;

        const method = id ? "PUT" : "POST";

        const response = await fetch(url, {
            method,
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        });

        await handleResponse(response);

        showMessage(id ? "Category updated successfully" : "Category created successfully");
        resetCategoryForm();
        loadCategories();
    } catch (error) {
        showMessage(error.message, "error");
    }
});

cancelCategoryEditBtn.addEventListener("click", resetCategoryForm);
loadCategoriesBtn.addEventListener("click", loadCategories);

async function createProduct(payload) {
    const response = await fetch(`${API_BASE}/products`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });

    return handleResponse(response);
}

async function updateProduct(id, payload) {
    const response = await fetch(`${API_BASE}/products/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });

    return handleResponse(response);
}

productForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const id = productIdInput.value;

    const payload = {
        name: productNameInput.value.trim(),
        price: parseFloat(productPriceInput.value),
        description: productDescriptionInput.value.trim(),
        category: {
            id: Number(productCategoryIdInput.value),
        },
    };

    try {
        hideMessage();

        if (!payload.category.id) {
            throw new Error("Please select a category");
        }

        if (id) {
            await updateProduct(id, payload);
            showMessage("Product updated successfully");
        } else {
            await createProduct(payload);
            showMessage("Product created successfully");
        }

        resetProductForm();
    } catch (error) {
        showMessage(error.message, "error");
    }
});

cancelProductEditBtn.addEventListener("click", resetProductForm);

searchProductBtn.addEventListener("click", async () => {
    const name = searchProductNameInput.value.trim();

    try {
        hideMessage();

        if (!name) {
            throw new Error("Enter a product name to search");
        }

        const response = await fetch(
            `${API_BASE}/products/searchProduct?name=${encodeURIComponent(name)}`
        );
        const products = await handleResponse(response);
        renderProducts(products);
    } catch (error) {
        showMessage(error.message, "error");
    }
});

filterByCategoryBtn.addEventListener("click", async () => {
    const categoryId = filterCategoryIdInput.value;

    try {
        hideMessage();

        if (!categoryId) {
            throw new Error("Select a category");
        }

        const response = await fetch(
            `${API_BASE}/products/getByCategoryId/${categoryId}`
        );
        const products = await handleResponse(response);
        renderProducts(products);
    } catch (error) {
        showMessage(error.message, "error");
    }
});

greaterThanBtn.addEventListener("click", async () => {
    const price = greaterThanPriceInput.value;

    try {
        hideMessage();

        if (price === "") {
            throw new Error("Enter a price");
        }

        const response = await fetch(
            `${API_BASE}/products/greaterThen/${price}`
        );
        const products = await handleResponse(response);
        renderProducts(products);
    } catch (error) {
        showMessage(error.message, "error");
    }
});

function renderProducts(products) {
    productsTableBody.innerHTML = "";

    products.forEach((product) => {
        const categoryId = product.category?.id ?? "";
        const categoryName = product.category?.name ?? "No category";

        const row = document.createElement("tr");

        row.innerHTML = `
      <td>${product.id}</td>
      <td>${product.name}</td>
      <td>${product.price}</td>
      <td>${product.description ?? ""}</td>
      <td>${categoryName}</td>
      <td>
        <div class="action-buttons">
          <button class="edit-btn" onclick='editProduct(${JSON.stringify(product)})'>Edit</button>
          <button class="delete-btn" onclick="deleteProduct(${product.id})">Delete</button>
        </div>
      </td>
    `;

        productsTableBody.appendChild(row);
    });
}

window.editProduct = function (product) {
    productIdInput.value = product.id;
    productNameInput.value = product.name;
    productPriceInput.value = product.price;
    productDescriptionInput.value = product.description || "";
    productCategoryIdInput.value = product.category?.id || "";
};

window.deleteProduct = async function (id) {
    const confirmed = confirm("Are you sure you want to delete this product?");
    if (!confirmed) return;

    try {
        hideMessage();
        const response = await fetch(`${API_BASE}/products/${id}`, {
            method: "DELETE",
        });

        await handleResponse(response);
        showMessage("Product deleted successfully");
        productsTableBody.innerHTML = "";
    } catch (error) {
        showMessage(error.message, "error");
    }
};

function escapeQuotes(value) {
    return String(value).replace(/'/g, "\\'");
}

window.addEventListener("DOMContentLoaded", () => {
    loadCategories();
});