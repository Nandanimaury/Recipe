document.addEventListener("DOMContentLoaded", () => {
  const recipeForm = document.getElementById("recipeForm");
  const recipList = document.getElementById("recip-list");
  const favCaloriesEl = document.getElementById("favCalories");

  const inputName = document.getElementById("name");
  const inputIngredients = document.getElementById("ingredients");
  const inputCalories = document.getElementById("calories");

  let totalFavCalories = 0;

  const escapeHtml = (t) =>
    t.replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[m]));

  const updateFavCalories = () => (favCaloriesEl.textContent = totalFavCalories);

  const saveRecipes = () => {
    const all = [...recipList.children].map((li) => ({
      name: li.querySelector(".recipe-name").textContent,
      ingredients: li.querySelector(".recipe-ingredients").textContent.replace("Ingredients: ", ""),
      calories: +li.dataset.calories,
      favorited: li.classList.contains("favorited")
    }));
    localStorage.setItem("recipes", JSON.stringify(all));
  };

  const createRecipeItem = (name, ingredients, calories, favorited = false) => {
    const li = document.createElement("li");
    li.className = "recipe-item";
    li.dataset.calories = calories;

    li.innerHTML = `
      <div class="recipe-content">
        <strong class="recipe-name">${escapeHtml(name)}</strong>
        <div class="recipe-ingredients">Ingredients: ${escapeHtml(ingredients)}</div>
        <div class="recipe-calories">Calories: <span class="cal-value">${calories}</span></div>
      </div>
    `;

    const editBtn = document.createElement("button");
    editBtn.className = "editbtn";
    editBtn.textContent = "Edit";
    editBtn.onclick = () => {
      const newName = prompt("Edit Recipe Name:", name);
      const newIng = prompt("Edit Ingredients:", ingredients);
      const newCal = parseInt(prompt("Edit Calories:", calories));

      if (!newName || !newIng || isNaN(newCal)) return alert("Invalid input");

      if (li.classList.contains("favorited")) {
        totalFavCalories += newCal - calories;
        updateFavCalories();
      }
      calories = newCal;

      li.querySelector(".recipe-name").textContent = newName.trim();
      li.querySelector(".recipe-ingredients").textContent = "Ingredients: " + newIng.trim();
      li.querySelector(".cal-value").textContent = newCal;
      li.dataset.calories = newCal;
      saveRecipes();
    };

    const delBtn = document.createElement("button");
    delBtn.className = "delBtn";
    delBtn.textContent = "Delete";
    delBtn.onclick = () => {
      if (li.classList.contains("favorited")) {
        totalFavCalories -= +li.dataset.calories;
        updateFavCalories();
      }
      li.remove();
      saveRecipes();
    };

    const favBtn = document.createElement("button");
    favBtn.className = "favBtn";
    favBtn.textContent = favorited ? "★" : "☆";

    if (favorited) {
      li.classList.add("favorited");
      totalFavCalories += calories;
      updateFavCalories();
    }

    favBtn.onclick = () => {
      const cal = +li.dataset.calories;
      li.classList.toggle("favorited");
      const isFav = li.classList.contains("favorited");

      favBtn.textContent = isFav ? "★" : "☆";
      totalFavCalories += isFav ? cal : -cal;

      updateFavCalories();
      saveRecipes();
    };

    li.append(editBtn, delBtn, favBtn);
    recipList.appendChild(li);
  };

  const loadRecipes = () => {
    (JSON.parse(localStorage.getItem("recipes")) || []).forEach((r) =>
      createRecipeItem(r.name, r.ingredients, r.calories, r.favorited)
    );
  };

  // FORM SUBMIT
  recipeForm.onsubmit = (e) => {
    e.preventDefault();
    const n = inputName.value.trim(),
      i = inputIngredients.value.trim(),
      c = parseInt(inputCalories.value);

    if (!n || !i || isNaN(c)) return alert("Please fill all fields");

    createRecipeItem(n, i, c);
    saveRecipes();
    recipeForm.reset();
  };

  // SEARCH
  document.getElementById("search").oninput = function () {
    const f = this.value.toLowerCase();
    [...recipList.children].forEach((li) => {
      const name = li.querySelector(".recipe-name").textContent.toLowerCase();
      li.style.display = name.includes(f) ? "flex" : "none";
    });
  };

  // INITIAL LOAD
  loadRecipes();
  updateFavCalories();
});
