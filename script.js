async function searchCars() {
  const query = document.getElementById("searchInput").value.toLowerCase();
  const resultsDiv = document.getElementById("searchResults");

  const response = await fetch("data/cars.json");
  const cars = await response.json();

  const matches = cars.filter(car =>
    car.name.toLowerCase().includes(query) ||
    car.brand.toLowerCase().includes(query)
  );

  resultsDiv.innerHTML = "";

  if (matches.length > 0) {
    matches.forEach(car => {
      const carDiv = document.createElement("div");
      carDiv.classList.add("search-result");
      carDiv.innerHTML = `
        <img src="${car.image}" alt="${car.name}">
        <div>
          <h3>${car.brand} ${car.name}</h3>
          <p>${car.specs.price}</p>
        </div>
      `;
      carDiv.onclick = () => {
        window.location.href = `car.html?id=${car.id}`;
      };
      resultsDiv.appendChild(carDiv);
    });
  } else {
    resultsDiv.innerHTML = `<p>❌ Sorry, this car is not available in AutoHaven yet.</p>`;
  }

  resultsDiv.style.display = "block";
}