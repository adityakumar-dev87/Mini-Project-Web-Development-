
// 1. API AND GLOBAL VARIABLES


let api = "https://fakestoreapi.com/products";

let products = [];

let filteredProducts = [];

let visibleProducts = 8;


// Get cart data from LocalStorage

let cart = [];

try {

    let savedCart = JSON.parse(localStorage.getItem("cart"));

    if (Array.isArray(savedCart)) {

        cart = savedCart.filter((item) => {

            return item &&
                Number.isInteger(item.id) &&
                Number.isFinite(item.price) &&
                Number.isInteger(item.quantity) &&
                item.quantity > 0;

        });

    }

} catch (err) {

    cart = [];

}


// =====================================
// 2. GET HTML ELEMENTS
// =====================================

let productContainer = document.getElementById("div14");

let loading = document.getElementById("div11");

let error = document.getElementById("div12");

let noProducts = document.getElementById("div13");

let searchInput = document.getElementById("div1");

let searchButton = document.getElementById("div2");

let categoryFilter = document.getElementById("div8");

let sortFilter = document.getElementById("div9");

let cartLink = document.getElementById("div10");

let loadMoreButton = document.getElementById("div15");

let cartItems = document.getElementById("div16");

let cartTotal = document.getElementById("div17");

let clearCartButton = document.getElementById("div18");

let shopButton = document.getElementById("div6");


// ---------------------------------------------------
// 3. FETCH PRODUCTS FROM API


async function fetchProducts() {

    try {

        loading.innerText = "Loading products...";

        error.innerText = "";

        let response = await fetch(api);

        if (!response.ok) {

            throw new Error("API Error");

        }

        let data = await response.json();

        products = data;

        console.log("Products:", products);

        console.log("First Product Image:", products[0].image);

        loading.innerText = "";

        displayCategories();

        applyFilters();

        updateCart();

    }

    catch (err) {

        loading.innerText = "";

        error.innerText =
            "Products could not be loaded. Please try again.";

        console.log("Error:", err);

    }

}


// =====================================
// 4. DISPLAY CATEGORIES
// =====================================

function displayCategories() {

    let categories = [...new Set(

        products.map((product) => {

            return product.category;

        })

    )];


    categoryFilter.innerHTML =

        `<option value="all">All Categories</option>`;


    categories.forEach((category) => {

        let option = document.createElement("option");

        option.value = category;

        option.innerText = category;

        categoryFilter.appendChild(option);

    });

}


// =====================================
// 5. SEARCH + CATEGORY + SORT
// =====================================

function applyFilters() {

    let searchValue = searchInput.value.toLowerCase().trim();

    let selectedCategory = categoryFilter.value;

    let sortValue = sortFilter.value;


    // SEARCH

    filteredProducts = products.filter((product) => {

        return product.title.toLowerCase().includes(searchValue);

    });


    // CATEGORY FILTER

    if (selectedCategory !== "all") {

        filteredProducts = filteredProducts.filter((product) => {

            return product.category === selectedCategory;

        });

    }


    // SORT

    if (sortValue === "low") {

        filteredProducts.sort((a, b) => {

            return a.price - b.price;

        });

    }

    else if (sortValue === "high") {

        filteredProducts.sort((a, b) => {

            return b.price - a.price;

        });

    }

    else if (sortValue === "az") {

        filteredProducts.sort((a, b) => {

            return a.title.localeCompare(b.title);

        });

    }


    visibleProducts = 8;

    displayProducts();

}


// =====================================
// 6. DISPLAY PRODUCTS
// =====================================

function displayProducts() {

    productContainer.innerHTML = "";

    noProducts.innerText = "";


    let result = filteredProducts.slice(0, visibleProducts);


    if (result.length === 0) {

        noProducts.innerText = "No products found.";

        loadMoreButton.style.display = "none";

        return;

    }


    result.forEach((product) => {

        let card = document.createElement("div");

        card.className = "product-card";


        card.innerHTML = `

            <img
                src="${product.image}"
                alt="${product.title}"
                loading="lazy"
                decoding="async"
                onerror="this.alt='Image not available'; this.style.display='none';"
            >

            <h3>${product.title}</h3>

            <p>${product.category}</p>

            <h3>₹${product.price.toFixed(2)}</h3>

            <button class="addCartButton">
                Add to Cart
            </button>

        `;


        let addButton = card.querySelector(".addCartButton");


        addButton.addEventListener("click", function () {

            addToCart(product.id);

        });


        productContainer.appendChild(card);

    });


    // LOAD MORE BUTTON

    if (visibleProducts >= filteredProducts.length) {

        loadMoreButton.style.display = "none";

    }

    else {

        loadMoreButton.style.display = "block";

    }

}


// =====================================
// 7. SEARCH EVENT
// =====================================

searchButton.addEventListener("click", function () {

    applyFilters();

});


searchInput.addEventListener("input", function () {

    applyFilters();

});


// =====================================
// 8. CATEGORY EVENT
// =====================================

categoryFilter.addEventListener("change", function () {

    applyFilters();

});


// =====================================
// 9. SORT EVENT
// =====================================

sortFilter.addEventListener("change", function () {

    applyFilters();

});


// =====================================
// 10. ADD TO CART
// =====================================

function addToCart(id) {

    let selectedProduct = products.find((product) => {

        return product.id === id;

    });


    if (!selectedProduct) {

        return;

    }


    let existingProduct = cart.find((item) => {

        return item.id === id;

    });


    if (existingProduct) {

        existingProduct.quantity++;

    }

    else {

        cart.push({

            ...selectedProduct,

            quantity: 1

        });

    }


    saveCart();

    updateCart();

}


// =====================================
// 11. SAVE CART IN LOCAL STORAGE
// =====================================

function saveCart() {

    localStorage.setItem("cart", JSON.stringify(cart));

}


// =====================================
// 12. UPDATE CART
// =====================================

function updateCart() {

    let totalItems = cart.reduce((total, item) => {

        return total + item.quantity;

    }, 0);


    let totalPrice = cart.reduce((total, item) => {

        return total + (item.price * item.quantity);

    }, 0);


    cartLink.innerText =

        `🛒 Cart (${totalItems}) - $${totalPrice.toFixed(2)}`;


    cartTotal.innerText =

        `Total: ₹${totalPrice.toFixed(2)}`;


    displayCartItems();

}


// =====================================
// 13. DISPLAY CART ITEMS
// =====================================

function displayCartItems() {

    cartItems.innerHTML = "";


    if (cart.length === 0) {

        cartItems.innerText = "Your cart is empty.";

        return;

    }


    cart.forEach((item) => {

        let div = document.createElement("div");

        div.className = "cart-item";


        div.innerHTML = `

            <img
                src="${item.image}"
                alt="${item.title}"
                loading="lazy"
            >

            <div>

                <h4>${item.title}</h4>

                <p>Price: ₹${item.price.toFixed(2)}</p>

                <p>Quantity: ${item.quantity}</p>

                <p>
                    Subtotal:
                    ₹${(item.price * item.quantity).toFixed(2)}
                </p>

                <button class="removeCartButton">
                    Remove
                </button>

            </div>

        `;


        let removeButton = div.querySelector(".removeCartButton");


        removeButton.addEventListener("click", function () {

            removeFromCart(item.id);

        });


        cartItems.appendChild(div);

    });

}


// =====================================
// 14. REMOVE PRODUCT FROM CART
// =====================================

function removeFromCart(id) {

    cart = cart.filter((item) => {

        return item.id !== id;

    });


    saveCart();

    updateCart();

}


// =====================================
// 15. CLEAR CART
// =====================================

clearCartButton.addEventListener("click", function () {

    cart = [];

    saveCart();

    updateCart();

});


// =====================================
// 16. LOAD MORE PRODUCTS
// =====================================

loadMoreButton.addEventListener("click", function () {

    visibleProducts += 8;

    displayProducts();

});


// =====================================
// 17. SHOP NOW BUTTON
// =====================================

shopButton.addEventListener("click", function () {

    document.getElementById("header2").scrollIntoView({

        behavior: "smooth"

    });

});


// =====================================
// 18. START WEBSITE
// =====================================

fetchProducts();
